import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Eye,
} from 'lucide-react';
import { GeologicalReport } from '../data/lualabaData';
import { ReportCoverArtwork } from './GeologicalVisuals';
import { useSiteContent } from '../context/SiteContentContext';
import { TiltCard } from './TiltCard';

interface KiosqueReportsSectionProps {
  onSelectReport: (report: GeologicalReport) => void;
  onDownloadReportSheet: (report: GeologicalReport) => void;
  onBackHome?: () => void;
}

export const KiosqueReportsSection: React.FC<KiosqueReportsSectionProps> = ({
  onSelectReport,
  onDownloadReportSheet,
  onBackHome,
}) => {
  const { data } = useSiteContent();
  const reports = data.reports;
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [featuredIndex, setFeaturedIndex] = useState<number>(0);

  const categories = [
    'Tous',
    'Stratigraphie',
    'Gîtes Cupro-Cobaltifères',
    'Hydrogéologie',
    'Cartographie Structurale',
  ];

  const filteredReports =
    selectedCategory === 'Tous'
      ? reports
      : reports.filter((r) => r.category === selectedCategory);

  const safeList = filteredReports.length > 0 ? filteredReports : reports;
  const featuredReport = safeList[featuredIndex % Math.max(1, safeList.length)] ?? reports[0];

  const cycleFeatured = (dir: 'prev' | 'next') => {
    if (safeList.length === 0) return;
    setFeaturedIndex((prev) => {
      if (dir === 'next') return (prev + 1) % safeList.length;
      return (prev - 1 + safeList.length) % safeList.length;
    });
  };

  if (!featuredReport) return null;

  return (
    <section
      id="kiosque-rapports"
      className={`bg-[#EEF6FF] ${
        onBackHome ? 'min-h-[75vh] pt-8 pb-16 sm:pt-10' : 'py-14'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {onBackHome && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#007FFF]/15 pb-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-[#007FFF] hover:text-[#004E9E] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour à l&apos;accueil</span>
            </button>
            <span className="text-xs font-medium text-slate-600">
              Portail Provincial <span aria-hidden="true">·</span> Kiosque Géologique &amp; Rapports
            </span>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left 4 columns: Featured Report Cover (Image 2 Kiosque Left Spotlight) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center lg:col-span-4"
          >
            <motion.div
              key={featuredReport.id}
              initial={{ opacity: 0.7, rotate: -2.5, scale: 0.96 }}
              animate={{ opacity: 1, rotate: -1.5, scale: 1 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onSelectReport(featuredReport)}
              className="w-48 cursor-pointer sm:w-64"
            >
              <TiltCard
                maxTilt={12}
                scaleOnHover={1.04}
                glareOpacity={0.22}
                className="relative overflow-hidden rounded-lg"
              >
                <ReportCoverArtwork
                  accessionCode={featuredReport.accessionCode}
                  title={featuredReport.title}
                  category={featuredReport.category}
                  accent={featuredReport.coverAccent}
                />
              </TiltCard>
            </motion.div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <span className="font-mono text-xs font-semibold text-slate-800">
                {featuredReport.accessionCode}
              </span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="text-xs text-slate-600 tabular-nums">{featuredReport.pages} pages</span>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onSelectReport(featuredReport)}
                  title="Lire le rapport officiel"
                  aria-label="Lire le rapport officiel"
                  className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-900 text-white transition-colors hover:bg-[#007FFF] sm:h-9 sm:w-9 cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onDownloadReportSheet(featuredReport)}
                  title="Télécharger la fiche officielle"
                  aria-label="Télécharger la fiche officielle"
                  className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#CE1021] text-white transition-colors hover:bg-[#9F0C19] sm:h-9 sm:w-9 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Right 8 columns: Kiosque Header, Category Filters & Report Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-3 w-3 rounded-full border-2 border-[#CE1021]"
                    aria-hidden="true"
                  />
                  <h2 className="font-display tracking-tight text-2xl font-semibold text-slate-900 sm:text-4xl">
                    Kiosque Géologique
                  </h2>
                </div>
                <p className="mt-1 pl-5.5 text-sm font-medium text-slate-600 sm:text-base">
                  Rapports géologiques officiels et bulletins techniques
                </p>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectReport(featuredReport)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#CE1021] bg-white px-5 py-2 text-xs font-semibold text-[#CE1021] transition-colors hover:bg-[#CE1021] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Ouvrir le rapport sélectionné</span>
              </motion.button>
            </div>

            {/* Category Filter Tabs (Horizontal scroll on mobile, wrap on desktop) */}
            <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1 sm:mt-6 sm:flex-wrap sm:overflow-visible">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setFeaturedIndex(0);
                    }}
                    className={`min-h-[40px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#007FFF] text-white shadow-xs'
                        : 'bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Horizontal Report Covers Grid */}
            <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-4 sm:gap-4">
              {filteredReports.map((report, index) => {
                const isFocused = report.id === featuredReport.id;
                return (
                  <TiltCard
                    key={report.id}
                    maxTilt={9}
                    scaleOnHover={1.025}
                    glareOpacity={0.14}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ delay: index * 0.05, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setFeaturedIndex(index);
                      onSelectReport(report);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFeaturedIndex(index);
                        onSelectReport(report);
                      }
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-xl bg-white p-2.5 shadow-xs transition-shadow ${
                      isFocused ? 'ring-2 ring-[#007FFF]' : 'hover:shadow-md'
                    }`}
                  >
                    <ReportCoverArtwork
                      accessionCode={report.accessionCode}
                      title={report.title}
                      category={report.category}
                      accent={report.coverAccent}
                      compact
                    />
                    <div className="mt-2.5 px-1">
                      <p className="text-[11px] font-medium text-slate-500">
                        {report.publishedDate}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-slate-900 group-hover:text-[#004E9E]">
                        {report.territory}
                      </p>
                    </div>
                  </TiltCard>
                );
              })}
            </div>

            {/* DRC Flag Colored Circular Controls */}
            <div className="mt-6 flex items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => cycleFeatured('prev')}
                aria-label="Rapport précédent"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#CE1021] text-white shadow-sm transition-colors hover:bg-[#9F0C19] sm:h-9 sm:w-9 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => cycleFeatured('next')}
                aria-label="Rapport suivant"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#007FFF] text-white shadow-sm transition-colors hover:bg-[#004E9E] sm:h-9 sm:w-9 cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </motion.button>
              <span className="ml-1 line-clamp-2 text-xs text-slate-600">
                {featuredReport.subtitle}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
