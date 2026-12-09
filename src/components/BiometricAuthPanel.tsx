import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Fingerprint,
  ScanFace,
  KeyRound,
  Camera,
  Check,
  X,
  Trash2,
  Unlock,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  StoredBiometricCredential,
  StoredFaceProfile,
  checkPlatformBiometricsAvailable,
  getStoredBiometricCredential,
  clearStoredBiometricCredential,
  registerPlatformBiometric,
  verifyPlatformBiometric,
  formatWebAuthnError,
  getStoredFaceProfile,
  saveFaceProfile,
  clearStoredFaceProfile,
  extractFaceDescriptorFromVideo,
  computeDescriptorSimilarity,
  averageFaceDescriptors,
} from '../utils/biometricAuth';

interface BiometricGateFormProps {
  expectedPasscode: string;
  onUnlock: (methodLabel?: string) => void;
}

type GateMethod = 'biometric' | 'face' | 'passcode';

/* Circular SVG Face ID Progress Ring */
const FaceIdRingOverlay: React.FC<{
  progress: number; // 0 to 100
  verified: boolean;
  failed: boolean;
}> = ({ progress, verified, failed }) => {
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColor = verified
    ? '#10B981'
    : failed
      ? '#CE1021'
      : '#007FFF';

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="relative flex h-[204px] w-[204px] items-center justify-center rounded-full shadow-[0_0_0_9999px_rgba(2,6,23,0.52)]">
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 204 204"
          aria-hidden="true"
        >
          <circle
            cx="102"
            cy="102"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="5"
          />
          <circle
            cx="102"
            cy="102"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-200 ease-out"
          />
        </svg>

        {verified && (
          <div className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
            <Check className="h-9 w-9 stroke-[2.5]" />
          </div>
        )}
      </div>
    </div>
  );
};

export const BiometricGateForm: React.FC<BiometricGateFormProps> = ({
  expectedPasscode,
  onUnlock,
}) => {
  const [storedCred, setStoredCred] = useState<StoredBiometricCredential | null>(() =>
    getStoredBiometricCredential()
  );
  const [storedFace, setStoredFace] = useState<StoredFaceProfile | null>(() =>
    getStoredFaceProfile()
  );

  // If a face profile is already enrolled, prioritize Face ID tab so it unlocks automatically like iPhone!
  const [method, setMethod] = useState<GateMethod>(() => {
    if (getStoredFaceProfile()) return 'face';
    if (getStoredBiometricCredential()) return 'biometric';
    return 'face';
  });

  const [platformStatus, setPlatformStatus] = useState<{
    supported: boolean;
    platformAvailable: boolean;
  }>({ supported: true, platformAvailable: false });

  const [passInput, setPassInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  // Automatic Camera Face ID state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const unlockTimeoutRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [cameraVerified, setCameraVerified] = useState(false);
  const [scanTimedOut, setScanTimedOut] = useState(false);

  useEffect(() => {
    checkPlatformBiometricsAvailable().then(setPlatformStatus);
  }, []);

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (unlockTimeoutRef.current !== null) {
      window.clearTimeout(unlockTimeoutRef.current);
      unlockTimeoutRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    stopCamera();
    setErrorMsg('');
    setStatusMsg('Activation automatique de la caméra…');
    setCameraVerified(false);
    setScanTimedOut(false);
    setScanProgress(8);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Votre navigateur ne permet pas l’accès à la caméra.');
      setStatusMsg('');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setStatusMsg('');
      setErrorMsg('Accès caméra refusé ou indisponible. Autorisez la caméra ou utilisez un autre mode.');
    }
  }, [stopCamera]);

  // Automatically start camera on Face ID tab when a face profile is already enrolled (iPhone Face ID behavior)
  useEffect(() => {
    if (method === 'face' && storedFace && !cameraActive && !cameraVerified && !scanTimedOut) {
      startCamera();
    }
  }, [method, storedFace, cameraActive, cameraVerified, scanTimedOut, startCamera]);

  // Automatic continuous scanning loop whenever cameraActive is true (handles BOTH Enrollment & Verification)
  useEffect(() => {
    if (!cameraActive || cameraVerified || scanTimedOut) return;

    const capturedSamples: number[][] = [];
    let consecutiveVerifyMatches = 0;
    let elapsedTicks = 0;

    scanTimerRef.current = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      elapsedTicks += 1;
      const extracted = extractFaceDescriptorFromVideo(video);

      if (!extracted) return;

      // Check lighting / obstruction
      if (extracted.brightness < 22 || extracted.brightness > 240 || extracted.variance < 8) {
        setStatusMsg('Placez votre visage face à la lumière…');
        return;
      }

      if (!storedFace) {
        // AUTOMATIC ENROLLMENT (3 frames -> averaged normalized template)
        capturedSamples.push(extracted.descriptor);
        const pct = Math.min(100, Math.round((capturedSamples.length / 4) * 100));
        setScanProgress(pct);
        setStatusMsg(
          capturedSamples.length < 4
            ? `Capture automatique Face ID (${capturedSamples.length}/4)…`
            : 'Enregistrement du visage…'
        );

        if (capturedSamples.length >= 4) {
          if (scanTimerRef.current !== null) {
            window.clearInterval(scanTimerRef.current);
            scanTimerRef.current = null;
          }
          const avgDescriptor = averageFaceDescriptors(capturedSamples);
          const saved = saveFaceProfile(avgDescriptor, 'Face ID Administrateur');
          setStoredFace(saved);
          setCameraVerified(true);
          setScanProgress(100);
          setStatusMsg('Face ID enregistré automatiquement !');
          unlockTimeoutRef.current = window.setTimeout(() => {
            stopCamera();
            onUnlock('Visage enregistré automatiquement et session déverrouillée.');
          }, 700);
        }
      } else {
        // AUTOMATIC VERIFICATION (like iPhone Face ID)
        const sim = computeDescriptorSimilarity(extracted.descriptor, storedFace.descriptor);

        if (sim >= 0.84) {
          consecutiveVerifyMatches += 1;
          setScanProgress(consecutiveVerifyMatches === 1 ? 62 : 100);
          setStatusMsg('Visage détecté, vérification…');

          if (consecutiveVerifyMatches >= 2) {
            if (scanTimerRef.current !== null) {
              window.clearInterval(scanTimerRef.current);
              scanTimerRef.current = null;
            }
            setCameraVerified(true);
            setScanProgress(100);
            setStatusMsg(`Face ID confirmé (${Math.round(sim * 100)} %)`);
            unlockTimeoutRef.current = window.setTimeout(() => {
              stopCamera();
              onUnlock('Authentification Face ID réussie.');
            }, 550);
          }
        } else {
          consecutiveVerifyMatches = 0;
          // Show subtle progress pulse while scanning
          setScanProgress(18 + ((elapsedTicks * 9) % 28));
          setStatusMsg('Recherche du visage dans le cercle…');

          // Stop scanning after ~12 seconds (48 ticks * 250ms) if unrecognized
          if (elapsedTicks >= 48) {
            if (scanTimerRef.current !== null) {
              window.clearInterval(scanTimerRef.current);
              scanTimerRef.current = null;
            }
            stopCamera();
            setScanTimedOut(true);
            setStatusMsg('');
            setErrorMsg('Visage non reconnu. Réessayez face à la caméra ou utilisez votre code.');
          }
        }
      }
    }, 250);

    return () => {
      if (scanTimerRef.current !== null) {
        window.clearInterval(scanTimerRef.current);
        scanTimerRef.current = null;
      }
    };
  }, [cameraActive, cameraVerified, scanTimedOut, storedFace, stopCamera, onUnlock]);

  const switchMethod = (next: GateMethod) => {
    stopCamera();
    setErrorMsg('');
    setStatusMsg('');
    setCameraVerified(false);
    setScanTimedOut(false);
    setScanProgress(0);
    setMethod(next);
  };

  // 1. Passcode unlock
  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput.trim().toUpperCase() === expectedPasscode) {
      setErrorMsg('');
      onUnlock('Code d’accès validé.');
    } else {
      setErrorMsg(`Code d’accès incorrect. Utilisez ${expectedPasscode}.`);
    }
  };

  // 2. WebAuthn Enroll & Unlock (Empreinte / Face ID / Windows Hello)
  const handleEnrollWebAuthn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    if (passInput.trim().toUpperCase() !== expectedPasscode) {
      setErrorMsg(`Entrez d’abord le code administrateur (${expectedPasscode}) pour lier votre appareil.`);
      return;
    }
    setIsBusy(true);
    try {
      const cred = await registerPlatformBiometric();
      setStoredCred(cred);
      setStatusMsg('Empreinte / Face ID enregistré avec succès.');
      onUnlock('Accès déverrouillé et biométrie enregistrée.');
    } catch (err) {
      setErrorMsg(formatWebAuthnError(err));
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerifyWebAuthn = async () => {
    if (!storedCred) return;
    setErrorMsg('');
    setStatusMsg('');
    setIsBusy(true);
    try {
      const verified = await verifyPlatformBiometric(storedCred);
      if (verified) {
        onUnlock('Authentification par empreinte / Face ID confirmée.');
      } else {
        setErrorMsg('La vérification biométrique n’a pas abouti.');
      }
    } catch (err) {
      setErrorMsg(formatWebAuthnError(err));
    } finally {
      setIsBusy(false);
    }
  };

  // 3. Trigger Automatic Camera Enrollment after Passcode Check
  const handleStartFaceEnrollmentCamera = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput.trim().toUpperCase() !== expectedPasscode) {
      setErrorMsg(`Saisissez le code administrateur (${expectedPasscode}) avant d’enregistrer votre visage.`);
      return;
    }
    await startCamera();
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Method Selector Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5">
        <button
          type="button"
          onClick={() => switchMethod('face')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-semibold transition-all cursor-pointer ${
            method === 'face'
              ? 'bg-white text-[#004E9E] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ScanFace className="w-4 h-4 shrink-0" />
          <span className="truncate">Face ID Auto</span>
        </button>

        <button
          type="button"
          onClick={() => switchMethod('biometric')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-semibold transition-all cursor-pointer ${
            method === 'biometric'
              ? 'bg-white text-[#004E9E] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Fingerprint className="w-4 h-4 shrink-0" />
          <span className="truncate">Empreinte</span>
        </button>

        <button
          type="button"
          onClick={() => switchMethod('passcode')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-semibold transition-all cursor-pointer ${
            method === 'passcode'
              ? 'bg-white text-[#004E9E] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-4 h-4 shrink-0" />
          <span className="truncate">Code d’accès</span>
        </button>
      </div>

      {/* TAB 1: AUTOMATIC FACE ID CAMERA */}
      {method === 'face' && (
        <div className="space-y-4">
          {cameraActive || cameraVerified ? (
            <div className="space-y-3">
              <div className="relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-950 border border-slate-200">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full -scale-x-100 object-cover"
                />
                <FaceIdRingOverlay
                  progress={scanProgress}
                  verified={cameraVerified}
                  failed={!!errorMsg}
                />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-center">
                  <span className="rounded-full bg-slate-950/80 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    {statusMsg || 'Placez votre visage face à la caméra…'}
                  </span>
                </div>
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-[#CE1021] text-center">
                  {errorMsg}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setScanTimedOut(true);
                  }}
                  className="w-full min-h-[42px] rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Arrêter la caméra
                </button>
              </div>
            </div>
          ) : storedFace ? (
            <div className="rounded-2xl border border-[#007FFF]/20 bg-[#F4F8FF] p-5 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#007FFF]/12 text-[#004E9E]">
                <ScanFace className="h-8 w-8" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{storedFace.label}</p>
                <p className="mt-1 text-xs text-slate-600">
                  Enregistré le {storedFace.enrolledAt} · Déverrouillage automatique actif
                </p>
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-[#CE1021]">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setScanTimedOut(false);
                  startCamera();
                }}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
              >
                <ScanFace className="w-4 h-4" />
                <span>Relancer Face ID automatique</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearStoredFaceProfile();
                  setStoredFace(null);
                  setScanTimedOut(false);
                  setErrorMsg('');
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-[#CE1021] cursor-pointer"
              >
                Supprimer le profil facial enregistré
              </button>
            </div>
          ) : (
            <form onSubmit={handleStartFaceEnrollmentCamera} className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007FFF]/12 text-[#004E9E]">
                  <ScanFace className="h-5 w-5" />
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-900">
                    Configuration automatique type Face ID
                  </p>
                  <p className="mt-0.5">
                    Dès l’ouverture de la caméra, votre visage est scanné automatiquement sans bouton à cliquer. Lors des prochaines connexions, le déverrouillage se fera instantanément dès qu’il vous reconnaît.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Code d’autorisation initial
                </label>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder={`Code (${expectedPasscode})`}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF] focus:bg-white"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-[#CE1021]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
              >
                <Camera className="w-4 h-4" />
                <span>Activer Face ID automatique</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 2: HARDWARE BIOMETRICS (WEBAUTHN: FINGERPRINT / FACE ID / WINDOWS HELLO) */}
      {method === 'biometric' && (
        <div className="space-y-4">
          {storedCred ? (
            <div className="rounded-2xl border border-[#007FFF]/20 bg-[#F4F8FF] p-5 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#007FFF]/12 text-[#004E9E]">
                <Fingerprint className="h-8 w-8" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{storedCred.deviceLabel}</p>
                <p className="mt-1 text-xs text-slate-600">
                  Clé biométrique enregistrée le {storedCred.enrolledAt}
                </p>
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-[#CE1021]">
                  {errorMsg}
                </p>
              )}

              <button
                type="button"
                disabled={isBusy}
                onClick={handleVerifyWebAuthn}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#007FFF] hover:bg-[#0062CC] disabled:opacity-60 text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
              >
                <Fingerprint className="w-4 h-4" />
                <span>
                  {isBusy ? 'Vérification biométrique…' : 'Déverrouiller par Empreinte / Face ID'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  clearStoredBiometricCredential();
                  setStoredCred(null);
                  setErrorMsg('');
                }}
                className="text-[11px] font-semibold text-slate-500 hover:text-[#CE1021] cursor-pointer"
              >
                Réinitialiser l’appareil enregistré
              </button>
            </div>
          ) : (
            <form onSubmit={handleEnrollWebAuthn} className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007FFF]/12 text-[#004E9E]">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-900">
                    Lier votre empreinte digitale, Touch ID ou Face ID matériel
                  </p>
                  <p className="mt-0.5">
                    {platformStatus.platformAvailable
                      ? 'Capteur biométrique matériel détecté sur cet appareil.'
                      : 'Saisissez le code administrateur une fois pour enregistrer la clé biométrique de cet appareil.'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Code d’autorisation initial
                </label>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder={`Code (${expectedPasscode})`}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF] focus:bg-white"
                />
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-[#CE1021]">
                  {errorMsg}
                </p>
              )}
              {statusMsg && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  {statusMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#007FFF] hover:bg-[#0062CC] disabled:opacity-60 text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
              >
                <Fingerprint className="w-4 h-4" />
                <span>
                  {isBusy ? 'Activation en cours…' : 'Activer & Enregistrer Empreinte'}
                </span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: CLASSIC PASSCODE FALLBACK */}
      {method === 'passcode' && (
        <form onSubmit={handlePasscodeSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Code d’accès administratif
            </label>
            <input
              type="password"
              value={passInput}
              onChange={(e) => {
                setPassInput(e.target.value);
                setErrorMsg('');
              }}
              placeholder={`Entrez le code (${expectedPasscode})`}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF] focus:bg-white"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              Code par défaut :{' '}
              <span className="font-mono font-semibold text-slate-800">{expectedPasscode}</span>
            </p>
            {errorMsg && <p className="mt-1.5 text-xs font-semibold text-[#CE1021]">{errorMsg}</p>}
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-sm"
          >
            <Unlock className="w-4 h-4" />
            <span>Ouvrir le Dashboard</span>
          </button>
        </form>
      )}

    </div>
  );
};

/* Settings Panel inside Admin Dashboard to Enroll / Manage Biometrics with Automatic Face ID Capture */
export const BiometricSettingsPanel: React.FC<{
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
}> = ({ onNotify }) => {
  const [storedCred, setStoredCred] = useState<StoredBiometricCredential | null>(() =>
    getStoredBiometricCredential()
  );
  const [storedFace, setStoredFace] = useState<StoredFaceProfile | null>(() =>
    getStoredFaceProfile()
  );
  const [platformStatus, setPlatformStatus] = useState<{
    supported: boolean;
    platformAvailable: boolean;
  }>({ supported: true, platformAvailable: false });
  const [isBusy, setIsBusy] = useState(false);
  const [webAuthnNotice, setWebAuthnNotice] = useState('');

  // Camera state for automatic Face ID enrollment in Settings
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [enrollProgress, setEnrollProgress] = useState(0);
  const [enrollVerified, setEnrollVerified] = useState(false);
  const [enrollStatus, setEnrollStatus] = useState('');

  const stopCamera = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    checkPlatformBiometricsAvailable().then(setPlatformStatus);
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Automatic 4-frame Face ID scan loop in Settings once camera opens
  useEffect(() => {
    if (!cameraOpen || enrollVerified) return;

    const capturedSamples: number[][] = [];
    scanTimerRef.current = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;

      const extracted = extractFaceDescriptorFromVideo(video);
      if (!extracted) return;

      if (extracted.brightness < 22 || extracted.brightness > 240 || extracted.variance < 8) {
        setEnrollStatus('Éclairage insuffisant — placez votre visage face à la lumière…');
        return;
      }

      capturedSamples.push(extracted.descriptor);
      const pct = Math.min(100, Math.round((capturedSamples.length / 4) * 100));
      setEnrollProgress(pct);
      setEnrollStatus(
        capturedSamples.length < 4
          ? `Scan automatique Face ID (${capturedSamples.length}/4)…`
          : 'Finalisation du profil facial…'
      );

      if (capturedSamples.length >= 4) {
        if (scanTimerRef.current !== null) {
          window.clearInterval(scanTimerRef.current);
          scanTimerRef.current = null;
        }
        const avgDescriptor = averageFaceDescriptors(capturedSamples);
        const profile = saveFaceProfile(avgDescriptor, 'Face ID Administrateur');
        setStoredFace(profile);
        setEnrollVerified(true);
        setEnrollProgress(100);
        setEnrollStatus('Face ID configuré avec succès !');
        window.setTimeout(() => {
          stopCamera();
          onNotify('Profil Face ID enregistré automatiquement. Le prochain accès sera automatique.');
        }, 700);
      }
    }, 280);

    return () => {
      if (scanTimerRef.current !== null) {
        window.clearInterval(scanTimerRef.current);
        scanTimerRef.current = null;
      }
    };
  }, [cameraOpen, enrollVerified, stopCamera, onNotify]);

  const handleRegisterDevice = async () => {
    setWebAuthnNotice('');
    setIsBusy(true);
    try {
      const cred = await registerPlatformBiometric();
      setStoredCred(cred);
      onNotify('Empreinte / Face ID matériel enregistré sur cet appareil.');
    } catch (err) {
      const msg = formatWebAuthnError(err);
      setWebAuthnNotice(msg);
      onNotify(msg, 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleOpenFaceCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onNotify('Caméra non prise en charge sur ce navigateur.', 'error');
      return;
    }
    setEnrollProgress(8);
    setEnrollVerified(false);
    setEnrollStatus('Démarrage du scan automatique…');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      onNotify('Accès caméra refusé ou indisponible.', 'error');
    }
  };

  return (
    <div className="mt-6 bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="pb-4 border-b border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#007FFF]" />
            Sécurité &amp; Authentification Biométrique
          </h3>
          <p className="text-xs text-slate-500">
            Configurez le déverrouillage automatique Face ID par caméra et la biométrie matérielle (Empreinte / Touch ID / Windows Hello).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: Hardware Fingerprint / Face ID */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#007FFF]/10 text-[#004E9E] flex items-center justify-center shrink-0">
              <Fingerprint className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Empreinte digitale / Face ID matériel</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {storedCred
                  ? `Actif (${storedCred.deviceLabel} · ${storedCred.enrolledAt})`
                  : platformStatus.platformAvailable
                    ? 'Capteur matériel prêt pour l’enregistrement.'
                    : 'Utilise WebAuthn (Windows Hello, Touch ID, Face ID, Android).'}
              </p>
            </div>
          </div>

          {webAuthnNotice && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-start gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>{webAuthnNotice}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleRegisterDevice}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#007FFF] hover:bg-[#0062CC] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {storedCred ? <RefreshCw className="w-3.5 h-3.5" /> : <Fingerprint className="w-3.5 h-3.5" />}
              <span>
                {isBusy
                  ? 'Enregistrement…'
                  : storedCred
                    ? 'Ré-enregistrer l’appareil'
                    : 'Enregistrer Empreinte / Face ID'}
              </span>
            </button>
            {storedCred && (
              <button
                type="button"
                onClick={() => {
                  clearStoredBiometricCredential();
                  setStoredCred(null);
                  onNotify('Identifiant biométrique supprimé.');
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 hover:bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#CE1021] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Révoquer</span>
              </button>
            )}
          </div>
        </div>

        {/* Card 2: Automatic Facial Recognition Camera */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F7D618]/20 text-[#9F0C19] flex items-center justify-center shrink-0">
              <ScanFace className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Face ID Automatique (Caméra)</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {storedFace
                  ? `Actif (${storedFace.enrolledAt}) — déverrouille automatiquement au regard`
                  : 'Capture automatique en quelques secondes, comme sur iPhone.'}
              </p>
            </div>
          </div>

          {cameraOpen ? (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-950">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full -scale-x-100 object-cover"
                />
                <FaceIdRingOverlay
                  progress={enrollProgress}
                  verified={enrollVerified}
                  failed={false}
                />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-center">
                  <span className="rounded-full bg-slate-950/80 px-3.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    {enrollStatus}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-1 rounded-full border border-slate-200 px-3.5 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Annuler</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOpenFaceCamera}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#004E9E] hover:bg-[#003B78] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>
                  {storedFace ? 'Mettre à jour Face ID' : 'Configurer Face ID automatique'}
                </span>
              </button>
              {storedFace && (
                <button
                  type="button"
                  onClick={() => {
                    clearStoredFaceProfile();
                    setStoredFace(null);
                    onNotify('Profil facial supprimé.');
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 hover:bg-red-50 px-3.5 py-2 text-xs font-semibold text-[#CE1021] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
