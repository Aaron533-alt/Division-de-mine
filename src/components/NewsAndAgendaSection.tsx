import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Images,
  Bell,
  BellRing,
  LayoutList,
  GalleryHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  NewsArticle,
  AgendaEvent,
  GeologicalReport,
} from '../data/lualabaData';
import { NewsCardIllustration } from './GeologicalVisuals';
import { useSiteContent } from '../context/SiteContentContext';
import { TiltCard } from './TiltCard';

interface NewsAndAgendaSectionProps {
  onSelectNews: (article: NewsArticle) => void;
  onSelectEvent: (event: AgendaEvent) => void;
  onSelectReport: (report: GeologicalReport) => void;
  onShowAllNews: () => void;
  onShowAllAgenda: () => void;
}

interface NewsCarouselCardProps {
  article: NewsArticle;
  photos: string[];
  index: number;
  onSelect: (article: NewsArticle) => void;
}

const NewsCarouselCard: React.FC<NewsCarouselCardProps> = ({
  article,
  photos,
  index,
  onSelect,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const safeIdx = photos.length > 0 ? slideIdx % photos.length : 0;
  const activeSrc = photos[safeIdx];
  const hasMultiple = photos.length > 1;
  const isImageBroken = !activeSrc || failedSrcs[activeSrc];

  const handleNextPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasMultiple) return;
    setSlideIdx((prev) => (prev + 1) % photos.length);
  };

  const handlePrevPhoto = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!hasMultiple) return;
    setSlideIdx((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasMultiple) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 36) {
      if (delta < 0) {
        setSlideIdx((prev) => (prev + 1) % photos.length);
      } else {
        setSlideIdx((prev) => (prev - 1 + photos.length) % photos.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <TiltCard
      asArticle
      maxTilt={10}
      scaleOnHover={1.025}
      glareOpacity={0.18}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: index * 0.06, duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect(article)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="group relative h-[435px] w-[285px] shrink-0 snap-start cursor-pointer select-none overflow-hidden rounded-[28px] bg-slate-900 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.28)] transition-shadow hover:shadow-[0_24px_48px_-14px_rgba(0,78,158,0.35)] sm:h-[460px] sm:w-[330px]"
    >
      {/* Full-bleed Photo Carousel Layer */}
      <div className="absolute inset-0 overflow-hidden bg-slate-900">
        <AnimatePresence mode="wait">
          {!isImageBroken ? (
            <motion.img
              key={activeSrc}
              src={activeSrc}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
              }
              initial={{ opacity: 0.45, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <motion.div
              key={`fallback-${article.id}`}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="h-full w-full"
            >
              <NewsCardIllustration theme={article.visualTheme} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle Hover Slide Arrows inside the Photo */}
      {hasMultiple && (
        <div className="pointer-events-none absolute inset-x-3 top-1/3 z-20 flex -translate-y-1/2 items-center justify-between opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            type="button"
            onClick={handlePrevPhoto}
            aria-label="Photo précédente"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur-md transition-colors hover:bg-slate-950/85 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextPhoto}
            aria-label="Photo suivante"
            className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/55 text-white backdrop-blur-md transition-colors hover:bg-slate-950/85 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Measured Bottom Scrim + Frosted Blur Zone */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] backdrop-blur-[3px] [mask-image:linear-gradient(to_top,black_55%,transparent)]"
        aria-hidden="true"
      />

      {/* Foreground Card Content */}
      <div className="relative z-10 flex h-full flex-col justify-end p-5 text-white">
        {/* Centered Carousel Indicator Dots (Reference Style) */}
        {hasMultiple && (
          <div
            className="mb-3.5 flex items-center justify-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {photos.slice(0, 6).map((_, dotIdx) => {
              const isActive = dotIdx === safeIdx;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx(dotIdx);
                  }}
                  aria-label={`Afficher la photo ${dotIdx + 1} sur ${photos.length}`}
                  className="flex h-5 items-center justify-center px-0.5 cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-200 ${
                      isActive
                        ? 'h-2 w-2.5 bg-white shadow-xs'
                        : 'h-1.5 w-1.5 bg-white/45 hover:bg-white/80'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Headline */}
        <h4 className="font-display text-lg font-bold leading-snug tracking-tight text-white line-clamp-2 sm:text-[20px] lg:text-center">
          {article.title}
        </h4>

        {/* Location / Category Line */}
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-white/85 lg:justify-center">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F7D618]" aria-hidden="true" />
          <span className="truncate">
            {article.territory} <span aria-hidden="true">·</span> {article.kicker}
          </span>
        </p>

        {/* 3-Column Metadata Strip with Hairline Vertical Dividers */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-[11px] font-medium text-white/85">
          <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
            <span>{article.dateLabel}</span>
          </span>
          <span className="h-3.5 w-px shrink-0 bg-white/25" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 truncate">
            <Clock className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
            <span>{article.readTime.replace(' de lecture', '')}</span>
          </span>
          <span className="h-3.5 w-px shrink-0 bg-white/25" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5 truncate tabular-nums">
            <Images className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
            <span>
              {photos.length} photo{photos.length > 1 ? 's' : ''}
            </span>
          </span>
        </div>

        {/* Bottom Dual Action Bar (Frosted Counter/Badge + White Primary Pill CTA) */}
        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (hasMultiple) {
                handleNextPhoto();
              } else {
                onSelect(article);
              }
            }}
            title={hasMultiple ? 'Photo suivante' : article.territory}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-white/18 px-4 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/28 tabular-nums whitespace-nowrap cursor-pointer"
          >
            {hasMultiple ? (
              <>
                <Images className="h-3.5 w-3.5 text-[#F7D618]" aria-hidden="true" />
                <span>
                  {safeIdx + 1}/{photos.length}
                </span>
              </>
            ) : (
              <span>{article.territory}</span>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(article);
            }}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-5 text-xs font-bold text-slate-950 shadow-sm transition-colors hover:bg-[#F7D618] whitespace-nowrap cursor-pointer sm:text-sm"
          >
            <span>Découvrir</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </TiltCard>
  );
};

export const NewsAndAgendaSection: React.FC<NewsAndAgendaSectionProps> = ({
  onSelectNews,
  onSelectEvent,
  onSelectReport,
  onShowAllNews,
  onShowAllAgenda,
}) => {
  const { data, toggleSavedAgenda } = useSiteContent();
  const { news, agendaEvents, reports, settings, savedAgendaIds } = data;
  const leadArticle = news.find((n) => n.featured) ?? news[0];
  const secondaryArticles = news.filter((n) => n.id !== leadArticle?.id);
  const spotlightReport =
    reports.find((r) => r.id === settings.spotlightReportId) ?? reports[0];
  const newsScrollRef = useRef<HTMLDivElement>(null);
  const agendaScrollRef = useRef<HTMLDivElement>(null);
  const [activeNewsIndex, setActiveNewsIndex] = useState(0);
  const [activeAgendaIndex, setActiveAgendaIndex] = useState(0);
  const [leadPhotoIdx, setLeadPhotoIdx] = useState(0);
  const [agendaFilter, setAgendaFilter] = useState<'Tous' | AgendaEvent['type'] | 'Suivis'>('Tous');
  const [mobileAgendaView, setMobileAgendaView] = useState<'list' | 'carousel'>('list');
  const [showAllMobileAgenda, setShowAllMobileAgenda] = useState(false);

  const sortedAgenda = React.useMemo(
    () => [...agendaEvents].sort((a, b) => a.isoDate.localeCompare(b.isoDate)),
    [agendaEvents]
  );

  const filteredAgenda = React.useMemo(() => {
    if (agendaFilter === 'Tous') return sortedAgenda;
    if (agendaFilter === 'Suivis') {
      return sortedAgenda.filter((evt) => savedAgendaIds.includes(evt.id));
    }
    return sortedAgenda.filter((evt) => evt.type === agendaFilter);
  }, [sortedAgenda, agendaFilter, savedAgendaIds]);

  const getArticlePhotos = (article: NewsArticle): string[] => {
    const list: string[] = [];
    if (Array.isArray(article.images)) {
      article.images.forEach((src) => {
        if (src && !list.includes(src)) list.push(src);
      });
    }
    if (article.imageUrl && !list.includes(article.imageUrl)) {
      list.unshift(article.imageUrl);
    }
    return list;
  };

  const scrollCarousel = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next',
    currentIndex: number,
    maxIndex: number,
    setIndex: React.Dispatch<React.SetStateAction<number>>
  ) => {
    const nextIdx =
      direction === 'next'
        ? Math.min(currentIndex + 1, maxIndex)
        : Math.max(currentIndex - 1, 0);
    setIndex(nextIdx);
    if (ref.current) {
      const cardWidth = ref === newsScrollRef ? 345 : 270;
      ref.current.scrollBy({
        left: direction === 'next' ? cardWidth : -cardWidth,
        behavior: 'smooth',
      });
    }
  };

  return (
    <>
      {/* SECTION 1: ACTUALITÉS — EN CE MOMENT */}
      <section id="actualites" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-4 lg:flex-col lg:items-center lg:text-center"
        >
          <div>
            <div className="flex items-center gap-2.5 lg:justify-center">
              <span
                className="inline-block h-3 w-3 rounded-full border-2 border-[#CE1021]"
                aria-hidden="true"
              />
              <h2 className="font-display tracking-tight text-3xl font-semibold text-slate-900 sm:text-4xl">
                Actualités
              </h2>
            </div>
            <p className="mt-1 pl-5.5 text-lg font-medium text-slate-500 lg:pl-0">En ce moment</p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.16 }}
            onClick={onShowAllNews}
            className="group inline-flex items-center gap-2 rounded-full border border-[#007FFF] px-5 py-2 text-xs font-semibold text-[#004E9E] transition-colors hover:bg-[#007FFF] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Voir toute l&apos;actualité</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </motion.button>
        </motion.div>

        {/* Featured Lead News Card — Large Centered Photo + Centered Text Card on PC */}
        {leadArticle && (() => {
          const leadPhotos = getArticlePhotos(leadArticle);
          const safeIdx = leadPhotoIdx < leadPhotos.length ? leadPhotoIdx : 0;
          const activeLeadSrc = leadPhotos[safeIdx];
          return (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative mt-8 flex flex-col items-center gap-6 lg:gap-0"
          >
            <div className="group relative w-full overflow-hidden rounded-3xl bg-slate-900 shadow-lg lg:mx-auto lg:max-w-5xl">
              <div className="aspect-[16/10] w-full overflow-hidden lg:aspect-[16/9]">
                {activeLeadSrc ? (
                  <img
                    src={activeLeadSrc}
                    alt={leadArticle.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                ) : leadArticle.id === 'news-01' ? (
                  <img
                    src={settings.heroImageUrl || '/assets/aistudio/IMG_0063_a6b00b05.jpeg'}
                    alt={leadArticle.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105">
                    <NewsCardIllustration theme={leadArticle.visualTheme} />
                  </div>
                )}
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent"
                  aria-hidden="true"
                />
              </div>
              <div className="absolute left-5 top-5 rounded-md bg-slate-950/80 px-3 py-1 text-xs font-medium text-[#F7D618] backdrop-blur-sm lg:left-1/2 lg:-translate-x-1/2">
                À la une · {leadArticle.territory}
              </div>

              {leadPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLeadPhotoIdx((prev) => (prev - 1 + leadPhotos.length) % leadPhotos.length)
                    }
                    aria-label="Photo précédente à la une"
                    className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/60 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 hover:bg-slate-950/85 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeadPhotoIdx((prev) => (prev + 1) % leadPhotos.length)}
                    aria-label="Photo suivante à la une"
                    className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/60 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 hover:bg-slate-950/85 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-slate-950/55 px-3.5 py-1.5 backdrop-blur-md lg:bottom-20">
                    {leadPhotos.slice(0, 6).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setLeadPhotoIdx(idx)}
                        aria-label={`Photo ${idx + 1} sur ${leadPhotos.length}`}
                        className="flex h-4 items-center justify-center px-0.5 cursor-pointer"
                      >
                        <span
                          className={`block rounded-full transition-all duration-200 ${
                            safeIdx === idx
                              ? 'h-2 w-3 bg-white'
                              : 'h-1.5 w-1.5 bg-white/45 hover:bg-white/80'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-md transition-shadow hover:shadow-xl sm:p-8 lg:mx-auto lg:-mt-14 lg:max-w-3xl lg:p-9 lg:text-center"
            >
              <p className="text-xs font-medium text-slate-500">
                {leadArticle.kicker} <span aria-hidden="true">·</span> {leadArticle.readTime}
              </p>
              <h3 className="mt-2 font-display tracking-tight text-xl font-semibold leading-snug text-slate-900 sm:text-2xl lg:mx-auto lg:max-w-2xl">
                {leadArticle.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 lg:mx-auto lg:max-w-2xl">
                {leadArticle.excerpt}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:justify-center lg:gap-6">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectNews(leadArticle)}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#CE1021] px-5 py-2 text-xs font-semibold text-[#CE1021] transition-colors hover:bg-[#CE1021] hover:text-white cursor-pointer"
                >
                  <span>Découvrir</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </motion.button>
                <span className="text-xs text-slate-500">Publié le {leadArticle.publishedDate}</span>
              </div>
            </motion.div>
          </motion.div>
          );
        })()}

        {/* Horizontal News Carousel with DRC Circular Arrow Buttons */}
        <div className="relative mt-6 sm:mt-8">
          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() =>
                scrollCarousel(
                  newsScrollRef,
                  'prev',
                  activeNewsIndex,
                  secondaryArticles.length - 1,
                  setActiveNewsIndex
                )
              }
              aria-label="Actualité précédente"
              className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CE1021] text-white shadow-sm transition-colors hover:bg-[#9F0C19] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </motion.button>

            <div
              ref={newsScrollRef}
              className="no-scrollbar flex flex-1 snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth py-3 sm:gap-6"
            >
              {secondaryArticles.map((article, idx) => (
                <NewsCarouselCard
                  key={article.id}
                  article={article}
                  photos={getArticlePhotos(article)}
                  index={idx}
                  onSelect={onSelectNews}
                />
              ))}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() =>
                scrollCarousel(
                  newsScrollRef,
                  'next',
                  activeNewsIndex,
                  secondaryArticles.length - 1,
                  setActiveNewsIndex
                )
              }
              aria-label="Actualité suivante"
              className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#007FFF] text-white shadow-sm transition-colors hover:bg-[#004E9E] cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Mobile News Carousel Arrows (44x44px touch targets) */}
          <div className="mt-3 flex items-center justify-between sm:hidden">
            <div className="flex items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  scrollCarousel(
                    newsScrollRef,
                    'prev',
                    activeNewsIndex,
                    secondaryArticles.length - 1,
                    setActiveNewsIndex
                  )
                }
                aria-label="Actualité précédente"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CE1021] text-white shadow-sm cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  scrollCarousel(
                    newsScrollRef,
                    'next',
                    activeNewsIndex,
                    secondaryArticles.length - 1,
                    setActiveNewsIndex
                  )
                }
                aria-label="Actualité suivante"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#007FFF] text-white shadow-sm cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
            <span className="text-xs text-slate-500">Glisser pour parcourir</span>
          </div>
        </div>
      </section>

      {/* SECTION 2: À LA UNE & AGENDA / AVIS OFFICIELS (Image 2 2-column rhythm) */}
      <section id="agenda-officiel" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Left 5 cols: À LA UNE Dark Institutional Spotlight */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <TiltCard
              maxTilt={7}
              scaleOnHover={1.015}
              glareOpacity={0.14}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-white shadow-md transition-shadow hover:shadow-xl"
            >
              <div className="relative">
                <div className="bg-[#CE1021] px-5 py-2 text-xs font-semibold tracking-wider text-white">
                  {settings.spotlightBadge}
                </div>
                <div className="aspect-[16/9] overflow-hidden bg-slate-950">
                  <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-105">
                    <NewsCardIllustration theme="stratigraphy" />
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
                <div>
                  <h3 className="font-display tracking-tight text-xl font-semibold leading-snug text-white sm:text-2xl">
                    {settings.spotlightTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {settings.spotlightDescription}
                  </p>
                </div>

                {spotlightReport && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onSelectReport(spotlightReport)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#007FFF] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#004E9E] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Consulter le dossier</span>
                    </motion.button>
                    <span className="font-mono text-xs text-[#F7D618]">
                      {spotlightReport.accessionCode}
                    </span>
                  </div>
                )}
              </div>
            </TiltCard>
          </motion.div>

          {/* Right 7 cols: AGENDA & AVIS OFFICIELS */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-block h-3 w-3 rounded-full border-2 border-[#007FFF]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display tracking-tight text-2xl font-semibold text-slate-900 sm:text-3xl">
                      Agenda &amp; Avis
                    </h2>
                  </div>
                  <p className="mt-1 pl-5.5 text-sm font-medium text-slate-500 sm:text-base">
                    À ne pas manquer
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onShowAllAgenda}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-full border border-[#CE1021] px-4 py-2 text-xs font-semibold text-[#CE1021] transition-colors hover:bg-[#CE1021] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Tout voir &amp; rechercher ({agendaEvents.length})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>

              {/* Interactive Filter Tabs (wrap cleanly on mobile with >=44px touch targets) */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: 'Tous', label: 'Tous' },
                    { key: 'Avis Réglementaire', label: 'Avis Réglementaires' },
                    { key: 'Commission Technique', label: 'Commissions' },
                    { key: 'Atelier Géologique', label: 'Ateliers' },
                    { key: 'Inspection Provinciale', label: 'Inspections' },
                    ...(savedAgendaIds.length > 0
                      ? [{ key: 'Suivis' as const, label: `Mes rappels (${savedAgendaIds.length})` }]
                      : []),
                  ] as const
                ).map((tab) => {
                  const active = agendaFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setAgendaFilter(tab.key);
                        setActiveAgendaIndex(0);
                        setShowAllMobileAgenda(false);
                      }}
                      className={`min-h-[44px] sm:min-h-[36px] rounded-xl sm:rounded-lg px-3.5 py-2 sm:px-3 sm:py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#004E9E] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Mobile View Switcher (Liste tactile vs Carrousel) */}
              {filteredAgenda.length > 0 && (
                <div className="mt-3.5 flex items-center justify-between gap-3 sm:hidden">
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {filteredAgenda.length} avis / événement{filteredAgenda.length > 1 ? 's' : ''}
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setMobileAgendaView('list')}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        mobileAgendaView === 'list'
                          ? 'bg-white text-[#004E9E] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <LayoutList className="h-3.5 w-3.5" />
                      <span>Liste</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileAgendaView('carousel')}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer ${
                        mobileAgendaView === 'carousel'
                          ? 'bg-white text-[#004E9E] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      <GalleryHorizontal className="h-3.5 w-3.5" />
                      <span>Carrousel</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Agenda Empty State or Responsive Content */}
              {filteredAgenda.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Aucun avis ou événement dans cette catégorie pour le moment.
                  </p>
                  <button
                    type="button"
                    onClick={() => setAgendaFilter('Tous')}
                    className="mt-3 inline-flex min-h-[44px] items-center rounded-full bg-[#007FFF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#004E9E] cursor-pointer"
                  >
                    Afficher tout l&apos;agenda
                  </button>
                </div>
              ) : (
                <>
                  {/* MOBILE TOUCH-FIRST LIST MODE (Default on < sm screens) */}
                  {mobileAgendaView === 'list' && (
                    <div className="mt-4 space-y-3 sm:hidden">
                      {(showAllMobileAgenda ? filteredAgenda : filteredAgenda.slice(0, 3)).map(
                        (evt, idx) => {
                          const isSaved = savedAgendaIds.includes(evt.id);
                          const badgeBg =
                            evt.type === 'Avis Réglementaire'
                              ? 'bg-[#CE1021] text-white'
                              : evt.type === 'Commission Technique'
                                ? 'bg-[#007FFF] text-white'
                                : evt.type === 'Atelier Géologique'
                                  ? 'bg-[#F7D618] text-slate-950'
                                  : idx % 2 === 0
                                    ? 'bg-[#004E9E] text-white'
                                    : 'bg-slate-800 text-white';

                          return (
                            <article
                              key={evt.id}
                              onClick={() => onSelectEvent(evt)}
                              className={`rounded-2xl border bg-white p-4 shadow-xs transition-colors active:bg-slate-50 cursor-pointer ${
                                isSaved ? 'border-[#007FFF] ring-1 ring-[#007FFF]/20' : 'border-slate-200'
                              }`}
                            >
                              <div className="flex items-start gap-3.5">
                                <div
                                  className={`flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl font-bold tabular-nums ${badgeBg}`}
                                >
                                  <span className="text-lg leading-none">{evt.day}</span>
                                  <span className="mt-0.5 text-[10px] tracking-wider">
                                    {evt.month}
                                  </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-slate-500">
                                    <span className="font-semibold text-[#004E9E]">{evt.type}</span>
                                    {evt.referenceCode && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-mono text-slate-700">
                                          {evt.referenceCode}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <h3 className="mt-1 text-[15px] font-semibold leading-snug text-slate-900">
                                    {evt.title}
                                  </h3>
                                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                                    {evt.description}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[#007FFF]" />
                                  <span>{evt.time}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#CE1021]" />
                                  <span className="truncate">{evt.location}</span>
                                </span>
                              </div>

                              {/* Thumb-zone Action Row (44px+ touch targets) */}
                              <div
                                className="mt-3 flex items-center gap-2.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => toggleSavedAgenda(evt.id)}
                                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
                                    isSaved
                                      ? 'border-[#007FFF] bg-[#007FFF]/10 text-[#004E9E]'
                                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#007FFF]'
                                  }`}
                                >
                                  {isSaved ? (
                                    <BellRing className="h-4 w-4" />
                                  ) : (
                                    <Bell className="h-4 w-4" />
                                  )}
                                  <span>{isSaved ? 'Suivi' : 'Rappel'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onSelectEvent(evt)}
                                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#004E9E] px-4 text-xs font-semibold text-white transition-colors active:bg-[#003B78] cursor-pointer"
                                >
                                  <span>Consulter &amp; s&apos;inscrire</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </article>
                          );
                        }
                      )}

                      {filteredAgenda.length > 3 && (
                        <button
                          type="button"
                          onClick={() => setShowAllMobileAgenda((prev) => !prev)}
                          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-[#004E9E] transition-colors active:bg-slate-100 cursor-pointer"
                        >
                          {showAllMobileAgenda ? (
                            <>
                              <ChevronUp className="h-4 w-4" />
                              <span>Réduire la liste</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-4 w-4" />
                              <span>
                                Afficher les {filteredAgenda.length - 3} autres avis
                              </span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}

                  {/* CAROUSEL MODE (Always on >= sm; optional toggle on mobile) */}
                  <div
                    className={
                      mobileAgendaView === 'carousel' ? 'block' : 'hidden sm:block'
                    }
                  >
                    <div
                      ref={agendaScrollRef}
                      className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 touch-pan-x sm:mt-5"
                    >
                      {filteredAgenda.map((evt, idx) => {
                        const isSaved = savedAgendaIds.includes(evt.id);
                        const badgeBg =
                          evt.type === 'Avis Réglementaire'
                            ? 'bg-[#CE1021] text-white'
                            : evt.type === 'Commission Technique'
                              ? 'bg-[#007FFF] text-white'
                              : evt.type === 'Atelier Géologique'
                                ? 'bg-[#F7D618] text-slate-950'
                                : idx % 2 === 0
                                  ? 'bg-[#004E9E] text-white'
                                  : 'bg-slate-800 text-white';
                        return (
                          <TiltCard
                            key={evt.id}
                            maxTilt={8}
                            scaleOnHover={1.02}
                            glareOpacity={0.12}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onSelectEvent(evt)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectEvent(evt);
                              }
                            }}
                            className={`group relative flex w-[82vw] max-w-[290px] sm:w-[250px] shrink-0 snap-start cursor-pointer flex-col justify-between overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${
                              isSaved ? 'border-[#007FFF]' : 'border-slate-200'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div
                                  className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg font-bold tabular-nums ${badgeBg}`}
                                >
                                  <span className="text-lg leading-none">{evt.day}</span>
                                  <span className="mt-0.5 text-[10px] tracking-wider">{evt.month}</span>
                                </div>

                                <div className="flex flex-col items-end gap-1.5 min-w-0">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleSavedAgenda(evt.id);
                                    }}
                                    aria-label={
                                      isSaved
                                        ? 'Retirer de mes rappels'
                                        : 'Suivre cet avis / événement'
                                    }
                                    title={isSaved ? 'Rappel activé' : 'Activer un rappel'}
                                    className={`flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                                      isSaved
                                        ? 'border-[#007FFF] bg-[#007FFF]/10 text-[#004E9E]'
                                        : 'border-slate-200 text-slate-400 hover:border-[#007FFF] hover:text-[#007FFF]'
                                    }`}
                                  >
                                    {isSaved ? (
                                      <BellRing className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                                    ) : (
                                      <Bell className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                                    )}
                                  </button>
                                  <span className="text-right text-[11px] font-medium text-slate-500 truncate max-w-[140px]">
                                    {evt.type}
                                  </span>
                                </div>
                              </div>

                              {evt.referenceCode && (
                                <p className="mt-3 font-mono text-[10px] font-semibold text-[#004E9E]">
                                  {evt.referenceCode}
                                </p>
                              )}

                              <h3
                                className={`${
                                  evt.referenceCode ? 'mt-1' : 'mt-4'
                                } line-clamp-3 text-sm font-semibold leading-snug text-slate-900 group-hover:text-[#004E9E] transition-colors`}
                              >
                                {evt.title}
                              </h3>
                            </div>

                            <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                              <p className="flex items-center gap-1.5 truncate">
                                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#007FFF]" />
                                <span className="tabular-nums">{evt.time}</span>
                              </p>
                              <p className="flex items-center gap-1.5 truncate">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#CE1021]" />
                                <span className="truncate">{evt.location}</span>
                              </p>
                            </div>
                          </TiltCard>
                        );
                      })}
                    </div>

                    {/* Agenda Carousel Arrows */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-5">
                      <div className="flex items-center gap-2.5">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() =>
                            scrollCarousel(
                              agendaScrollRef,
                              'prev',
                              activeAgendaIndex,
                              Math.max(0, filteredAgenda.length - 1),
                              setActiveAgendaIndex
                            )
                          }
                          aria-label="Événement précédent"
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CE1021] text-white shadow-sm transition-colors hover:bg-[#9F0C19] sm:h-9 sm:w-9 cursor-pointer"
                        >
                          <ArrowLeft className="h-4 w-4" />
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          onClick={() =>
                            scrollCarousel(
                              agendaScrollRef,
                              'next',
                              activeAgendaIndex,
                              Math.max(0, filteredAgenda.length - 1),
                              setActiveAgendaIndex
                            )
                          }
                          aria-label="Événement suivant"
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#007FFF] text-white shadow-sm transition-colors hover:bg-[#004E9E] sm:h-9 sm:w-9 cursor-pointer"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </motion.button>
                        <span className="ml-1 text-xs text-slate-500">
                          Cliquez sur un avis pour consulter, suivre ou vous inscrire.
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
