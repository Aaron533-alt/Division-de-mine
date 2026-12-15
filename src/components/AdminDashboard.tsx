import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Newspaper,
  Database,
  BookOpen,
  Calendar,
  Settings,
  Inbox,
  ArrowLeft,
  Download,
  Upload,
  RotateCcw,
  Lock,
  Plus,
  Pencil,
  Trash2,
  Star,
  Check,
  X,
  Image as ImageIcon,
  MapPin,
  FileText,
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  Search,
  ChevronRight,
  FolderOpen,
  ArrowUpRight,
  Menu,
  Images,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import {
  Territory,
  MineralSubstance,
  PermitType,
  NewsArticle,
  MiningSiteRecord,
  ProductionStat,
  GeologicalReport,
  AgendaEvent,
  SiteSettings,
  GuichetRequest,
  DEFAULT_SITE_SETTINGS,
} from '../data/lualabaData';
import { BiometricGateForm, BiometricSettingsPanel } from './BiometricAuthPanel';
import { TiltCard } from './TiltCard';

interface AdminDashboardProps {
  onExitAdmin: () => void;
}

type AdminTab =
  | 'overview'
  | 'news'
  | 'mining'
  | 'reports'
  | 'agenda'
  | 'settings'
  | 'guichet';

const TERRITORY_OPTIONS: Territory[] = [
  'Kolwezi',
  'Mutshatsha',
  'Lubudi',
  'Dilolo',
  'Kapanga',
  'Sandoa',
];

const SUBSTANCE_OPTIONS: MineralSubstance[] = [
  'Cuivre (Cu)',
  'Cobalt (Co)',
  'Manganèse (Mn)',
  'Cassitérite (Sn)',
  'Or (Au)',
];

const PERMIT_TYPES: PermitType[] = ['PE', 'PR', 'PEPM', 'ZEA'];

const SITE_STATUSES: MiningSiteRecord['status'][] = [
  'En exploitation',
  'Exploration active',
  'Encadrement artisanal',
  'Réhabilitation',
];

const REPORT_CATEGORIES: GeologicalReport['category'][] = [
  'Stratigraphie',
  'Gîtes Cupro-Cobaltifères',
  'Hydrogéologie',
  'Cartographie Structurale',
];

const EVENT_TYPES: AgendaEvent['type'][] = [
  'Commission Technique',
  'Avis Réglementaire',
  'Atelier Géologique',
  'Inspection Provinciale',
];

const FRENCH_MONTHS_SHORT = [
  'JAN.',
  'FÉV.',
  'MAR.',
  'AVR.',
  'MAI',
  'JUIN',
  'JUIL.',
  'AOÛT',
  'SEPT.',
  'OCT.',
  'NOV.',
  'DÉC.',
];

const isoCompactToInputDate = (isoCompact: string): string => {
  const clean = isoCompact.replace(/[^0-9]/g, '');
  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)}`;
  }
  return '2026-12-28';
};

const VISUAL_THEMES: { value: NewsArticle['visualTheme']; label: string }[] = [
  { value: 'stratigraphy', label: 'Stratigraphie (Bleu DRC)' },
  { value: 'inspection', label: 'Inspection terrain (Or)' },
  { value: 'artisanal', label: 'Encadrement ZEA (Rouge)' },
  { value: 'laboratory', label: 'Laboratoire & Analyses' },
  { value: 'cadastre', label: 'Cadastre & Guichet' },
];

const ADMIN_PASSCODE = 'LUALABA2026';

/* Folder-shaped Quick Access Card inspired by the reference design */
const FolderCard: React.FC<{
  active?: boolean;
  eyebrow: string;
  title: string;
  countLabel: string;
  badges: { initials: string; bg: string; text: string }[];
  onClick: () => void;
}> = ({ active, eyebrow, title, countLabel, badges, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007FFF] rounded-2xl cursor-pointer"
    >
      <TiltCard
        maxTilt={7}
        scaleOnHover={1.015}
        glare={false}
        whileTap={{ scale: 0.985 }}
        className="relative w-full pt-3 rounded-2xl"
      >
        {/* Folder raised top-left tab */}
        <div
          className={`absolute top-0 left-0 h-4 w-24 rounded-t-xl transition-colors ${
            active
              ? 'bg-gradient-to-r from-[#007FFF] to-[#005CC5]'
              : 'bg-[#EEF3FA] group-hover:bg-[#E2ECF8]'
          }`}
        />
        {/* Folder main body */}
        <div
          className={`relative overflow-hidden rounded-2xl rounded-tl-none p-4 sm:p-5 transition-colors ${
            active
              ? 'bg-gradient-to-br from-[#007FFF] via-[#0062CC] to-[#004E9E] text-white shadow-[0_14px_30px_-10px_rgba(0,78,158,0.45)]'
              : 'bg-[#F4F7FC] hover:bg-[#EBF2FB] text-slate-900 border border-slate-200/70'
          }`}
        >
          <p
            className={`text-[10px] font-bold uppercase tracking-wider ${
              active ? 'text-white/80' : 'text-slate-400'
            }`}
          >
            {eyebrow}
          </p>

          {/* Circular badge cluster */}
          <div className="mt-3 flex items-center -space-x-2">
            {badges.map((b, idx) => (
              <span
                key={idx}
                style={{ backgroundColor: b.bg, color: b.text }}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold ring-2 ${
                  active ? 'ring-[#0062CC]' : 'ring-[#F4F7FC]'
                }`}
              >
                {b.initials}
              </span>
            ))}
          </div>

          <div className="mt-4 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  active ? 'text-[#F7D618]' : 'text-slate-400'
                }`}
              >
                {countLabel}
              </p>
              <p
                className={`mt-0.5 text-sm font-bold truncate ${
                  active ? 'text-white' : 'text-[#004E9E]'
                }`}
              >
                {title}
              </p>
            </div>
            <ChevronRight
              className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                active ? 'text-white/90' : 'text-[#007FFF]'
              }`}
            />
          </div>
        </div>
      </TiltCard>
    </button>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExitAdmin }) => {
  const {
    data,
    updateSettings,
    addNews,
    updateNews,
    deleteNews,
    setFeaturedNews,
    addMiningSite,
    updateMiningSite,
    deleteMiningSite,
    upsertProductionStat,
    deleteProductionStat,
    addReport,
    updateReport,
    deleteReport,
    addAgendaEvent,
    updateAgendaEvent,
    deleteAgendaEvent,
    updateTerritory,
    updateGuichetRequestStatus,
    importFullState,
    resetToDefaults,
  } = useSiteContent();

  // Security Gate
  const [isUnlocked, setIsUnlocked] = useState(false);

  // Navigation, Search & Feedback
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [selectedOverviewRowId, setSelectedOverviewRowId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(
    null
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    setToastMessage({ text, tone });
    window.setTimeout(() => {
      setToastMessage((curr) => (curr?.text === text ? null : curr));
    }, 3400);
  };

  // ---------- 1. NEWS STATE & FORM ----------
  const emptyNewsForm = (): Omit<NewsArticle, 'id'> & {
    paragraphsText: string;
    images: string[];
    pendingImageUrl: string;
  } => ({
    title: '',
    kicker: 'Communiqué Officiel · Direction Provinciale',
    publishedDate: new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }),
    dateLabel: new Date()
      .toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
      .toUpperCase(),
    territory: 'Kolwezi',
    readTime: '3 min de lecture',
    excerpt: '',
    content: [],
    paragraphsText: '',
    featured: false,
    visualTheme: 'stratigraphy',
    imageUrl: '',
    images: [],
    pendingImageUrl: '',
  });

  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsForm, setNewsForm] = useState(emptyNewsForm);

  const handleEditNews = (article: NewsArticle) => {
    const mergedImages: string[] = [];
    if (Array.isArray(article.images)) {
      article.images.forEach((src) => {
        if (src && !mergedImages.includes(src)) mergedImages.push(src);
      });
    }
    if (article.imageUrl && !mergedImages.includes(article.imageUrl)) {
      mergedImages.unshift(article.imageUrl);
    }

    setEditingNewsId(article.id);
    setNewsForm({
      title: article.title,
      kicker: article.kicker,
      publishedDate: article.publishedDate,
      dateLabel: article.dateLabel,
      territory: article.territory,
      readTime: article.readTime,
      excerpt: article.excerpt,
      content: article.content,
      paragraphsText: article.content.join('\n\n'),
      featured: Boolean(article.featured),
      visualTheme: article.visualTheme,
      imageUrl: mergedImages[0] ?? '',
      images: mergedImages,
      pendingImageUrl: '',
    });
    setActiveTab('news');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.title.trim() || !newsForm.excerpt.trim()) {
      showToast('Veuillez renseigner au minimum un titre et un résumé.', 'error');
      return;
    }
    const paragraphs = newsForm.paragraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const cleanedImages = newsForm.images.map((s) => s.trim()).filter(Boolean);
    if (newsForm.pendingImageUrl.trim() && !cleanedImages.includes(newsForm.pendingImageUrl.trim())) {
      cleanedImages.push(newsForm.pendingImageUrl.trim());
    }

    const payload: Omit<NewsArticle, 'id'> = {
      title: newsForm.title.trim(),
      kicker: newsForm.kicker.trim() || 'Actualité Provinciale',
      publishedDate: newsForm.publishedDate.trim(),
      dateLabel: newsForm.dateLabel.trim() || 'ACTU',
      territory: newsForm.territory,
      readTime: newsForm.readTime.trim() || '3 min de lecture',
      excerpt: newsForm.excerpt.trim(),
      content: paragraphs.length > 0 ? paragraphs : [newsForm.excerpt.trim()],
      featured: newsForm.featured,
      visualTheme: newsForm.visualTheme,
      imageUrl: cleanedImages[0] || undefined,
      images: cleanedImages.length > 0 ? cleanedImages : undefined,
    };

    if (editingNewsId) {
      updateNews(editingNewsId, payload);
      if (payload.featured) {
        setFeaturedNews(editingNewsId);
      }
      showToast('Actualité mise à jour et publiée sur le portail.');
      setEditingNewsId(null);
    } else {
      addNews(payload);
      showToast('Nouvelle actualité ajoutée et publiée en direct.');
    }
    setNewsForm(emptyNewsForm());
  };

  const readAndOptimizeImage = (file: File, maxDim = 1280, quality = 0.82): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve('');
      reader.onload = () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        if (!raw || file.type === 'image/svg+xml') {
          resolve(raw);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(raw);
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
          const width = Math.round(img.width * scale);
          const height = Math.round(img.height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(raw);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const compressed = canvas.toDataURL('image/jpeg', quality);
            resolve(compressed.length < raw.length ? compressed : raw);
          } catch {
            resolve(raw);
          }
        };
        img.src = raw;
      };
      reader.readAsDataURL(file);
    });

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    Promise.all(files.map((file) => readAndOptimizeImage(file, 1280, 0.82))).then((loaded) => {
      const valid = loaded.filter(Boolean);
      if (valid.length > 0) {
        setNewsForm((prev) => ({
          ...prev,
          images: [...prev.images, ...valid],
          imageUrl: prev.images[0] ?? valid[0],
        }));
        showToast(
          valid.length > 1
            ? `${valid.length} photos optimisées et ajoutées à la galerie de l’actualité.`
            : 'Photo optimisée et ajoutée à la galerie de l’actualité.'
        );
      }
    });
    e.target.value = '';
  };

  const handleAddPendingImageUrl = () => {
    const url = newsForm.pendingImageUrl.trim();
    if (!url) return;
    setNewsForm((prev) => {
      const next = prev.images.includes(url) ? prev.images : [...prev.images, url];
      return {
        ...prev,
        images: next,
        imageUrl: next[0] ?? '',
        pendingImageUrl: '',
      };
    });
    showToast('Lien photo ajouté à l’actualité.');
  };

  const handleRemoveNewsPhoto = (indexToRemove: number) => {
    setNewsForm((prev) => {
      const next = prev.images.filter((_, idx) => idx !== indexToRemove);
      return {
        ...prev,
        images: next,
        imageUrl: next[0] ?? '',
      };
    });
  };

  const handleSetCoverNewsPhoto = (indexToPromote: number) => {
    setNewsForm((prev) => {
      const target = prev.images[indexToPromote];
      if (!target) return prev;
      const next = [target, ...prev.images.filter((_, idx) => idx !== indexToPromote)];
      return {
        ...prev,
        images: next,
        imageUrl: next[0] ?? '',
      };
    });
    showToast('Photo définie comme couverture principale.');
  };

  // ---------- 2. MINING SITES & STATS STATE ----------
  const emptySiteForm = (): Omit<MiningSiteRecord, 'id'> => ({
    permitCode: '',
    permitType: 'PE',
    siteName: '',
    operator: '',
    territory: 'Kolwezi',
    primarySubstance: 'Cuivre (Cu)',
    secondarySubstance: undefined,
    annualProductionTonnes: 0,
    gradePercent: 0,
    status: 'En exploitation',
    coordinates: '10°43′00″S 25°28′00″E',
    geologicalFormation: 'Groupe des Mines (R-2)',
    lastInspectionDate: new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    summary: '',
  });

  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [siteForm, setSiteForm] = useState(emptySiteForm);
  const [statForm, setStatForm] = useState<ProductionStat>({
    year: '2026',
    cuivreKt: 2480,
    cobaltKt: 154.5,
    manganeseKt: 98.2,
    artisanalPercent: 7.8,
  });

  const handleEditSite = (site: MiningSiteRecord) => {
    setEditingSiteId(site.id);
    setSiteForm({
      permitCode: site.permitCode,
      permitType: site.permitType,
      siteName: site.siteName,
      operator: site.operator,
      territory: site.territory,
      primarySubstance: site.primarySubstance,
      secondarySubstance: site.secondarySubstance,
      annualProductionTonnes: site.annualProductionTonnes,
      gradePercent: site.gradePercent,
      status: site.status,
      coordinates: site.coordinates,
      geologicalFormation: site.geologicalFormation,
      lastInspectionDate: site.lastInspectionDate,
      summary: site.summary,
    });
    setActiveTab('mining');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteForm.permitCode.trim() || !siteForm.siteName.trim() || !siteForm.operator.trim()) {
      showToast('Code titre, nom du gisement et opérateur sont obligatoires.', 'error');
      return;
    }
    const payload: Omit<MiningSiteRecord, 'id'> = {
      ...siteForm,
      permitCode: siteForm.permitCode.trim().toUpperCase(),
      siteName: siteForm.siteName.trim(),
      operator: siteForm.operator.trim(),
      annualProductionTonnes: Number(siteForm.annualProductionTonnes) || 0,
      gradePercent: Number(siteForm.gradePercent) || 0,
      summary: siteForm.summary.trim() || 'Périmètre suivi par la Division Provinciale des Mines.',
    };

    if (editingSiteId) {
      updateMiningSite(editingSiteId, payload);
      showToast('Fiche du site minier mise à jour.');
      setEditingSiteId(null);
    } else {
      addMiningSite(payload);
      showToast('Nouveau site minier ajouté au registre.');
    }
    setSiteForm(emptySiteForm());
  };

  const handleSubmitStat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statForm.year.trim()) return;
    upsertProductionStat({
      year: statForm.year.trim(),
      cuivreKt: Number(statForm.cuivreKt) || 0,
      cobaltKt: Number(statForm.cobaltKt) || 0,
      manganeseKt: Number(statForm.manganeseKt) || 0,
      artisanalPercent: Number(statForm.artisanalPercent) || 0,
    });
    showToast(`Statistiques de production ${statForm.year} enregistrées.`);
  };

  // ---------- 3. GEOLOGICAL REPORTS STATE ----------
  const emptyReportForm = (): Omit<GeologicalReport, 'id'> & {
    findingsText: string;
    formationsText: string;
  } => ({
    accessionCode: `DPMG-LUB-2026-0${data.reports.length + 45}`,
    title: '',
    subtitle: '',
    category: 'Stratigraphie',
    territory: 'Kolwezi',
    publishedDate: 'Décembre 2026',
    authorUnit: 'Service Géologique Provincial · Kolwezi',
    pages: 48,
    scale: '1 : 25 000',
    abstract: '',
    keyFindings: [],
    formationsCovered: [],
    findingsText: '',
    formationsText: 'Groupe des Mines (R-2), Dolomies Stratifiées',
    coverAccent: 'blue',
  });

  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [reportForm, setReportForm] = useState(emptyReportForm);

  const handleEditReport = (report: GeologicalReport) => {
    setEditingReportId(report.id);
    setReportForm({
      accessionCode: report.accessionCode,
      title: report.title,
      subtitle: report.subtitle,
      category: report.category,
      territory: report.territory,
      publishedDate: report.publishedDate,
      authorUnit: report.authorUnit,
      pages: report.pages,
      scale: report.scale ?? '',
      abstract: report.abstract,
      keyFindings: report.keyFindings,
      formationsCovered: report.formationsCovered,
      findingsText: report.keyFindings.join('\n'),
      formationsText: report.formationsCovered.join(', '),
      coverAccent: report.coverAccent,
    });
    setActiveTab('reports');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.title.trim() || !reportForm.accessionCode.trim()) {
      showToast('Code d’archives et titre du rapport sont requis.', 'error');
      return;
    }
    const keyFindings = reportForm.findingsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const formationsCovered = reportForm.formationsText
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const payload: Omit<GeologicalReport, 'id'> = {
      accessionCode: reportForm.accessionCode.trim(),
      title: reportForm.title.trim(),
      subtitle: reportForm.subtitle.trim() || 'Rapport technique officiel de la Division Provinciale',
      category: reportForm.category,
      territory: reportForm.territory,
      publishedDate: reportForm.publishedDate.trim(),
      authorUnit: reportForm.authorUnit.trim(),
      pages: Number(reportForm.pages) || 32,
      scale: reportForm.scale?.trim() || undefined,
      abstract: reportForm.abstract.trim() || reportForm.subtitle.trim(),
      keyFindings:
        keyFindings.length > 0
          ? keyFindings
          : ['Observations géologiques validées par le service provincial de Kolwezi.'],
      formationsCovered: formationsCovered.length > 0 ? formationsCovered : ['Supergroupe du Katanga'],
      coverAccent: reportForm.coverAccent,
    };

    if (editingReportId) {
      updateReport(editingReportId, payload);
      showToast('Rapport géologique mis à jour dans le Kiosque.');
      setEditingReportId(null);
    } else {
      addReport(payload);
      showToast('Nouveau rapport publié dans le Kiosque.');
    }
    setReportForm(emptyReportForm());
  };

  // ---------- 4. AGENDA & TERRITORIES STATE ----------
  const emptyEventForm = (): Omit<AgendaEvent, 'id'> => ({
    day: '28',
    month: 'DÉC.',
    isoDate: '20261228',
    title: '',
    type: 'Commission Technique',
    location: 'Siège de la Division · Kolwezi',
    time: '09h30 – 12h30',
    description: '',
    referenceCode: '',
    rsvpEnabled: true,
  });

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState(emptyEventForm);

  const handleEventDateChange = (dateStr: string) => {
    if (!dateStr) return;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return;
    const [year, monthNumStr, dayNumStr] = parts;
    const monthIndex = parseInt(monthNumStr, 10) - 1;
    const monthLabel = FRENCH_MONTHS_SHORT[monthIndex] ?? 'JAN.';
    setEventForm((prev) => ({
      ...prev,
      day: dayNumStr.padStart(2, '0'),
      month: monthLabel,
      isoDate: `${year}${monthNumStr}${dayNumStr}`,
    }));
  };

  const handleEditEvent = (evt: AgendaEvent) => {
    setEditingEventId(evt.id);
    setEventForm({
      day: evt.day,
      month: evt.month,
      isoDate: evt.isoDate,
      title: evt.title,
      type: evt.type,
      location: evt.location,
      time: evt.time,
      description: evt.description,
      referenceCode: evt.referenceCode ?? '',
      rsvpEnabled: evt.rsvpEnabled ?? true,
    });
    setActiveTab('agenda');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title.trim()) {
      showToast('Le titre de l’événement ou de l’avis est requis.', 'error');
      return;
    }
    const payload: Omit<AgendaEvent, 'id'> = {
      ...eventForm,
      day: eventForm.day.trim().padStart(2, '0'),
      month: eventForm.month.trim().toUpperCase(),
      isoDate: eventForm.isoDate.replace(/[^0-9]/g, '') || '20261228',
      title: eventForm.title.trim(),
      location: eventForm.location.trim() || 'Siège de la Division · Kolwezi',
      time: eventForm.time.trim() || '09h00 – 12h00',
      description: eventForm.description.trim(),
      referenceCode: eventForm.referenceCode?.trim() || undefined,
      rsvpEnabled: eventForm.rsvpEnabled ?? true,
    };
    if (editingEventId) {
      updateAgendaEvent(editingEventId, payload);
      showToast('Événement ou avis officiel mis à jour.');
      setEditingEventId(null);
    } else {
      addAgendaEvent(payload);
      showToast('Nouvel événement ajouté à l’Agenda & Avis.');
    }
    setEventForm(emptyEventForm());
  };

  // ---------- 5. SITE SETTINGS STATE ----------
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(data.settings);

  const handleHeroImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readAndOptimizeImage(file, 1600, 0.84).then((optimized) => {
      if (optimized) {
        setSettingsDraft((prev) => ({ ...prev, heroImageUrl: optimized }));
        showToast('Nouvelle photo d’accueil chargée. Cliquez sur Enregistrer pour appliquer.');
      }
    });
    e.target.value = '';
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(settingsDraft);
    showToast('Paramètres généraux et textes du portail enregistrés.');
  };

  // ---------- 6. EXPORT / IMPORT ----------
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lualaba-mines-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Sauvegarde JSON téléchargée.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const ok = importFullState(reader.result);
        if (ok) {
          showToast('Données du site restaurées avec succès.');
        } else {
          showToast('Fichier JSON invalide.', 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Unified unified rows for Overview "Tous les éléments" table (filtered by live adminSearch)
  type OverviewEntry = {
    uid: string;
    kind: 'Actualité' | 'Titre Minier' | 'Rapport Géologique' | 'Agenda';
    title: string;
    ownerOrZone: string;
    dateOrCode: string;
    metricOrType: string;
    accentColor: string;
    onOpen: () => void;
  };

  const unifiedEntries = useMemo<OverviewEntry[]>(() => {
    const items: OverviewEntry[] = [
      ...data.news.map((n) => ({
        uid: `news-${n.id}`,
        kind: 'Actualité' as const,
        title: n.title,
        ownerOrZone: n.territory,
        dateOrCode: n.publishedDate,
        metricOrType: n.featured ? 'À la une' : n.readTime,
        accentColor: '#007FFF',
        onOpen: () => handleEditNews(n),
      })),
      ...data.reports.map((r) => ({
        uid: `rep-${r.id}`,
        kind: 'Rapport Géologique' as const,
        title: r.title,
        ownerOrZone: r.territory,
        dateOrCode: r.publishedDate,
        metricOrType: `${r.pages} pages`,
        accentColor: '#CE1021',
        onOpen: () => handleEditReport(r),
      })),
      ...data.miningSites.map((s) => ({
        uid: `site-${s.id}`,
        kind: 'Titre Minier' as const,
        title: `${s.permitCode} · ${s.siteName}`,
        ownerOrZone: s.operator,
        dateOrCode: s.lastInspectionDate,
        metricOrType: `${s.annualProductionTonnes.toLocaleString('fr-FR')} t`,
        accentColor: '#C89B00',
        onOpen: () => handleEditSite(s),
      })),
      ...data.agendaEvents.map((ev) => ({
        uid: `evt-${ev.id}`,
        kind: 'Agenda' as const,
        title: ev.title,
        ownerOrZone: ev.location,
        dateOrCode: `${ev.day} ${ev.month}`,
        metricOrType: ev.type,
        accentColor: '#004E9E',
        onOpen: () => handleEditEvent(ev),
      })),
    ];

    const q = adminSearch.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        it.ownerOrZone.toLowerCase().includes(q) ||
        it.kind.toLowerCase().includes(q) ||
        it.dateOrCode.toLowerCase().includes(q)
    );
  }, [data.news, data.reports, data.miningSites, data.agendaEvents, adminSearch]);

  // ---------- GATE UNLOCK SCREEN ----------
  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#005CC5] via-[#007FFF] to-[#004E9E] flex flex-col justify-center items-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-[28px] overflow-hidden shadow-[0_28px_60px_-15px_rgba(0,35,85,0.45)]">
          <div className="h-1.5 w-full flex">
            <div className="flex-1 bg-[#007FFF]" />
            <div className="flex-1 bg-[#F7D618]" />
            <div className="flex-1 bg-[#CE1021]" />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-[#007FFF]/10 text-[#004E9E] flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full min-h-[40px] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Retour au site
              </button>
            </div>

            <p className="text-[11px] font-bold uppercase tracking-wider text-[#007FFF]">
              Console d’Administration · Lualaba
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-slate-900">
              Espace Administrateur
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Authentifiez-vous par empreinte digitale, reconnaissance faciale ou code d’accès pour gérer le portail.
            </p>

            <BiometricGateForm
              expectedPasscode={ADMIN_PASSCODE}
              onUnlock={(msg) => {
                setIsUnlocked(true);
                if (msg) showToast(msg);
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  const pendingGuichetCount = data.guichetRequests.filter((r) => r.status === 'Nouvelle').length;
  const featuredNews = data.news.find((n) => n.featured) ?? data.news[0];
  const totalPermitsCount = data.territories.reduce((acc, t) => acc + t.activePermits, 0);
  const permitsProgressPct = Math.min(100, Math.round((data.miningSites.length / Math.max(totalPermitsCount, 12)) * 100) + 52);
  const contentCoveragePct = Math.min(100, (data.news.length + data.reports.length) * 8);

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Tableau de bord', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'news', label: 'Actualités', icon: <Newspaper className="w-4 h-4" />, badge: data.news.length },
    { id: 'mining', label: 'Données Minières', icon: <Database className="w-4 h-4" />, badge: data.miningSites.length },
    { id: 'reports', label: 'Rapports Kiosque', icon: <BookOpen className="w-4 h-4" />, badge: data.reports.length },
    { id: 'agenda', label: 'Agenda & Carte', icon: <Calendar className="w-4 h-4" /> },
    { id: 'settings', label: 'Textes & Photo', icon: <Settings className="w-4 h-4" /> },
    {
      id: 'guichet',
      label: 'Requêtes Guichet',
      icon: <Inbox className="w-4 h-4" />,
      badge: pendingGuichetCount || undefined,
    },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    if (tab === 'settings') {
      setSettingsDraft(data.settings);
    }
    setActiveTab(tab);
    setMobileSidebarOpen(false);
  };

  return (
    /* Outer DRC Cobalt/Azur frame matching the signature rounded white dashboard window from the reference */
    <div className="min-h-screen overflow-x-clip bg-gradient-to-br from-[#0062CC] via-[#007FFF] to-[#004E9E] p-0 sm:p-3 lg:p-5 flex flex-col">
      {/* Main Rounded White Container Shell */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto bg-white sm:rounded-[28px] overflow-hidden shadow-[0_28px_70px_-18px_rgba(0,30,80,0.45)] flex flex-col lg:flex-row relative">
        {/* LEFT CURVED SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex lg:w-[252px] shrink-0 flex-col bg-white">
          {/* Top-Left White Brand Cutout */}
          <div className="h-[88px] px-6 flex items-center gap-3 bg-white">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#007FFF] to-[#004E9E] text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E] truncate">
                Mines Lualaba
              </p>
              <div className="mt-0.5 flex items-center gap-1">
                <span className="h-1 w-4 rounded-full bg-[#007FFF]" />
                <span className="h-1 w-3 rounded-full bg-[#F7D618]" />
                <span className="h-1 w-3 rounded-full bg-[#CE1021]" />
              </div>
            </div>
          </div>

          {/* Signature Curved Blue Navigation Body (rounded-tr-[44px]) */}
          <div className="flex-1 bg-gradient-to-b from-[#006FE6] via-[#005CC5] to-[#004E9E] rounded-tr-[44px] px-5 pt-7 pb-6 text-white flex flex-col justify-between">
            <div>
              {/* White Primary Pill CTA button matching "Upload New File" */}
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setEditingNewsId(null);
                  setNewsForm(emptyNewsForm());
                  handleSelectTab('news');
                }}
                className="w-full min-h-[44px] rounded-full bg-white text-[#004E9E] hover:bg-[#F7D618] hover:text-slate-950 font-semibold text-xs px-4 shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Publier une actualité</span>
              </motion.button>

              {/* Vertical Menu Links */}
              <nav className="mt-7 space-y-1.5" aria-label="Menu administration">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 min-h-[42px] rounded-xl text-[13px] transition-all cursor-pointer ${
                        active
                          ? 'bg-white/18 text-white font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]'
                          : 'text-white/75 hover:text-white hover:bg-white/10 font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className={active ? 'text-[#F7D618]' : 'text-white/70'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                            active ? 'bg-[#F7D618] text-slate-950' : 'bg-white/15 text-white'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Storage-Style Portal Status Widget */}
            <div className="pt-6 border-t border-white/15 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                Couverture du portail
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-white">
                  <span>Registre & Titres</span>
                  <span className="font-mono text-[11px] text-[#F7D618] tabular-nums">
                    {data.miningSites.length} sites
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-300"
                    style={{ width: `${permitsProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium text-white">
                  <span>Actualités & Rapports</span>
                  <span className="font-mono text-[11px] text-white/80 tabular-nums">
                    {data.news.length + data.reports.length} docs
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F7D618] transition-all duration-300"
                    style={{ width: `${contentCoveragePct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={onExitAdmin}
                className="w-full pt-1 inline-flex items-center justify-between text-xs font-semibold text-white hover:text-[#F7D618] transition-colors cursor-pointer"
              >
                <span>Voir le site public</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* MOBILE DRAWER SIDEBAR */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="relative w-72 max-w-[85vw] bg-gradient-to-b from-[#006FE6] to-[#004E9E] text-white flex flex-col p-5 z-10"
              >
                <div className="flex items-center justify-between pb-4 border-b border-white/15">
                  <span className="font-[family-name:var(--font-display)] text-base font-bold">
                    Mines Lualaba · Admin
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center cursor-pointer"
                    aria-label="Fermer le menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsId(null);
                    setNewsForm(emptyNewsForm());
                    handleSelectTab('news');
                  }}
                  className="mt-4 w-full min-h-[44px] rounded-full bg-white text-[#004E9E] font-semibold text-xs px-4 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publier une actualité</span>
                </button>

                <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
                  {navItems.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3.5 min-h-[44px] rounded-xl text-sm ${
                          active ? 'bg-white/20 text-white font-semibold' : 'text-white/80'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-white/15">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="pt-4 border-t border-white/15 space-y-2">
                  <button
                    type="button"
                    onClick={onExitAdmin}
                    className="w-full min-h-[44px] rounded-full bg-[#F7D618] text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Voir le site public</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUnlocked(false)}
                    className="w-full min-h-[40px] rounded-full bg-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Verrouiller</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* RIGHT WORKSPACE PANEL */}
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* CLEAN TOP HEADER BAR (Matches search pill + right actions & profile badge) */}
          <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-100">
            <div className="px-4 sm:px-7 lg:px-9 h-[76px] flex items-center justify-between gap-3">
              {/* Mobile hamburger + Live Search Pill */}
              <div className="flex items-center gap-2.5 flex-1 max-w-xl">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden w-11 h-11 rounded-full bg-[#F4F7FC] text-[#004E9E] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Ouvrir la navigation"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={adminSearch}
                    onChange={(e) => {
                      setAdminSearch(e.target.value);
                      if (activeTab !== 'overview' && e.target.value.trim()) {
                        setActiveTab('overview');
                      }
                    }}
                    placeholder="Rechercher actualité, titre PE, rapport..."
                    className="w-full h-11 pl-11 pr-4 rounded-full bg-[#F4F7FC] text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#007FFF]/30 transition-all"
                  />
                </div>
              </div>

              {/* Right Utility Actions & Admin Badge */}
              <div className="flex items-center gap-2 shrink-0">
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={handleExportJson}
                  title="Exporter une sauvegarde JSON"
                  className="w-10 h-10 rounded-full hover:bg-[#F4F7FC] text-slate-600 hover:text-[#007FFF] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Exporter JSON"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  title="Importer une sauvegarde JSON"
                  className="w-10 h-10 rounded-full hover:bg-[#F4F7FC] text-slate-600 hover:text-[#004E9E] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Importer JSON"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen((v) => !v)}
                  title="Réinitialiser les données d’origine"
                  className="w-10 h-10 rounded-full hover:bg-red-50 text-slate-600 hover:text-[#CE1021] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Réinitialiser par défaut"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <div className="hidden sm:flex items-center gap-2.5 pl-2 ml-1 border-l border-slate-200">
                  <button
                    type="button"
                    onClick={onExitAdmin}
                    className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-[#F4F7FC] hover:bg-[#E7EFFA] text-xs font-semibold text-[#004E9E] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Site public</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUnlocked(false)}
                    title="Verrouiller la session admin"
                    className="w-9 h-9 rounded-full bg-[#004E9E] text-white text-xs font-bold flex items-center justify-center hover:bg-[#CE1021] transition-colors cursor-pointer"
                  >
                    AD
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Horizontal Quick-Tabs */}
            <div className="lg:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#007FFF] text-white'
                        : 'bg-[#F4F7FC] text-slate-700 hover:bg-[#E7EFFA]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          {/* Inline Reset Confirmation Bar */}
          <AnimatePresence>
            {confirmResetOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-red-50 border-b border-red-200 px-4 sm:px-9 overflow-hidden"
              >
                <div className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-[#9F0C19] font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Confirmer la réinitialisation de toutes les actualités, données minières et paramètres d’origine ?
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetToDefaults();
                        setSettingsDraft(DEFAULT_SITE_SETTINGS);
                        setConfirmResetOpen(false);
                        showToast('Toutes les données ont été restaurées aux valeurs initiales.');
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#CE1021] text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirmer
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toast Notification */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="fixed bottom-5 right-5 z-50 max-w-sm"
              >
                <div
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-full border text-xs font-semibold shadow-lg ${
                    toastMessage.tone === 'error'
                      ? 'bg-[#CE1021] border-[#9F0C19] text-white'
                      : 'bg-[#004E9E] border-[#003B78] text-white'
                  }`}
                >
                  <Check className="w-4 h-4 shrink-0 text-[#F7D618]" />
                  <span>{toastMessage.text}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* WORKSPACE BODY */}
          <main className="flex-1 px-4 py-6 sm:px-7 lg:px-9 lg:py-7">
            {/* Section Title Row matching "My Drive [icon]" */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-[26px] font-bold text-[#004E9E]">
                  {navItems.find((n) => n.id === activeTab)?.label}
                </h1>
                <span className="w-8 h-8 rounded-lg bg-[#007FFF]/10 text-[#007FFF] flex items-center justify-center">
                  <FolderOpen className="w-4 h-4" />
                </span>
              </div>

              <div className="flex items-center gap-2">
                {activeTab !== 'news' && (
                  <button
                    type="button"
                    onClick={() => handleSelectTab('news')}
                    className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full bg-[#007FFF] hover:bg-[#0062CC] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nouvelle actualité</span>
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {/* ==================== TAB 1: OVERVIEW (Reference-faithful Folder Quick Access + Clean Table) ==================== */}
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  {/* QUICK ACCESS SECTION (4 cards: 3 folder-tab cards + 1 featured preview card) */}
                  <section aria-labelledby="quick-access-heading">
                    <div className="flex items-center justify-between mb-3">
                      <h2
                        id="quick-access-heading"
                        className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400"
                      >
                        Accès Rapide · Modules du Site
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleSelectTab('settings')}
                        className="text-xs font-semibold text-[#007FFF] hover:text-[#004E9E] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Textes & Apparence</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      {/* Active Blue Folder Card */}
                      <FolderCard
                        active
                        eyebrow="Dossier principal"
                        title="Actualités & Une"
                        countLabel={`${data.news.length} articles`}
                        badges={[
                          { initials: 'KW', bg: '#F7D618', text: '#0F172A' },
                          { initials: 'MT', bg: '#FFFFFF', text: '#004E9E' },
                          { initials: 'LB', bg: '#CE1021', text: '#FFFFFF' },
                          { initials: '+2', bg: '#0F172A', text: '#FFFFFF' },
                        ]}
                        onClick={() => handleSelectTab('news')}
                      />

                      {/* Light Cool Folder Card 2 */}
                      <FolderCard
                        eyebrow="Cadastre & Stats"
                        title="Données Minières"
                        countLabel={`${data.miningSites.length} sites actifs`}
                        badges={[
                          { initials: 'Cu', bg: '#007FFF', text: '#FFFFFF' },
                          { initials: 'Co', bg: '#F7D618', text: '#0F172A' },
                          { initials: 'Mn', bg: '#CE1021', text: '#FFFFFF' },
                        ]}
                        onClick={() => handleSelectTab('mining')}
                      />

                      {/* Light Cool Folder Card 3 */}
                      <FolderCard
                        eyebrow="Kiosque officiel"
                        title="Rapports Géologiques"
                        countLabel={`${data.reports.length} publications`}
                        badges={[
                          { initials: 'R2', bg: '#004E9E', text: '#FFFFFF' },
                          { initials: 'SG', bg: '#007FFF', text: '#FFFFFF' },
                          { initials: 'HG', bg: '#C89B00', text: '#FFFFFF' },
                        ]}
                        onClick={() => handleSelectTab('reports')}
                      />

                      {/* 4th Card: Featured Article / Live Preview Card (mirrors 4th doc card in screenshot) */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          if (featuredNews) {
                            handleEditNews(featuredNews);
                          } else {
                            handleSelectTab('guichet');
                          }
                        }}
                        className="mt-3 text-left bg-[#F4F7FC] hover:bg-[#EBF2FB] border border-slate-200/70 rounded-2xl p-4 flex flex-col justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#007FFF]/15 text-[#004E9E] flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#F7D618] text-slate-950 text-[10px] font-bold">
                            À la une
                          </span>
                        </div>

                        <div className="mt-3">
                          <p className="text-xs font-bold text-[#004E9E] line-clamp-2 leading-snug">
                            {featuredNews?.title ?? data.settings.spotlightTitle}
                          </p>
                          <p className="mt-2 text-[11px] text-slate-500">
                            Modifié : {featuredNews?.publishedDate ?? 'Décembre 2026'}
                          </p>
                        </div>
                      </motion.button>
                    </div>
                  </section>

                  {/* ALL ITEMS / FILES CLEAN DATA TABLE (Mirrors "ALL FILES" section in reference) */}
                  <section aria-labelledby="all-items-heading">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <h2
                        id="all-items-heading"
                        className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400"
                      >
                        Tous les contenus du portail ({unifiedEntries.length})
                      </h2>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => handleSelectTab('agenda')}
                          className="px-3 py-1 rounded-full bg-[#F4F7FC] hover:bg-[#E7EFFA] text-slate-700 font-semibold cursor-pointer"
                        >
                          Agenda ({data.agendaEvents.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectTab('guichet')}
                          className="px-3 py-1 rounded-full bg-[#F4F7FC] hover:bg-[#E7EFFA] text-slate-700 font-semibold cursor-pointer"
                        >
                          Requêtes Guichet ({data.guichetRequests.length})
                        </button>
                      </div>
                    </div>

                    {unifiedEntries.length === 0 ? (
                      <div className="rounded-2xl bg-[#F4F7FC] p-8 text-center">
                        <p className="text-sm font-semibold text-slate-700">
                          Aucun élément ne correspond à « {adminSearch} ».
                        </p>
                        <button
                          type="button"
                          onClick={() => setAdminSearch('')}
                          className="mt-3 px-4 py-2 rounded-full bg-[#007FFF] text-white text-xs font-semibold cursor-pointer"
                        >
                          Effacer la recherche
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                              <th className="py-3 px-3">Titre / Élément</th>
                              <th className="py-3 px-3 hidden sm:table-cell">Catégorie</th>
                              <th className="py-3 px-3 hidden md:table-cell">Territoire / Source</th>
                              <th className="py-3 px-3 hidden lg:table-cell">Date</th>
                              <th className="py-3 px-3 text-right">Détail</th>
                              <th className="py-3 px-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="text-xs sm:text-[13px]">
                            {unifiedEntries.slice(0, 12).map((row) => {
                              const isSelected = selectedOverviewRowId === row.uid;
                              return (
                                <tr
                                  key={row.uid}
                                  onClick={() => setSelectedOverviewRowId(row.uid)}
                                  className={`group rounded-xl transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#E8F1FD] text-[#004E9E]'
                                      : 'hover:bg-[#F4F7FC] text-slate-700'
                                  }`}
                                >
                                  <td className="py-3.5 px-3 rounded-l-xl">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <span
                                        style={{ backgroundColor: `${row.accentColor}15`, color: row.accentColor }}
                                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                                      >
                                        {row.kind === 'Actualité' && <Newspaper className="w-3.5 h-3.5" />}
                                        {row.kind === 'Titre Minier' && <Database className="w-3.5 h-3.5" />}
                                        {row.kind === 'Rapport Géologique' && <FileText className="w-3.5 h-3.5" />}
                                        {row.kind === 'Agenda' && <Calendar className="w-3.5 h-3.5" />}
                                      </span>
                                      <span className="font-semibold text-slate-900 truncate max-w-[220px] sm:max-w-[320px]">
                                        {row.title}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 hidden sm:table-cell text-slate-500 whitespace-nowrap">
                                    {row.kind}
                                  </td>
                                  <td className="py-3.5 px-3 hidden md:table-cell text-slate-500 truncate max-w-[180px]">
                                    {row.ownerOrZone}
                                  </td>
                                  <td className="py-3.5 px-3 hidden lg:table-cell text-slate-500 whitespace-nowrap font-mono text-xs tabular-nums">
                                    {row.dateOrCode}
                                  </td>
                                  <td className="py-3.5 px-3 text-right font-mono text-xs font-semibold text-slate-600 whitespace-nowrap tabular-nums">
                                    {row.metricOrType}
                                  </td>
                                  <td className="py-3.5 px-3 text-right rounded-r-xl whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        row.onOpen();
                                      }}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#007FFF] text-[11px] font-semibold text-[#004E9E] transition-colors cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Modifier</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </motion.div>
              )}

              {/* ==================== TAB 2: NEWS MANAGEMENT ==================== */}
              {activeTab === 'news' && (
                <motion.div
                  key="news"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <form
                    onSubmit={handleSubmitNews}
                    className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                          {editingNewsId
                            ? 'Modifier l’actualité sélectionnée'
                            : 'Publier une nouvelle actualité'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          L’article apparaîtra immédiatement dans la section Actualités du portail public.
                        </p>
                      </div>
                      {editingNewsId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNewsId(null);
                            setNewsForm(emptyNewsForm());
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Annuler l’édition
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Titre de l’actualité *
                        </label>
                        <input
                          type="text"
                          required
                          value={newsForm.title}
                          onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                          placeholder="Ex. : Lancement de la campagne géochimique sur le corridor Mutshatsha"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Rubrique / Sur-titre
                        </label>
                        <input
                          type="text"
                          value={newsForm.kicker}
                          onChange={(e) => setNewsForm({ ...newsForm, kicker: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Territoire concerné
                        </label>
                        <select
                          value={newsForm.territory}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, territory: e.target.value as Territory })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        >
                          {TERRITORY_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Date de publication complète
                        </label>
                        <input
                          type="text"
                          value={newsForm.publishedDate}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, publishedDate: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Badge date court
                          </label>
                          <input
                            type="text"
                            value={newsForm.dateLabel}
                            onChange={(e) =>
                              setNewsForm({ ...newsForm, dateLabel: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Temps de lecture
                          </label>
                          <input
                            type="text"
                            value={newsForm.readTime}
                            onChange={(e) => setNewsForm({ ...newsForm, readTime: e.target.value })}
                            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Illustration thématique (si aucune photo)
                        </label>
                        <select
                          value={newsForm.visualTheme}
                          onChange={(e) =>
                            setNewsForm({
                              ...newsForm,
                              visualTheme: e.target.value as NewsArticle['visualTheme'],
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        >
                          {VISUAL_THEMES.map((v) => (
                            <option key={v.value} value={v.value}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <Images className="w-4 h-4 text-[#007FFF]" />
                            Galerie photos de l’actualité ({newsForm.images.length} photo
                            {newsForm.images.length > 1 ? 's' : ''})
                          </label>
                          <label className="inline-flex items-center gap-1.5 px-4 min-h-[38px] rounded-full bg-[#007FFF]/10 hover:bg-[#007FFF]/20 text-xs font-semibold text-[#004E9E] cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>Importer une ou plusieurs photos</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleNewsImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={newsForm.pendingImageUrl}
                            onChange={(e) =>
                              setNewsForm({ ...newsForm, pendingImageUrl: e.target.value })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddPendingImageUrl();
                              }
                            }}
                            placeholder="Ou coller l’URL d’une photo puis cliquer sur Ajouter..."
                            className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF] focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleAddPendingImageUrl}
                            className="px-4 min-h-[38px] rounded-full border border-slate-200 bg-white hover:border-[#007FFF] text-xs font-semibold text-[#004E9E] cursor-pointer"
                          >
                            + Ajouter URL
                          </button>
                        </div>

                        {newsForm.images.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1">
                            {newsForm.images.map((src, idx) => (
                              <div
                                key={`${idx}-${src.slice(0, 24)}`}
                                className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                              >
                                <img
                                  src={src}
                                  alt={`Photo ${idx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="aspect-[16/10] w-full object-cover"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 px-2 py-1.5 flex items-center justify-between gap-1 text-[10px]">
                                  {idx === 0 ? (
                                    <span className="font-bold text-[#F7D618]">Couverture</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleSetCoverNewsPhoto(idx)}
                                      className="font-semibold text-white hover:text-[#F7D618] cursor-pointer"
                                    >
                                      Mettre en une
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveNewsPhoto(idx)}
                                    aria-label={`Supprimer photo ${idx + 1}`}
                                    className="w-5 h-5 rounded-full bg-white/15 hover:bg-[#CE1021] text-white flex items-center justify-center cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Résumé / Chapô *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={newsForm.excerpt}
                          onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })}
                          placeholder="Résumé concis affiché sur les cartes du portail..."
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Contenu complet (séparez les paragraphes par une ligne vide)
                        </label>
                        <textarea
                          rows={4}
                          value={newsForm.paragraphsText}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, paragraphsText: e.target.value })
                          }
                          placeholder="Premier paragraphe...&#10;&#10;Deuxième paragraphe..."
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>

                      <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-1">
                        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(newsForm.featured)}
                            onChange={(e) =>
                              setNewsForm({ ...newsForm, featured: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#007FFF] rounded"
                          />
                          <span>Placer cet article « À la une » en tête du portail</span>
                        </label>

                        <button
                          type="submit"
                          className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          {editingNewsId ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                          <span>
                            {editingNewsId
                              ? 'Enregistrer les modifications'
                              : 'Publier l’actualité'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* News List */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#004E9E]">
                        Articles publiés ({data.news.length})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {data.news.map((article) => {
                        const photoCount = article.images?.length ?? (article.imageUrl ? 1 : 0);
                        const coverPhoto = article.images?.[0] ?? article.imageUrl;
                        return (
                        <div
                          key={article.id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFD] transition-colors"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            {coverPhoto ? (
                              <div className="relative shrink-0">
                                <img
                                  src={coverPhoto}
                                  alt=""
                                  className="w-16 h-12 rounded-xl object-cover border border-slate-200"
                                />
                                {photoCount > 1 && (
                                  <span className="absolute -right-1.5 -top-1.5 px-1.5 py-0.5 rounded-full bg-[#004E9E] text-white font-mono text-[9px] font-bold tabular-nums">
                                    {photoCount}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="w-16 h-12 rounded-xl bg-[#007FFF]/10 text-[#004E9E] flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                                {article.dateLabel}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                {article.featured && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F7D618] text-slate-950">
                                    À LA UNE
                                  </span>
                                )}
                                <span className="text-[11px] font-semibold text-[#007FFF]">
                                  {article.kicker}
                                </span>
                                {photoCount > 1 && (
                                  <span className="font-mono text-[10px] font-semibold text-slate-500 tabular-nums">
                                    · {photoCount} photos
                                  </span>
                                )}
                              </div>
                              <h4 className="mt-1 text-sm font-bold text-slate-900 line-clamp-1">
                                {article.title}
                              </h4>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {article.publishedDate} · {article.territory}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {!article.featured && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFeaturedNews(article.id);
                                  showToast('Article placé À la une.');
                                }}
                                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:bg-amber-50 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                <Star className="w-3.5 h-3.5 text-[#C89B00]" />
                                <span>À la une</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditNews(article)}
                              className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:border-[#007FFF] text-xs font-semibold text-[#004E9E] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Modifier</span>
                            </button>

                            {confirmDeleteId === article.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteNews(article.id);
                                    setConfirmDeleteId(null);
                                    showToast('Actualité supprimée.');
                                  }}
                                  className="px-3 min-h-[38px] rounded-full bg-[#CE1021] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirmer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold text-slate-600 cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(article.id)}
                                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:bg-red-50 text-xs font-semibold text-[#CE1021] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== TAB 3: MINING SITES & PRODUCTION STATS ==================== */}
              {activeTab === 'mining' && (
                <motion.div
                  key="mining"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <form
                    onSubmit={handleSubmitSite}
                    className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                          {editingSiteId
                            ? 'Modifier le titre minier'
                            : 'Ajouter un site ou titre minier'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          Met à jour le registre public et les compteurs de production par territoire.
                        </p>
                      </div>
                      {editingSiteId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSiteId(null);
                            setSiteForm(emptySiteForm());
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Annuler
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Code du titre *
                        </label>
                        <input
                          type="text"
                          required
                          value={siteForm.permitCode}
                          onChange={(e) => setSiteForm({ ...siteForm, permitCode: e.target.value })}
                          placeholder="Ex. : PE-15890"
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-[#007FFF]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Type de titre
                        </label>
                        <select
                          value={siteForm.permitType}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, permitType: e.target.value as PermitType })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {PERMIT_TYPES.map((pt) => (
                            <option key={pt} value={pt}>
                              {pt}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Territoire
                        </label>
                        <select
                          value={siteForm.territory}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, territory: e.target.value as Territory })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {TERRITORY_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Nom du gisement / périmètre *
                        </label>
                        <input
                          type="text"
                          required
                          value={siteForm.siteName}
                          onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
                          placeholder="Ex. : Périmètre Cupro-Cobaltifère de Luilu"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Opérateur / Titulaire *
                        </label>
                        <input
                          type="text"
                          required
                          value={siteForm.operator}
                          onChange={(e) => setSiteForm({ ...siteForm, operator: e.target.value })}
                          placeholder="Ex. : Société Minière SA"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Substance principale
                        </label>
                        <select
                          value={siteForm.primarySubstance}
                          onChange={(e) =>
                            setSiteForm({
                              ...siteForm,
                              primarySubstance: e.target.value as MineralSubstance,
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {SUBSTANCE_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Production annuelle (tonnes)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={siteForm.annualProductionTonnes}
                          onChange={(e) =>
                            setSiteForm({
                              ...siteForm,
                              annualProductionTonnes: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Teneur moyenne (%)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={siteForm.gradePercent}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, gradePercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Statut réglementaire
                        </label>
                        <select
                          value={siteForm.status}
                          onChange={(e) =>
                            setSiteForm({
                              ...siteForm,
                              status: e.target.value as MiningSiteRecord['status'],
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {SITE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Coordonnées GPS
                        </label>
                        <input
                          type="text"
                          value={siteForm.coordinates}
                          onChange={(e) => setSiteForm({ ...siteForm, coordinates: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Formation géologique
                        </label>
                        <input
                          type="text"
                          value={siteForm.geologicalFormation}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, geologicalFormation: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Note technique & inspection
                        </label>
                        <textarea
                          rows={2}
                          value={siteForm.summary}
                          onChange={(e) => setSiteForm({ ...siteForm, summary: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold cursor-pointer"
                      >
                        {editingSiteId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        <span>{editingSiteId ? 'Mettre à jour le site' : 'Enregistrer le site'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Sites Registry List */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100">
                      <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#004E9E]">
                        Registre des sites miniers ({data.miningSites.length})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {data.miningSites.map((site) => (
                        <div
                          key={site.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFD]"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#004E9E] bg-[#007FFF]/10 px-2.5 py-0.5 rounded-full">
                                {site.permitCode}
                              </span>
                              <span className="text-xs font-semibold text-slate-500">
                                {site.territory} · {site.primarySubstance}
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold text-slate-900 truncate">
                              {site.siteName}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {site.operator} · {site.annualProductionTonnes.toLocaleString('fr-FR')}{' '}
                              t/an ({site.gradePercent.toFixed(2)} %)
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditSite(site)}
                              className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:border-[#007FFF] text-xs font-semibold text-[#004E9E] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Modifier</span>
                            </button>
                            {confirmDeleteId === site.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteMiningSite(site.id);
                                    setConfirmDeleteId(null);
                                    showToast('Site retiré du registre.');
                                  }}
                                  className="px-3 min-h-[38px] rounded-full bg-[#CE1021] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirmer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(site.id)}
                                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:bg-red-50 text-xs font-semibold text-[#CE1021] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Annual Stats Editor */}
                  <div className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-5">
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E] flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#007FFF]" />
                        Statistiques annuelles de production
                      </h3>
                      <p className="text-xs text-slate-500">
                        Ajoutez une année ou modifiez les tonnages (kt) affichés sur l’histogramme comparatif.
                      </p>
                    </div>

                    <form
                      onSubmit={handleSubmitStat}
                      className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end"
                    >
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Année
                        </label>
                        <input
                          type="text"
                          required
                          value={statForm.year}
                          onChange={(e) => setStatForm({ ...statForm, year: e.target.value })}
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Cuivre (kt)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={statForm.cuivreKt}
                          onChange={(e) =>
                            setStatForm({ ...statForm, cuivreKt: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Cobalt (kt)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={statForm.cobaltKt}
                          onChange={(e) =>
                            setStatForm({ ...statForm, cobaltKt: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Manganèse (kt)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={statForm.manganeseKt}
                          onChange={(e) =>
                            setStatForm({ ...statForm, manganeseKt: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Artisanal (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={statForm.artisanalPercent}
                          onChange={(e) =>
                            setStatForm({ ...statForm, artisanalPercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 rounded-full bg-[#007FFF] text-white text-xs font-semibold cursor-pointer"
                      >
                        Enregistrer
                      </button>
                    </form>

                    <div className="divide-y divide-slate-200/70 border-t border-slate-200/70 pt-2">
                      {data.productionStats.map((st) => (
                        <div
                          key={st.year}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
                            <span className="font-bold text-slate-900">{st.year}</span>
                            <span className="text-[#004E9E]">
                              Cu : <strong className="font-bold">{st.cuivreKt}</strong> kt
                            </span>
                            <span className="text-[#C89B00]">
                              Co : <strong className="font-bold">{st.cobaltKt}</strong> kt
                            </span>
                            <span className="text-[#CE1021]">
                              Mn : <strong className="font-bold">{st.manganeseKt}</strong> kt
                            </span>
                            <span className="text-slate-500">Artisanal : {st.artisanalPercent} %</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setStatForm(st)}
                              className="text-xs font-semibold text-[#007FFF] hover:underline cursor-pointer"
                            >
                              Charger
                            </button>
                            {data.productionStats.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  deleteProductionStat(st.year);
                                  showToast(`Statistique ${st.year} supprimée.`);
                                }}
                                className="text-xs font-semibold text-[#CE1021] hover:underline cursor-pointer"
                              >
                                Retirer
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== TAB 4: GEOLOGICAL REPORTS ==================== */}
              {activeTab === 'reports' && (
                <motion.div
                  key="reports"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <form
                    onSubmit={handleSubmitReport}
                    className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                      <div>
                        <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                          {editingReportId
                            ? 'Modifier le rapport géologique'
                            : 'Publier un rapport dans le Kiosque'}
                        </h2>
                        <p className="text-xs text-slate-500">
                          Visible immédiatement dans le Kiosque officiel et téléchargeable.
                        </p>
                      </div>
                      {editingReportId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReportId(null);
                            setReportForm(emptyReportForm());
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Annuler
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Code d’archives *
                        </label>
                        <input
                          type="text"
                          required
                          value={reportForm.accessionCode}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, accessionCode: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Catégorie scientifique
                        </label>
                        <select
                          value={reportForm.category}
                          onChange={(e) =>
                            setReportForm({
                              ...reportForm,
                              category: e.target.value as GeologicalReport['category'],
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {REPORT_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Secteur / Territoire
                        </label>
                        <select
                          value={reportForm.territory}
                          onChange={(e) =>
                            setReportForm({
                              ...reportForm,
                              territory: e.target.value as GeologicalReport['territory'],
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="Province du Lualaba">Province du Lualaba</option>
                          {TERRITORY_OPTIONS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Titre officiel du rapport *
                        </label>
                        <input
                          type="text"
                          required
                          value={reportForm.title}
                          onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Sous-titre technique
                        </label>
                        <input
                          type="text"
                          value={reportForm.subtitle}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, subtitle: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Couleur de couverture (RDC)
                        </label>
                        <select
                          value={reportForm.coverAccent}
                          onChange={(e) =>
                            setReportForm({
                              ...reportForm,
                              coverAccent: e.target.value as GeologicalReport['coverAccent'],
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="blue">Bleu Azur DRC</option>
                          <option value="gold">Jaune Or DRC</option>
                          <option value="red">Rouge Carmin DRC</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Unité émettrice
                        </label>
                        <input
                          type="text"
                          value={reportForm.authorUnit}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, authorUnit: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Date de publication
                        </label>
                        <input
                          type="text"
                          value={reportForm.publishedDate}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, publishedDate: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Pages
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={reportForm.pages}
                            onChange={(e) =>
                              setReportForm({ ...reportForm, pages: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Échelle
                          </label>
                          <input
                            type="text"
                            value={reportForm.scale ?? ''}
                            onChange={(e) =>
                              setReportForm({ ...reportForm, scale: e.target.value })
                            }
                            className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Résumé analytique
                        </label>
                        <textarea
                          rows={2}
                          value={reportForm.abstract}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, abstract: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Conclusions principales (une par ligne)
                        </label>
                        <textarea
                          rows={3}
                          value={reportForm.findingsText}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, findingsText: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Formations géologiques (séparées par virgules)
                        </label>
                        <textarea
                          rows={3}
                          value={reportForm.formationsText}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, formationsText: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold cursor-pointer"
                      >
                        {editingReportId ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span>
                          {editingReportId ? 'Mettre à jour le rapport' : 'Publier le rapport'}
                        </span>
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100">
                      <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#004E9E]">
                        Rapports au Kiosque ({data.reports.length})
                      </h3>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {data.reports.map((rep) => (
                        <div
                          key={rep.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFD]"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#004E9E]">
                                {rep.accessionCode}
                              </span>
                              <span className="text-xs text-slate-500">
                                {rep.category} · {rep.territory} · {rep.pages} p.
                              </span>
                            </div>
                            <p className="mt-1 text-sm font-bold text-slate-900 truncate">
                              {rep.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditReport(rep)}
                              className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:border-[#007FFF] text-xs font-semibold text-[#004E9E] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Modifier</span>
                            </button>
                            {confirmDeleteId === rep.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteReport(rep.id);
                                    setConfirmDeleteId(null);
                                    showToast('Rapport supprimé.');
                                  }}
                                  className="px-3 min-h-[38px] rounded-full bg-[#CE1021] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirmer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rep.id)}
                                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:bg-red-50 text-xs font-semibold text-[#CE1021] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== TAB 5: AGENDA & TERRITORIES ==================== */}
              {activeTab === 'agenda' && (
                <motion.div
                  key="agenda"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <form
                    onSubmit={handleSubmitEvent}
                    className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
                      <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                        {editingEventId
                          ? 'Modifier l’événement'
                          : 'Ajouter un événement à l’Agenda'}
                      </h2>
                      {editingEventId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEventId(null);
                            setEventForm(emptyEventForm());
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Annuler
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Date officielle
                        </label>
                        <input
                          type="date"
                          value={isoCompactToInputDate(eventForm.isoDate)}
                          onChange={(e) => handleEventDateChange(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Jour
                          </label>
                          <input
                            type="text"
                            value={eventForm.day}
                            onChange={(e) => setEventForm({ ...eventForm, day: e.target.value })}
                            className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Mois
                          </label>
                          <input
                            type="text"
                            value={eventForm.month}
                            onChange={(e) => setEventForm({ ...eventForm, month: e.target.value })}
                            className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Catégorie / Avis
                        </label>
                        <select
                          value={eventForm.type}
                          onChange={(e) =>
                            setEventForm({
                              ...eventForm,
                              type: e.target.value as AgendaEvent['type'],
                            })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {EVENT_TYPES.map((et) => (
                            <option key={et} value={et}>
                              {et}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Horaire / Échéance
                        </label>
                        <input
                          type="text"
                          value={eventForm.time}
                          onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Titre de l’événement ou avis *
                        </label>
                        <input
                          type="text"
                          required
                          value={eventForm.title}
                          onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                          placeholder="Ex. Avis de conformité trimestrielle des exploitants"
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Lieu / Instance
                        </label>
                        <input
                          type="text"
                          value={eventForm.location}
                          onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Référence officielle
                        </label>
                        <input
                          type="text"
                          value={eventForm.referenceCode ?? ''}
                          onChange={(e) =>
                            setEventForm({ ...eventForm, referenceCode: e.target.value })
                          }
                          placeholder="Ex. AVIS-DPMG-2026-15"
                          className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-4">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Description & modalités
                        </label>
                        <textarea
                          rows={2}
                          value={eventForm.description}
                          onChange={(e) =>
                            setEventForm({ ...eventForm, description: e.target.value })
                          }
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={eventForm.rsvpEnabled ?? true}
                          onChange={(e) =>
                            setEventForm({ ...eventForm, rsvpEnabled: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#007FFF] rounded"
                        />
                        <span>Autoriser l’inscription / confirmation de participation en ligne</span>
                      </label>

                      <button
                        type="submit"
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#007FFF] text-white text-sm font-semibold cursor-pointer"
                      >
                        {editingEventId ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span>{editingEventId ? 'Mettre à jour' : 'Ajouter à l’agenda'}</span>
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                    {[...data.agendaEvents]
                      .sort((a, b) => a.isoDate.localeCompare(b.isoDate))
                      .map((evt) => (
                        <div
                          key={evt.id}
                          className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFD]"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-[#CE1021]/10 text-[#CE1021] flex flex-col items-center justify-center shrink-0">
                              <span className="font-mono text-sm font-bold leading-none tabular-nums">
                                {evt.day}
                              </span>
                              <span className="text-[9px] font-bold uppercase">{evt.month}</span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[11px] font-semibold text-[#007FFF]">{evt.type}</p>
                                {evt.referenceCode && (
                                  <span className="text-[10px] font-mono font-semibold text-slate-500">
                                    {evt.referenceCode}
                                  </span>
                                )}
                                <span className="text-[10px] font-semibold text-slate-500">
                                  · {evt.rsvpEnabled !== false ? 'Inscription en ligne active' : 'Consultation seule'}
                                </span>
                              </div>
                              <p className="text-sm font-bold text-slate-900 truncate">{evt.title}</p>
                              <p className="text-xs text-slate-500">
                                {evt.location} · {evt.time}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditEvent(evt)}
                              className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold text-[#004E9E] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Modifier</span>
                            </button>
                            {confirmDeleteId === evt.id ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteAgendaEvent(evt.id);
                                    setConfirmDeleteId(null);
                                    showToast('Événement supprimé de l’agenda.');
                                  }}
                                  className="px-3 min-h-[38px] rounded-full bg-[#CE1021] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirmer
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                  Annuler
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(evt.id)}
                                className="inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full border border-slate-200 hover:bg-red-50 text-xs font-semibold text-[#CE1021] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Supprimer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Territories Inline Editor */}
                  <div className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-4">
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E] flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#007FFF]" />
                        Territoires de la Province du Lualaba
                      </h3>
                      <p className="text-xs text-slate-500">
                        Les modifications mettent à jour la carte interactive du pied de page en direct.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.territories.map((t) => (
                        <div
                          key={t.name}
                          className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[#004E9E]">
                              {t.name}
                            </span>
                            <span className="text-[11px] text-slate-500">{t.capital}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Titres actifs
                              </label>
                              <input
                                type="number"
                                min={0}
                                value={t.activePermits}
                                onChange={(e) =>
                                  updateTerritory(t.name, {
                                    activePermits: Number(e.target.value) || 0,
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-sm font-mono border border-slate-200 rounded-xl"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                Minéraux dominants
                              </label>
                              <input
                                type="text"
                                value={t.dominantMinerals}
                                onChange={(e) =>
                                  updateTerritory(t.name, { dominantMinerals: e.target.value })
                                }
                                className="w-full px-2.5 py-1.5 text-sm border border-slate-200 rounded-xl"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Note géologique
                            </label>
                            <input
                              type="text"
                              value={t.geologicalNote}
                              onChange={(e) =>
                                updateTerritory(t.name, { geologicalNote: e.target.value })
                              }
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ==================== TAB 6: GLOBAL SITE SETTINGS ==================== */}
              {activeTab === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <form
                    onSubmit={handleSaveSettings}
                    className="bg-[#F8FAFD] border border-slate-200/80 rounded-2xl p-5 sm:p-6 space-y-6"
                  >
                    <div className="pb-4 border-b border-slate-200/70">
                      <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                        Textes d’accueil, photo principale et coordonnées
                      </h2>
                      <p className="text-xs text-slate-500">
                        Personnalisez l’en-tête du portail, l’encadré À la une et le pied de page institutionnel.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Nom de l’institution (Navigation)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.brandTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, brandTitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Sur-titre (Bannière d’accueil)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.heroEyebrow}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, heroEyebrow: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Grand titre d’accueil (H1)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.heroTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Sous-titre d’accueil
                        </label>
                        <textarea
                          rows={2}
                          value={settingsDraft.heroSubtitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      {/* Hero Photo */}
                      <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <img
                          src={settingsDraft.heroImageUrl}
                          alt="Aperçu bannière"
                          className="w-full sm:w-40 h-24 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-2 w-full">
                          <label className="block text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-[#007FFF]" />
                            Photo de couverture de la page d’accueil
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={settingsDraft.heroImageUrl}
                              onChange={(e) =>
                                setSettingsDraft({ ...settingsDraft, heroImageUrl: e.target.value })
                              }
                              className="flex-1 min-w-[200px] px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl"
                            />
                            <label className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-[#007FFF]/10 hover:bg-[#007FFF]/20 text-xs font-semibold text-[#004E9E] cursor-pointer">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Changer photo</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleHeroImageUpload}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setSettingsDraft({
                                  ...settingsDraft,
                                  heroImageUrl: DEFAULT_SITE_SETTINGS.heroImageUrl,
                                })
                              }
                              className="px-3.5 min-h-[38px] rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              Photo originale
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200/70 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Bandeau « À la une » (Encadré)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.spotlightBadge}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, spotlightBadge: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Rapport lié au bouton Découvrir
                        </label>
                        <select
                          value={settingsDraft.spotlightReportId}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              spotlightReportId: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        >
                          {data.reports.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.accessionCode} — {r.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Titre de l’encadré « À la une »
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.spotlightTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, spotlightTitle: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Texte de l’encadré « À la une »
                        </label>
                        <textarea
                          rows={2}
                          value={settingsDraft.spotlightDescription}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              spotlightDescription: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200/70 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Adresse officielle (Pied de page)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.officeAddress}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officeAddress: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Horaires d’ouverture
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.officeHours}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officeHours: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Téléphone
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.officePhone}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officePhone: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Courriel officiel
                        </label>
                        <input
                          type="email"
                          value={settingsDraft.officeEmail}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, officeEmail: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Mention légale (Copyright)
                        </label>
                        <input
                          type="text"
                          value={settingsDraft.copyrightText}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, copyrightText: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#007FFF] hover:bg-[#0062CC] text-white text-sm font-semibold cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Enregistrer les paramètres</span>
                      </button>
                    </div>
                  </form>

                  <BiometricSettingsPanel onNotify={showToast} />
                </motion.div>
              )}

              {/* ==================== TAB 7: GUICHET REQUESTS ==================== */}
              {activeTab === 'guichet' && (
                <motion.div
                  key="guichet"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-100">
                    <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#004E9E]">
                      Requêtes déposées au Guichet Numérique ({data.guichetRequests.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Demandes soumises par les opérateurs et bureaux d’études depuis le portail public.
                    </p>
                  </div>

                  {data.guichetRequests.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      Aucune requête enregistrée pour le moment.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {data.guichetRequests.map((req) => (
                        <div key={req.id} className="p-5 space-y-3 hover:bg-[#F8FAFD]">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-[#004E9E] bg-[#007FFF]/10 px-2.5 py-0.5 rounded-full">
                                  {req.reference}
                                </span>
                                <span className="text-xs font-semibold text-slate-500">
                                  {req.createdAt}
                                </span>
                              </div>
                              <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                                {req.organization} — {req.procedure}
                              </h3>
                              <p className="text-xs text-slate-600">
                                Contact : {req.email}
                                {req.permitRef ? ` · Réf. Titre : ${req.permitRef}` : ''}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {(['Nouvelle', 'En traitement', 'Traitée'] as GuichetRequest['status'][]).map(
                                (st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => {
                                      updateGuichetRequestStatus(req.id, st);
                                      showToast(`Statut mis à jour : ${st}`);
                                    }}
                                    className={`px-3 min-h-[34px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                                      req.status === st
                                        ? 'bg-[#007FFF] border-[#007FFF] text-white'
                                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    }`}
                                  >
                                    {st}
                                  </button>
                                )
                              )}
                            </div>
                          </div>

                          {req.message && (
                            <p className="text-xs text-slate-700 bg-[#F4F7FC] border border-slate-200/70 rounded-xl p-3 leading-relaxed">
                              {req.message}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};
