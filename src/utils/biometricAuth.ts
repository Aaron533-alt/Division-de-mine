// Client-side Biometric Authentication Utilities:
// 1. Hardware Biometrics via WebAuthn (Touch ID, Face ID, Windows Hello, Android Fingerprint)
// 2. Local Webcam Facial Descriptor Enrollment & Verification (on-device, zero external upload)

export interface StoredBiometricCredential {
  credentialId: string; // base64url
  deviceLabel: string;
  enrolledAt: string;
}

export interface StoredFaceProfile {
  descriptor: number[]; // normalized 16x16 grayscale + gradient descriptor (length 256)
  enrolledAt: string;
  label: string;
}

const WEBAUTHN_STORAGE_KEY = 'dpmg_lualaba_webauthn_cred_v1';
const FACE_STORAGE_KEY = 'dpmg_lualaba_face_profile_v1';

const bufferToBase64Url = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const base64UrlToUint8Array = (base64Url: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
};

export const getStoredBiometricCredential = (): StoredBiometricCredential | null => {
  try {
    const raw = localStorage.getItem(WEBAUTHN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredBiometricCredential;
    return parsed?.credentialId ? parsed : null;
  } catch {
    return null;
  }
};

export const clearStoredBiometricCredential = (): void => {
  try {
    localStorage.removeItem(WEBAUTHN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

export const getStoredFaceProfile = (): StoredFaceProfile | null => {
  try {
    const raw = localStorage.getItem(FACE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredFaceProfile;
    return Array.isArray(parsed?.descriptor) && parsed.descriptor.length > 0 ? parsed : null;
  } catch {
    return null;
  }
};

export const saveFaceProfile = (descriptor: number[], label = 'Profil Administrateur'): StoredFaceProfile => {
  const profile: StoredFaceProfile = {
    descriptor,
    enrolledAt: new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    label,
  };
  localStorage.setItem(FACE_STORAGE_KEY, JSON.stringify(profile));
  return profile;
};

export const clearStoredFaceProfile = (): void => {
  try {
    localStorage.removeItem(FACE_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
};

export const checkPlatformBiometricsAvailable = async (): Promise<{
  supported: boolean;
  platformAvailable: boolean;
}> => {
  if (typeof window === 'undefined' || !window.PublicKeyCredential || !navigator.credentials) {
    return { supported: false, platformAvailable: false };
  }
  try {
    const available =
      typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function'
        ? await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
        : false;
    return { supported: true, platformAvailable: available };
  } catch {
    return { supported: true, platformAvailable: false };
  }
};

const detectDeviceLabel = (): string => {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/iPhone|iPad/i.test(ua)) return 'Face ID / Touch ID (iOS)';
  if (/Macintosh/i.test(ua)) return 'Touch ID (macOS)';
  if (/Windows/i.test(ua)) return 'Windows Hello (Empreinte / Visage)';
  if (/Android/i.test(ua)) return 'Biométrie Android (Empreinte / Visage)';
  return 'Capteur biométrique de l’appareil';
};

export const registerPlatformBiometric = async (): Promise<StoredBiometricCredential> => {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    throw new Error('Votre navigateur ne prend pas en charge WebAuthn.');
  }

  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);

  const userId = new Uint8Array(16);
  crypto.getRandomValues(userId);

  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: {
        name: 'Division Provinciale des Mines · Lualaba',
      },
      user: {
        id: userId,
        name: 'admin@mines-lualaba.cd',
        displayName: 'Administrateur DPMG Lualaba',
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // ES256
        { type: 'public-key', alg: -257 }, // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
      attestation: 'none',
    },
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error('L’enregistrement biométrique a été annulé.');
  }

  const stored: StoredBiometricCredential = {
    credentialId: bufferToBase64Url(credential.rawId),
    deviceLabel: detectDeviceLabel(),
    enrolledAt: new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };

  localStorage.setItem(WEBAUTHN_STORAGE_KEY, JSON.stringify(stored));
  return stored;
};

export const verifyPlatformBiometric = async (
  stored: StoredBiometricCredential
): Promise<boolean> => {
  if (!window.PublicKeyCredential || !navigator.credentials) {
    throw new Error('Votre navigateur ne prend pas en charge WebAuthn.');
  }

  const challenge = new Uint8Array(32);
  crypto.getRandomValues(challenge);
  const credentialIdBytes = base64UrlToUint8Array(stored.credentialId);

  const assertion = (await navigator.credentials.get({
    publicKey: {
      challenge,
      allowCredentials: [
        {
          id: credentialIdBytes.buffer as ArrayBuffer,
          type: 'public-key',
          transports: ['internal'],
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    },
  })) as PublicKeyCredential | null;

  if (!assertion) {
    return false;
  }

  const response = assertion.response as AuthenticatorAssertionResponse;
  const authData = new Uint8Array(response.authenticatorData);
  // Byte 32 contains flags: bit 0 (0x01) = User Present, bit 2 (0x04) = User Verified
  const flags = authData.length > 32 ? authData[32] : 0;
  const userPresent = (flags & 0x01) !== 0;
  const userVerified = (flags & 0x04) !== 0;
  const returnedId = bufferToBase64Url(assertion.rawId);

  return userPresent && userVerified && returnedId === stored.credentialId;
};

export const formatWebAuthnError = (err: unknown): string => {
  if (err instanceof DOMException) {
    if (err.name === 'NotAllowedError') {
      return 'Authentification biométrique annulée ou restreinte dans cet onglet intégré. Ouvrez l’application dans un nouvel onglet pour utiliser le capteur matériel, ou utilisez la caméra faciale.';
    }
    if (err.name === 'SecurityError') {
      return 'La biométrie matérielle nécessite un contexte HTTPS direct. Utilisez la reconnaissance faciale caméra ou le code d’accès.';
    }
    if (err.name === 'InvalidStateError') {
      return 'Un identifiant biométrique est déjà enregistré sur cet appareil.';
    }
  }
  return err instanceof Error
    ? err.message
    : 'Impossible d’accéder au capteur biométrique.';
};

// Extract a normalized 16x16 facial-region luminance & contrast descriptor from the center oval of a <video>
export const extractFaceDescriptorFromVideo = (
  video: HTMLVideoElement
): { descriptor: number[]; brightness: number; variance: number } | null => {
  if (!video.videoWidth || !video.videoHeight) return null;

  const gridSize = 16;
  const canvas = document.createElement('canvas');
  canvas.width = gridSize;
  canvas.height = gridSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Crop central vertical portrait oval (roughly 52% width x 68% height centered)
  const cropW = video.videoWidth * 0.52;
  const cropH = video.videoHeight * 0.68;
  const cropX = (video.videoWidth - cropW) / 2;
  const cropY = (video.videoHeight - cropH) / 2;

  ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, gridSize, gridSize);
  const imgData = ctx.getImageData(0, 0, gridSize, gridSize).data;

  const luminances: number[] = [];
  let sum = 0;
  for (let i = 0; i < imgData.length; i += 4) {
    // Rec. 709 luminance
    const lum = 0.2126 * imgData[i] + 0.7152 * imgData[i + 1] + 0.0722 * imgData[i + 2];
    luminances.push(lum);
    sum += lum;
  }

  const mean = sum / luminances.length;
  let sqDiffSum = 0;
  for (const val of luminances) {
    const diff = val - mean;
    sqDiffSum += diff * diff;
  }
  const stdDev = Math.sqrt(sqDiffSum / luminances.length) || 1;

  // Z-score normalize and L2 normalize for lighting-resilient cosine similarity
  const centered = luminances.map((v) => (v - mean) / stdDev);
  const norm = Math.sqrt(centered.reduce((acc, v) => acc + v * v, 0)) || 1;
  const descriptor = centered.map((v) => v / norm);

  return {
    descriptor,
    brightness: mean,
    variance: stdDev,
  };
};

export const computeDescriptorSimilarity = (a: number[], b: number[]): number => {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
  }
  return dot;
};

export const averageFaceDescriptors = (descriptors: number[][]): number[] => {
  if (descriptors.length === 0) return [];
  const len = descriptors[0].length;
  const sum = Array.from<number>({ length: len }).fill(0);
  for (const desc of descriptors) {
    if (desc.length !== len) continue;
    for (let i = 0; i < len; i++) {
      sum[i] += desc[i];
    }
  }
  const norm = Math.sqrt(sum.reduce((acc, v) => acc + v * v, 0)) || 1;
  return sum.map((v) => v / norm);
};

