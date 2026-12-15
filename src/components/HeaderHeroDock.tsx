import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import {
  Search,
  BarChart3,
  BookOpen,
  MapPin,
  Newspaper,
  Building2,
  Menu,
  X,
  ArrowRight,
  Compass,
} from 'lucide-react';
import {
  MiningSiteRecord,
  GeologicalReport,
  NewsArticle,
} from '../data/lualabaData';
import { useSiteContent } from '../context/SiteContentContext';

interface HeaderHeroDockProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenGuichet: () => void;
  onOpenAdmin: () => void;
  onSelectSite: (site: MiningSiteRecord) => void;
  onSelectReport: (report: GeologicalReport) => void;
  onSelectNews: (article: NewsArticle) => void;
  onQuickCadastreFilter: () => void;
  compactHeaderOnly?: boolean;
  activePage?: 'home' | 'mining-data' | 'kiosque';
  onGoHome?: () => void;
}

export const HeaderHeroDock: React.FC<HeaderHeroDockProps> = ({
  onNavigateSection,
  onOpenGuichet,
  onOpenAdmin,
  onSelectSite,
  onSelectReport,
  onSelectNews,
  onQuickCadastreFilter,
  compactHeaderOnly = false,
  activePage = 'home',
  onGoHome,
}) => {
  const { data } = useSiteContent();
  const { settings, miningSites, reports, news } = data;
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDockId, setActiveDockId] = useState<string>('donnees');

  const { scrollY } = useScroll();
  const heroImageY = useTransform(scrollY, [0, 600], [0, 65]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return null;

    const sites = miningSites.filter(
      (s) =>
        s.siteName.toLowerCase().includes(q) ||
        s.permitCode.toLowerCase().includes(q) ||
        s.operator.toLowerCase().includes(q) ||
        s.primarySubstance.toLowerCase().includes(q) ||
        s.territory.toLowerCase().includes(q)
    ).slice(0, 3);

    const matchedReports = reports.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.accessionCode.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.formationsCovered.some((f) => f.toLowerCase().includes(q))
    ).slice(0, 3);

    const articles = news.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.excerpt.toLowerCase().includes(q) ||
        n.territory.toLowerCase().includes(q)
    ).slice(0, 2);

    return {
      sites,
      reports: matchedReports,
      articles,
      total: sites.length + matchedReports.length + articles.length,
    };
  }, [searchQuery, miningSites, reports, news]);

  const dockItems = [
    {
      id: 'donnees',
      label: 'Données Minières',
      icon: BarChart3,
      // DRC Flag Sky Blue
      circleClass: 'bg-[#007FFF] text-white ring-[#007FFF]/25',
      hoverRing: 'group-hover:ring-[#F7D618]',
      action: () => onNavigateSection('donnees-minieres'),
    },
    {
      id: 'rapports',
      label: 'Rapports Géologiques',
      icon: BookOpen,
      // DRC Flag Crimson Red
      circleClass: 'bg-[#CE1021] text-white ring-[#CE1021]/25',
      hoverRing: 'group-hover:ring-[#007FFF]',
      action: () => onNavigateSection('kiosque-rapports'),
    },
    {
      id: 'cadastre',
      label: 'Cadastre & Titres',
      icon: Compass,
      // DRC Flag Gold with high-contrast dark slate icon
      circleClass: 'bg-[#F7D618] text-slate-950 ring-[#F7D618]/40',
      hoverRing: 'group-hover:ring-[#CE1021]',
      action: () => {
        onQuickCadastreFilter();
        onNavigateSection('donnees-minieres');
      },
    },
    {
      id: 'actualites',
      label: 'Actualités & Avis',
      icon: Newspaper,
      // Deep Institutional DRC Blue
      circleClass: 'bg-[#004E9E] text-white ring-[#004E9E]/25',
      hoverRing: 'group-hover:ring-[#F7D618]',
      action: () => onNavigateSection('actualites'),
    },
    {
      id: 'guichet',
      label: 'Guichet & Démarches',
      icon: Building2,
      // Slate core framed by DRC tricolore ring
      circleClass: 'bg-slate-900 text-white ring-[#007FFF]/30',
      hoverRing: 'group-hover:ring-[#CE1021]',
      isTricolor: true,
      action: onOpenGuichet,
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchResults) return;
    if (searchResults.sites.length > 0) {
      onSelectSite(searchResults.sites[0]);
      setIsSearchFocused(false);
    } else if (searchResults.reports.length > 0) {
      onSelectReport(searchResults.reports[0]);
      setIsSearchFocused(false);
    } else if (searchResults.articles.length > 0) {
      onSelectNews(searchResults.articles[0]);
      setIsSearchFocused(false);
    }
  };

  return (
    <div className="relative bg-white">
      {/* Subtle DRC Flag Ribbon at top edge */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <span className="h-full flex-1 bg-[#007FFF]" />
        <span className="h-full w-24 bg-[#F7D618]" />
        <span className="h-full flex-1 bg-[#CE1021]" />
      </div>

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              if (onGoHome) {
                onGoHome();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007FFF]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white" aria-hidden="true">
              <MapPin className="h-3.5 w-3.5 text-[#F7D618]" />
            </span>
            <span>{settings.brandTitle}</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links with animated underline on hover */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Navigation principale">
            {[
              { label: 'Actualités', id: 'actualites' },
              { label: 'Données Minières', id: 'donnees-minieres' },
              { label: 'Rapports', id: 'kiosque-rapports' },
              { label: 'Agenda', id: 'agenda-officiel' },
            ].map((navItem) => {
              const isCurrentPage =
                (navItem.id === 'donnees-minieres' && activePage === 'mining-data') ||
                (navItem.id === 'kiosque-rapports' && activePage === 'kiosque');
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => onNavigateSection(navItem.id)}
                  className={`group relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrentPage
                      ? 'font-semibold text-[#007FFF]'
                      : 'hover:text-[#004E9E]'
                  }`}
                >
                  <span>{navItem.label}</span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-full bg-[#007FFF] transition-transform duration-200 ease-out ${
                      isCurrentPage ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="group relative py-1 font-semibold text-[#004E9E] transition-colors hover:text-[#CE1021] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Administration</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 rounded-full bg-[#CE1021] transition-transform duration-200 ease-out group-hover:scale-x-100"
              />
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA button + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onClick={onOpenGuichet}
              className="group hidden sm:inline-flex items-center gap-2 rounded-full bg-[#CE1021] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#9F0C19] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CE1021]"
            >
              <span>Guichet &amp; Démarches</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
            >
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Actualités', id: 'actualites' },
                  { label: 'Données Minières', id: 'donnees-minieres' },
                  { label: 'Rapports Géologiques', id: 'kiosque-rapports' },
                  { label: 'Agenda & Avis', id: 'agenda-officiel' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateSection(item.id);
                    }}
                    className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[#004E9E] hover:bg-slate-50"
                >
                  Espace Administration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenGuichet();
                  }}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#CE1021] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <span>Guichet &amp; Démarches</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section with Centered Typography, Integrated Pill Search & Floating Quick-Access Bar */}
      {!compactHeaderOnly && (
        <section id="top" className="relative bg-white pb-8 sm:pb-12">
        <div className="relative overflow-hidden bg-slate-950">
          <div className="relative flex min-h-[480px] flex-col items-center justify-center sm:min-h-[560px] lg:min-h-[610px]">
            {/* Background Hero Photograph with subtle scroll parallax */}
            <motion.img
              style={{ y: heroImageY }}
              src={settings.heroImageUrl || '/assets/aistudio/IMG_0063_a6b00b05.jpeg'}
              alt={settings.heroTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-[112%] w-full object-cover object-center will-change-transform"
            />

            {/* Measured contrast scrim to protect centered white typography */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/50 to-slate-950/75"
              aria-hidden="true"
            />

            {/* Centered Hero Foreground Content (Reference Layout) */}
            <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pt-12 pb-24 text-center sm:px-6 sm:pt-16 sm:pb-28 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mx-auto max-w-3xl"
              >
                <p className="text-[11px] font-semibold tracking-wider text-[#F7D618] sm:text-sm">
                  {settings.heroEyebrow}
                </p>

                <h1 className="mx-auto mt-3 font-display text-[30px] font-bold leading-[1.12] tracking-tight text-white text-balance sm:text-5xl lg:text-[54px]">
                  {settings.heroTitle}
                </h1>

                <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-100 sm:text-base">
                  {settings.heroSubtitle}
                </p>

                {/* Centered White Search Pill with Embedded Primary Pill CTA */}
                <div className="relative mx-auto mt-7 max-w-2xl sm:mt-8">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex items-center gap-2 overflow-hidden rounded-full bg-white p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.32)] ring-1 ring-black/10 transition-shadow focus-within:ring-2 focus-within:ring-[#007FFF]"
                  >
                    <Search className="ml-3 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <input
                      type="search"
                      value={searchQuery}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher : Kamoto, Cobalt, R-2, PE-13054…"
                      aria-label="Rechercher une donnée minière, un rapport géologique ou une actualité"
                      className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                    />
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#004E9E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#007FFF] whitespace-nowrap cursor-pointer sm:px-6 sm:text-sm"
                    >
                      <span>Rechercher</span>
                    </motion.button>
                  </form>

                  {/* Live Search Dropdown */}
                  <AnimatePresence>
                    {isSearchFocused && searchResults && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xl"
                      >
                        {searchResults.total === 0 ? (
                          <div className="px-4 py-5 text-center text-sm text-slate-500">
                            Aucun résultat pour « {searchQuery} ». Essayez « Cuivre », « Kolwezi » ou « Stratigraphie ».
                          </div>
                        ) : (
                          <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                            {searchResults.sites.map((site) => (
                              <button
                                key={site.id}
                                type="button"
                                onMouseDown={() => {
                                  onSelectSite(site);
                                  setSearchQuery('');
                                }}
                                className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">{site.siteName}</p>
                                  <p className="truncate text-xs text-slate-500">
                                    Donnée minière · {site.permitCode} · {site.territory}
                                  </p>
                                </div>
                                <ArrowRight className="h-4 w-4 shrink-0 text-[#007FFF]" />
                              </button>
                            ))}
                            {searchResults.reports.map((report) => (
                              <button
                                key={report.id}
                                type="button"
                                onMouseDown={() => {
                                  onSelectReport(report);
                                  setSearchQuery('');
                                }}
                                className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">{report.title}</p>
                                  <p className="truncate text-xs text-slate-500">
                                    Rapport officiel · {report.accessionCode}
                                  </p>
                                </div>
                                <ArrowRight className="h-4 w-4 shrink-0 text-[#CE1021]" />
                              </button>
                            ))}
                            {searchResults.articles.map((article) => (
                              <button
                                key={article.id}
                                type="button"
                                onMouseDown={() => {
                                  onSelectNews(article);
                                  setSearchQuery('');
                                }}
                                className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">{article.title}</p>
                                  <p className="truncate text-xs text-slate-500">
                                    Actualité · {article.publishedDate}
                                  </p>
                                </div>
                                <ArrowRight className="h-4 w-4 shrink-0 text-[#C89B00]" />
                              </button>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Floating Rounded Quick-Access Bar Overlapping Hero Bottom (Reference Layout + DRC Flag Accents) */}
        <div className="relative z-20 mx-auto -mt-12 max-w-6xl px-4 sm:-mt-14 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[26px] border border-slate-200/90 bg-[#FAF9F5] p-3.5 shadow-[0_22px_50px_-15px_rgba(15,23,42,0.16)] sm:rounded-[32px] sm:px-5 sm:py-4"
          >
            <div className="grid grid-cols-2 gap-2.5 lg:flex lg:items-center lg:justify-between lg:gap-3">
              {dockItems.slice(0, 4).map((item) => {
                const Icon = item.icon;
                const isActive = activeDockId === item.id;
                const subtextMap: Record<string, string> = {
                  donnees: 'Registre & bilans',
                  rapports: 'Archives géologiques',
                  cadastre: 'Titres PE & PR',
                  actualites: 'Dépêches & avis',
                };
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setActiveDockId(item.id);
                      item.action();
                    }}
                    className={`group flex min-h-[56px] items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors cursor-pointer lg:flex-1 ${
                      isActive
                        ? 'bg-white shadow-xs ring-1 ring-slate-200/80'
                        : 'hover:bg-white/80'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11 ${item.circleClass}`}
                    >
                      <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-xs font-bold leading-tight sm:text-[13px] ${
                          isActive ? 'text-[#004E9E]' : 'text-slate-900'
                        }`}
                      >
                        {item.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                        {subtextMap[item.id] ?? 'Consulter'}
                      </p>
                    </div>
                  </motion.button>
                );
              })}

              {/* 5th Item: Primary Rounded Pill CTA on the Right (Reference Layout) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setActiveDockId('guichet');
                  onOpenGuichet();
                }}
                className="col-span-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#004E9E] px-6 py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#CE1021] whitespace-nowrap shrink-0 cursor-pointer sm:text-sm lg:ml-1"
              >
                <Building2 className="h-4 w-4 text-[#F7D618]" aria-hidden="true" />
                <span>Guichet &amp; Démarches</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
        </section>
      )}
    </div>
  );
};
