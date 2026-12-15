import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  CalendarPlus,
  MapPin,
  FileText,
  CheckCircle2,
  Printer,
  Share2,
  Building2,
  ChevronLeft,
  ChevronRight,
  Bell,
  BellRing,
  Check,
  Search,
} from 'lucide-react';
import {
  MiningSiteRecord,
  GeologicalReport,
  NewsArticle,
  AgendaEvent,
} from '../data/lualabaData';
import { DrcFlagRibbon, NewsCardIllustration, ReportCoverArtwork } from './GeologicalVisuals';
import { useSiteContent } from '../context/SiteContentContext';

interface ModalWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-2xl',
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-2xl ${maxWidthClass}`}
          >
            <DrcFlagRibbon />
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 sm:px-6 sm:py-4">
              <h3 className="truncate pr-4 font-display tracking-tight text-base font-semibold text-slate-900 sm:text-lg">
                {title}
              </h3>
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Fermer la fenêtre"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 sm:h-9 sm:w-9 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>
            <div className="overflow-y-auto p-5 pb-8 sm:p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const SiteDetailModal: React.FC<{
  site: MiningSiteRecord | null;
  onClose: () => void;
}> = ({ site, onClose }) => {
  return (
    <ModalWrapper
      isOpen={!!site}
      onClose={onClose}
      title={site ? `${site.permitCode} — ${site.siteName}` : ''}
    >
      {site && (
        <div>
          <p className="text-xs font-medium text-slate-500">
            {site.operator} <span aria-hidden="true">·</span> Territoire de {site.territory} <span aria-hidden="true">·</span> {site.status}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">{site.summary}</p>

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Type de titre minier</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                {site.permitType} ({site.permitCode})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Substance(s) exploitée(s)</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">
                {site.primarySubstance}
                {site.secondarySubstance ? ` & ${site.secondarySubstance}` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Volume annuel déclaré</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-[#004E9E] tabular-nums">
                {site.annualProductionTonnes.toLocaleString('fr-FR')} tonnes/an
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Teneur moyenne</dt>
              <dd className="mt-0.5 font-mono text-sm font-semibold text-[#CE1021] tabular-nums">
                {site.gradePercent.toFixed(2)} %
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Contexte géologique &amp; lithologie</dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-800">
                {site.geologicalFormation}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Coordonnées géographiques</dt>
              <dd className="mt-0.5 font-mono text-xs text-slate-700 tabular-nums">
                {site.coordinates}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Dernière inspection provinciale</dt>
              <dd className="mt-0.5 text-xs font-medium text-slate-700">
                {site.lastInspectionDate}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

export const ReportDetailModal: React.FC<{
  report: GeologicalReport | null;
  onClose: () => void;
  onDownloadReportSheet: (report: GeologicalReport) => void;
}> = ({ report, onClose, onDownloadReportSheet }) => {
  return (
    <ModalWrapper
      isOpen={!!report}
      onClose={onClose}
      title={report ? report.title : ''}
      maxWidthClass="max-w-3xl"
    >
      {report && (
        <div>
          <div className="grid gap-6 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <ReportCoverArtwork
                accessionCode={report.accessionCode}
                title={report.title}
                category={report.category}
                accent={report.coverAccent}
              />
            </div>

            <div className="sm:col-span-8">
              <p className="font-mono text-xs font-semibold text-[#004E9E]">
                {report.accessionCode} · {report.publishedDate}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-600">{report.subtitle}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-slate-100 py-3 text-xs">
                <div>
                  <dt className="text-slate-500">Service émetteur</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">{report.authorUnit}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Secteur / Échelle</dt>
                  <dd className="mt-0.5 font-semibold text-slate-800">
                    {report.territory} {report.scale ? `(${report.scale})` : ''}
                  </dd>
                </div>
              </dl>

              <h4 className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Résumé analytique
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{report.abstract}</p>

              <h4 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Principales conclusions techniques
              </h4>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {report.keyFindings.map((finding, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CE1021]" aria-hidden="true" />
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <p className="text-xs font-semibold text-slate-500">Formations étudiées :</p>
                <p className="mt-1 font-mono text-xs text-slate-700">
                  {report.formationsCovered.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Imprimer</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onDownloadReportSheet(report)}
              className="inline-flex items-center gap-2 rounded-full bg-[#007FFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004E9E] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Télécharger la fiche officielle</span>
            </motion.button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

export const NewsDetailModal: React.FC<{
  article: NewsArticle | null;
  onClose: () => void;
}> = ({ article, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    setPhotoIndex(0);
  }, [article?.id]);

  const photos = React.useMemo(() => {
    if (!article) return [];
    const list: string[] = [];
    if (Array.isArray(article.images)) {
      article.images.forEach((src) => {
        if (src && !list.includes(src)) list.push(src);
      });
    }
    if (article.imageUrl && !list.includes(article.imageUrl)) {
      list.unshift(article.imageUrl);
    }
    if (list.length === 0 && article.featured) {
      list.push('/assets/aistudio/IMG_0063_a6b00b05.jpeg');
    }
    return list;
  }, [article]);

  const safeIdx = photoIndex < photos.length ? photoIndex : 0;

  const handleCopyLink = () => {
    if (navigator.clipboard && article) {
      navigator.clipboard.writeText(`${window.location.origin}/#actualite-${article.id}`).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <ModalWrapper
      isOpen={!!article}
      onClose={onClose}
      title={article ? article.title : ''}
      maxWidthClass="max-w-3xl"
    >
      {article && (
        <div>
          <div className="relative mx-auto overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
            {photos.length > 0 ? (
              <>
                <img
                  src={photos[safeIdx]}
                  alt={`${article.title} — photo ${safeIdx + 1}`}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/9] w-full object-cover object-center"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                      }
                      aria-label="Photo précédente"
                      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/75 text-white transition-colors hover:bg-[#007FFF] cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoIndex((prev) => (prev + 1) % photos.length)}
                      aria-label="Photo suivante"
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/75 text-white transition-colors hover:bg-[#007FFF] cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute right-3 bottom-3 rounded-md bg-slate-950/80 px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums backdrop-blur-xs">
                      {safeIdx + 1} / {photos.length}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="aspect-[16/9] w-full">
                <NewsCardIllustration theme={article.visualTheme} />
              </div>
            )}
          </div>

          {photos.length > 1 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:justify-center">
              {photos.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPhotoIndex(idx)}
                  aria-label={`Afficher photo ${idx + 1}`}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                    safeIdx === idx
                      ? 'border-[#007FFF] opacity-100'
                      : 'border-slate-200 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <p className="mt-5 text-xs font-medium text-slate-500 lg:text-center">
            {article.kicker} <span aria-hidden="true">·</span> {article.territory} <span aria-hidden="true">·</span> {article.publishedDate}
          </p>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 lg:mx-auto lg:max-w-2xl lg:text-center">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#007FFF]" />
              <span>{copied ? 'Lien copié' : 'Partager le communiqué'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

export const EventDetailModal: React.FC<{
  event: AgendaEvent | null;
  onClose: () => void;
}> = ({ event, onClose }) => {
  const { data, toggleSavedAgenda, addGuichetRequest } = useSiteContent();
  const [icsDownloaded, setIcsDownloaded] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [showRsvpForm, setShowRsvpForm] = useState(false);
  const [rsvpOrg, setRsvpOrg] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpRef, setRsvpRef] = useState<string | null>(null);

  useEffect(() => {
    setIcsDownloaded(false);
    setCopiedNotice(false);
    setShowRsvpForm(false);
    setRsvpRef(null);
    setRsvpOrg('');
    setRsvpEmail('');
    setRsvpNote('');
  }, [event?.id]);

  const isSaved = event ? data.savedAgendaIds.includes(event.id) : false;

  const handleDownloadIcs = (evt: AgendaEvent) => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//DPMG Lualaba//Portail Officiel//FR',
      'BEGIN:VEVENT',
      `UID:${evt.id}@mines-lualaba.cd`,
      `DTSTAMP:${evt.isoDate}T080000Z`,
      `DTSTART:${evt.isoDate}T090000`,
      `DTEND:${evt.isoDate}T160000`,
      `SUMMARY:${evt.title}`,
      `LOCATION:${evt.location}`,
      `DESCRIPTION:${evt.description}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${evt.id}_lualaba.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIcsDownloaded(true);
  };

  const handleCopyNotice = (evt: AgendaEvent) => {
    const summary = `${evt.type} (${evt.day} ${evt.month} · ${evt.time}) — ${evt.title} | ${evt.location}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(summary).catch(() => {});
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    }
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!event || !rsvpOrg.trim() || !rsvpEmail.trim()) return;
    const ref = `DPMG-AGD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    addGuichetRequest({
      reference: ref,
      procedure: `Agenda & Avis : ${event.type}`,
      organization: rsvpOrg.trim(),
      email: rsvpEmail.trim(),
      permitRef: event.referenceCode || event.id.toUpperCase(),
      message: `Confirmation / Inscription à « ${event.title} » (${event.day} ${event.month}). ${rsvpNote.trim()}`.trim(),
    });
    if (!isSaved) {
      toggleSavedAgenda(event.id);
    }
    setRsvpRef(ref);
  };

  return (
    <ModalWrapper isOpen={!!event} onClose={onClose} title={event ? event.title : ''}>
      {event && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#CE1021]">
              {event.type} <span aria-hidden="true">·</span> {event.day} {event.month}
              {event.referenceCode && (
                <>
                  {' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono text-[#004E9E]">{event.referenceCode}</span>
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => toggleSavedAgenda(event.id)}
              className={`inline-flex min-h-[44px] sm:min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#007FFF] bg-[#007FFF]/10 text-[#004E9E]'
                  : 'border-slate-200 text-slate-600 hover:border-[#007FFF]'
              }`}
            >
              {isSaved ? <BellRing className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
              <span>{isSaved ? 'Rappel activé' : 'Suivre cet avis'}</span>
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">{event.description}</p>

          <div className="mt-5 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#CE1021]" />
              <span>{event.location}</span>
            </p>
            <p className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#007FFF]" />
              <span className="tabular-nums">Horaire : {event.time}</span>
            </p>
          </div>

          {rsvpRef ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <p className="font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Inscription / Accusé de réception enregistré
              </p>
              <p className="mt-1">
                Référence de dossier : <span className="font-mono font-bold">{rsvpRef}</span>. Transmise au secrétariat technique de la Division.
              </p>
            </div>
          ) : (
            showRsvpForm && (
              <form
                onSubmit={handleSubmitRsvp}
                className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-xs font-semibold text-[#004E9E]">
                  Confirmer votre participation ou accuser réception de l&apos;avis
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={rsvpOrg}
                    onChange={(e) => setRsvpOrg(e.target.value)}
                    placeholder="Société / Nom du participant *"
                    className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-base sm:text-xs text-slate-900 focus:border-[#007FFF] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    placeholder="Courriel professionnel *"
                    className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-base sm:text-xs text-slate-900 focus:border-[#007FFF] focus:outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={rsvpNote}
                  onChange={(e) => setRsvpNote(e.target.value)}
                  placeholder="Titre minier ou précision (optionnel)"
                  className="min-h-[44px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-base sm:text-xs text-slate-900 focus:border-[#007FFF] focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowRsvpForm(false)}
                    className="min-h-[44px] sm:min-h-[36px] rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] sm:min-h-[36px] rounded-full bg-[#CE1021] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#9F0C19] cursor-pointer"
                  >
                    Valider l&apos;enregistrement
                  </button>
                </div>
              </form>
            )
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => handleCopyNotice(event)}
              className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-[#007FFF]" />
              <span>{copiedNotice ? 'Avis copié' : 'Partager'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {event.rsvpEnabled !== false && !rsvpRef && !showRsvpForm && (
                <button
                  type="button"
                  onClick={() => setShowRsvpForm(true)}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 rounded-full border border-[#CE1021] px-4 py-2 text-xs font-semibold text-[#CE1021] hover:bg-[#CE1021] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Confirmer / S&apos;inscrire</span>
                </button>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleDownloadIcs(event)}
                className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full bg-[#007FFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004E9E] cursor-pointer"
              >
                {icsDownloaded ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F7D618]" />
                    <span>Calendrier (.ics) téléchargé</span>
                  </>
                ) : (
                  <>
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>Ajouter à mon calendrier (.ics)</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
};

export const ArchiveListModal: React.FC<{
  mode: 'news' | 'agenda' | null;
  onClose: () => void;
  onSelectNews: (article: NewsArticle) => void;
  onSelectEvent: (event: AgendaEvent) => void;
}> = ({ mode, onClose, onSelectNews, onSelectEvent }) => {
  const { data, toggleSavedAgenda } = useSiteContent();
  const [agendaSearch, setAgendaSearch] = useState('');
  const [agendaTypeFilter, setAgendaTypeFilter] = useState<'Tous' | AgendaEvent['type'] | 'Suivis'>('Tous');

  const filteredEvents = React.useMemo(() => {
    const sorted = [...data.agendaEvents].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
    return sorted.filter((evt) => {
      if (agendaTypeFilter === 'Suivis' && !data.savedAgendaIds.includes(evt.id)) return false;
      if (
        agendaTypeFilter !== 'Tous' &&
        agendaTypeFilter !== 'Suivis' &&
        evt.type !== agendaTypeFilter
      ) {
        return false;
      }
      const q = agendaSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.type.toLowerCase().includes(q) ||
        (evt.referenceCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [data.agendaEvents, data.savedAgendaIds, agendaSearch, agendaTypeFilter]);

  return (
    <ModalWrapper
      isOpen={!!mode}
      onClose={onClose}
      title={
        mode === 'news'
          ? 'Toutes les actualités de la Division'
          : 'Agenda officiel et avis réglementaires'
      }
      maxWidthClass="max-w-3xl"
    >
      {mode === 'news' && (
        <div className="divide-y divide-slate-100">
          {data.news.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => {
                onClose();
                onSelectNews(article);
              }}
              className="block w-full py-4 text-left transition-colors hover:bg-slate-50 px-2 rounded-lg cursor-pointer"
            >
              <p className="text-xs font-medium text-[#004E9E]">
                {article.territory} <span aria-hidden="true">·</span> {article.publishedDate}
              </p>
              <h4 className="mt-1 font-display tracking-tight text-base font-semibold text-slate-900">
                {article.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{article.excerpt}</p>
            </button>
          ))}
        </div>
      )}

      {mode === 'agenda' && (
        <div className="space-y-4">
          <div className="space-y-3 border-b border-slate-100 pb-4">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={agendaSearch}
                onChange={(e) => setAgendaSearch(e.target.value)}
                placeholder="Rechercher un avis, une commission, un lieu..."
                className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-base sm:text-xs text-slate-900 focus:border-[#007FFF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: 'Tous', label: 'Tous' },
                  { key: 'Avis Réglementaire', label: 'Avis Réglementaires' },
                  { key: 'Commission Technique', label: 'Commissions' },
                  { key: 'Atelier Géologique', label: 'Ateliers' },
                  { key: 'Inspection Provinciale', label: 'Inspections' },
                  { key: 'Suivis', label: `Mes rappels (${data.savedAgendaIds.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setAgendaTypeFilter(tab.key)}
                  className={`min-h-[44px] sm:min-h-[36px] rounded-xl sm:rounded-lg px-3.5 py-2 sm:px-3 sm:py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    agendaTypeFilter === tab.key
                      ? 'bg-[#004E9E] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Aucun avis ou événement trouvé pour ces critères.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEvents.map((evt) => {
                const isSaved = data.savedAgendaIds.includes(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="flex items-start justify-between gap-3 py-4 px-2 rounded-lg hover:bg-slate-50"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectEvent(evt);
                      }}
                      className="flex flex-1 items-start gap-4 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-[#CE1021] font-bold text-white tabular-nums">
                        <span className="text-base leading-none">{evt.day}</span>
                        <span className="mt-0.5 text-[10px]">{evt.month}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500">
                          {evt.type} <span aria-hidden="true">·</span> {evt.time}
                          {evt.referenceCode ? ` · ${evt.referenceCode}` : ''}
                        </p>
                        <h4 className="mt-0.5 text-sm font-semibold text-slate-900">
                          {evt.title}
                        </h4>
                        <p className="mt-1 text-xs text-slate-600 truncate">{evt.location}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSavedAgenda(evt.id)}
                      aria-label={isSaved ? 'Retirer le rappel' : 'Activer le rappel'}
                      className={`flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#007FFF] bg-[#007FFF]/10 text-[#004E9E]'
                          : 'border-slate-200 text-slate-400 hover:border-[#007FFF] hover:text-[#007FFF]'
                      }`}
                    >
                      {isSaved ? (
                        <BellRing className="h-4 w-4" />
                      ) : (
                        <Bell className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </ModalWrapper>
  );
};

export const GuichetModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { addGuichetRequest } = useSiteContent();
  const [procedure, setProcedure] = useState('Consultation Carothèque & Rapports');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [permitRef, setPermitRef] = useState('');
  const [message, setMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const refNumber = `DPMG-KOL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    addGuichetRequest({
      reference: refNumber,
      procedure,
      organization,
      email,
      permitRef,
      message,
    });
    setSubmittedRef(refNumber);
  };

  const handleResetAndClose = () => {
    setSubmittedRef(null);
    setOrganization('');
    setEmail('');
    setPermitRef('');
    setMessage('');
    onClose();
  };

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title="Guichet & Démarches Administratives — Kolwezi"
    >
      {submittedRef ? (
        <div className="py-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#007FFF]/10 text-[#007FFF]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h4 className="mt-4 font-display tracking-tight text-xl font-semibold text-slate-900">
            Requête enregistrée au Guichet Provincial
          </h4>
          <p className="mt-2 text-sm text-slate-600">
            Numéro de suivi attribué :{' '}
            <span className="font-mono font-semibold text-[#CE1021]">{submittedRef}</span>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Les services techniques de la Division Provinciale des Mines (Kolwezi) vous répondront sous 48 heures ouvrables.
          </p>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            Terminer
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#007FFF]" />
            <span>
              Avenue des Mines, Quartier Biashara, Kolwezi · Ouvert du lundi au vendredi de 08h00 à 16h00.
            </span>
          </div>

          <div>
            <label htmlFor="guichet-proc" className="block text-xs font-semibold text-slate-700">
              Nature de la démarche
            </label>
            <select
              id="guichet-proc"
              value={procedure}
              onChange={(e) => setProcedure(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#007FFF] focus:outline-none"
            >
              <option>Consultation Carothèque &amp; Rapports</option>
              <option>Dépôt de Rapport Technique Annuel (PR / PE)</option>
              <option>Attestation de Conformité &amp; Inspection</option>
              <option>Encadrement Coopérative &amp; Traçabilité ZEA</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="guichet-org" className="block text-xs font-semibold text-slate-700">
                Société / Bureau d&apos;études / Demandeur *
              </label>
              <input
                id="guichet-org"
                required
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Ex. : Bureau Géologique du Katanga"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#007FFF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="guichet-email" className="block text-xs font-semibold text-slate-700">
                Courriel officiel *
              </label>
              <input
                id="guichet-email"
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@operateur.cd"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#007FFF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="guichet-permit" className="block text-xs font-semibold text-slate-700">
              Référence titre minier ou dossier (facultatif)
            </label>
            <input
              id="guichet-permit"
              type="text"
              value={permitRef}
              onChange={(e) => setPermitRef(e.target.value)}
              placeholder="Ex. : PE-13054 / DPMG-LUB-2026-041"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs text-slate-900 focus:border-[#007FFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="guichet-msg" className="block text-xs font-semibold text-slate-700">
              Objet détaillé de la demande *
            </label>
            <textarea
              id="guichet-msg"
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Précisez les documents, coordonnées cadastrales ou rendez-vous souhaités…"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#007FFF] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleResetAndClose}
              className="rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="rounded-full bg-[#CE1021] px-6 py-2 text-xs font-semibold text-white hover:bg-[#9F0C19] cursor-pointer"
            >
              Transmettre au Guichet
            </motion.button>
          </div>
        </form>
      )}
    </ModalWrapper>
  );
};
