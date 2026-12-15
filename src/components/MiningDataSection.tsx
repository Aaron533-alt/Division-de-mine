import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Search,
  ArrowUpDown,
  ChevronRight,
  Layers,
  Filter,
  RotateCcw,
  ArrowLeft,
} from 'lucide-react';
import {
  MiningSiteRecord,
  Territory,
  MineralSubstance,
  PermitType,
} from '../data/lualabaData';
import { useSiteContent } from '../context/SiteContentContext';
import { TiltCard } from './TiltCard';
import { CountingNumber } from './CountingNumber';

interface MiningDataSectionProps {
  onSelectSite: (site: MiningSiteRecord) => void;
  externalPermitFilter: PermitType | 'Tous';
  onResetExternalFilter: () => void;
  onBackHome?: () => void;
}

export const MiningDataSection: React.FC<MiningDataSectionProps> = ({
  onSelectSite,
  externalPermitFilter,
  onResetExternalFilter,
  onBackHome,
}) => {
  const { data } = useSiteContent();
  const { miningSites, productionStats, territories } = data;
  const [activeTab, setActiveTab] = useState<'registry' | 'production'>('registry');
  const [searchTerm, setSearchTerm] = useState('');
  const [territoryFilter, setTerritoryFilter] = useState<Territory | 'Tous'>('Tous');
  const [substanceFilter, setSubstanceFilter] = useState<MineralSubstance | 'Toutes'>('Toutes');
  const [permitFilter, setPermitFilter] = useState<PermitType | 'Tous'>(externalPermitFilter);
  const [sortField, setSortField] = useState<'annualProductionTonnes' | 'gradePercent'>('annualProductionTonnes');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [hoveredYear, setHoveredYear] = useState<string>(() =>
    productionStats[productionStats.length - 1]?.year ?? '2025'
  );

  // Sync when external quick-action button triggers Cadastre view
  React.useEffect(() => {
    setPermitFilter(externalPermitFilter);
    if (externalPermitFilter !== 'Tous') {
      setActiveTab('registry');
    }
  }, [externalPermitFilter]);

  const filteredSites = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return miningSites.filter((s) => {
      if (territoryFilter !== 'Tous' && s.territory !== territoryFilter) return false;
      if (
        substanceFilter !== 'Toutes' &&
        s.primarySubstance !== substanceFilter &&
        s.secondarySubstance !== substanceFilter
      ) {
        return false;
      }
      if (permitFilter !== 'Tous' && s.permitType !== permitFilter) return false;
      if (q) {
        return (
          s.siteName.toLowerCase().includes(q) ||
          s.permitCode.toLowerCase().includes(q) ||
          s.operator.toLowerCase().includes(q) ||
          s.geologicalFormation.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortDir === 'desc' ? -diff : diff;
    });
  }, [miningSites, searchTerm, territoryFilter, substanceFilter, permitFilter, sortField, sortDir]);

  const handleSort = (field: 'annualProductionTonnes' | 'gradePercent') => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setTerritoryFilter('Tous');
    setSubstanceFilter('Toutes');
    setPermitFilter('Tous');
    onResetExternalFilter();
  };

  const handleExportCsv = () => {
    const headers = [
      'Code Titre',
      'Type',
      'Gisement / Périmètre',
      'Opérateur',
      'Territoire',
      'Substance Principale',
      'Production Annuelle (t)',
      'Teneur (%)',
      'Statut',
      'Formation Géologique',
    ];
    const rows = filteredSites.map((s) => [
      s.permitCode,
      s.permitType,
      `"${s.siteName.replace(/"/g, '""')}"`,
      `"${s.operator.replace(/"/g, '""')}"`,
      s.territory,
      s.primarySubstance,
      s.annualProductionTonnes,
      s.gradePercent,
      s.status,
      `"${s.geologicalFormation.replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'donnees_minieres_lualaba_2026.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const latestStat = productionStats[productionStats.length - 1] ?? {
    year: '2025',
    cuivreKt: 2340,
    cobaltKt: 146,
    manganeseKt: 91.8,
    artisanalPercent: 8.4,
  };
  const selectedYearStat =
    productionStats.find((p) => p.year === hoveredYear) ?? latestStat;
  const totalPermitsCount = territories.reduce((sum, t) => sum + t.activePermits, 0);
  const maxChartScale = Math.max(
    2500,
    ...productionStats.map((s) => Math.max(s.cuivreKt, s.cobaltKt * 10, s.manganeseKt * 10))
  );

  return (
    <section
      id="donnees-minieres"
      className={`border-b border-slate-200 bg-slate-50/70 ${
        onBackHome ? 'min-h-[75vh] pt-8 pb-16 sm:pt-10' : 'border-t py-14'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {onBackHome && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-[#007FFF] hover:text-[#004E9E] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour à l&apos;accueil</span>
            </button>
            <span className="text-xs font-medium text-slate-500">
              Portail Provincial <span aria-hidden="true">·</span> Données Minières &amp; Cadastre
            </span>
          </div>
        )}

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-end justify-between gap-6"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-3 w-3 rounded-full border-2 border-[#007FFF]"
                aria-hidden="true"
              />
              <h2 className="font-display tracking-tight text-3xl font-semibold text-slate-900 sm:text-4xl">
                Données Minières du Lualaba
              </h2>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
              Registre provincial des gisements, titres miniers (PE, PR, PEPM, ZEA) et séries statistiques officielles de production.
            </p>
          </div>

          {/* Segmented View Toggle with Framer Motion layoutId */}
          <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-xs">
            {[
              { id: 'registry' as const, label: 'Registre & Titres' },
              { id: 'production' as const, label: 'Statistiques 2021–2025' },
            ].map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="miningTabIndicator"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#007FFF]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 4-Column Quantitative KPI Strip (Counting Numbers 0 -> target + Tabular Numerals) */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: `Cuivre consolidé (${latestStat.year})`,
              numericValue: latestStat.cuivreKt,
              decimals: 0,
              unit: 'kt',
              note: (
                <>
                  Part artisanale :{' '}
                  <CountingNumber value={latestStat.artisanalPercent} decimals={1} duration={1.1} /> %
                </>
              ),
              noteClass: 'text-[#004E9E]',
            },
            {
              label: `Cobalt consolidé (${latestStat.year})`,
              numericValue: latestStat.cobaltKt,
              decimals: 1,
              unit: 'kt',
              note: 'Bilan provincial certifié',
              noteClass: 'text-[#004E9E]',
            },
            {
              label: `Manganèse (${latestStat.year})`,
              numericValue: latestStat.manganeseKt,
              decimals: 1,
              unit: 'kt',
              note: 'Secteur Kisenge–Dilolo',
              noteClass: 'text-[#C89B00]',
            },
            {
              label: 'Titres & Périmètres suivis',
              numericValue: totalPermitsCount,
              decimals: 0,
              unit: 'actifs',
              note: (
                <>
                  <CountingNumber value={miningSites.length} decimals={0} duration={1.0} /> gisements indexés
                </>
              ),
              noteClass: 'text-[#CE1021]',
            },
          ].map((kpi, idx) => (
            <TiltCard
              key={kpi.label}
              maxTilt={7}
              scaleOnHover={1.02}
              glareOpacity={0.12}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.06, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md"
            >
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-2 font-mono text-2xl text-slate-900 tabular-nums sm:text-3xl">
                <CountingNumber
                  value={kpi.numericValue}
                  decimals={kpi.decimals}
                  duration={1.25}
                  className="font-extrabold"
                />{' '}
                <span className="text-sm font-normal text-slate-500">{kpi.unit}</span>
              </p>
              <p className={`mt-1 text-xs font-medium ${kpi.noteClass}`}>{kpi.note}</p>
            </TiltCard>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'registry' ? (
            <motion.div
              key="registry-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              {/* Filter Toolbar */}
              <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-5">
                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <div className="relative col-span-2 sm:min-w-[230px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filtrer par site, code PE/PR, société…"
                      aria-label="Filtrer les sites miniers"
                      className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#007FFF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Filter className="hidden h-3.5 w-3.5 text-slate-400 sm:block" aria-hidden="true" />
                    <select
                      aria-label="Filtrer par territoire"
                      value={territoryFilter}
                      onChange={(e) => setTerritoryFilter(e.target.value as Territory | 'Tous')}
                      className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#007FFF] focus:outline-none sm:w-auto sm:px-3 cursor-pointer"
                    >
                      <option value="Tous">Tous territoires</option>
                      <option value="Kolwezi">Kolwezi</option>
                      <option value="Mutshatsha">Mutshatsha</option>
                      <option value="Lubudi">Lubudi</option>
                      <option value="Dilolo">Dilolo</option>
                      <option value="Sandoa">Sandoa</option>
                      <option value="Kapanga">Kapanga</option>
                    </select>
                  </div>

                  <select
                    aria-label="Filtrer par substance"
                    value={substanceFilter}
                    onChange={(e) =>
                      setSubstanceFilter(e.target.value as MineralSubstance | 'Toutes')
                    }
                    className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#007FFF] focus:outline-none sm:w-auto sm:px-3 cursor-pointer"
                  >
                    <option value="Toutes">Toutes substances</option>
                    <option value="Cuivre (Cu)">Cuivre (Cu)</option>
                    <option value="Cobalt (Co)">Cobalt (Co)</option>
                    <option value="Manganèse (Mn)">Manganèse (Mn)</option>
                    <option value="Cassitérite (Sn)">Cassitérite (Sn)</option>
                    <option value="Or (Au)">Or (Au)</option>
                  </select>

                  <select
                    aria-label="Filtrer par type de titre"
                    value={permitFilter}
                    onChange={(e) => setPermitFilter(e.target.value as PermitType | 'Tous')}
                    className="col-span-2 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#007FFF] focus:outline-none sm:col-span-1 sm:w-auto sm:px-3 cursor-pointer"
                  >
                    <option value="Tous">Tous titres (PE, PR, PEPM, ZEA)</option>
                    <option value="PE">PE (Exploitation)</option>
                    <option value="PR">PR (Recherches)</option>
                    <option value="PEPM">PEPM (Petite Mine)</option>
                    <option value="ZEA">ZEA (Artisanal)</option>
                  </select>

                  {(searchTerm ||
                    territoryFilter !== 'Tous' ||
                    substanceFilter !== 'Toutes' ||
                    permitFilter !== 'Tous') && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="col-span-2 inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 sm:col-span-1 sm:bg-transparent sm:hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Réinitialiser</span>
                    </button>
                  )}
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#007FFF] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#004E9E] whitespace-nowrap shrink-0 sm:w-auto cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exporter CSV</span>
                </motion.button>
              </div>

              {/* Data Table (Desktop) & Tap Cards (Mobile) */}
              {filteredSites.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    Aucun gisement ou titre minier ne correspond à ces critères.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#007FFF] px-4 py-1.5 text-xs font-semibold text-[#004E9E] hover:bg-[#007FFF] hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Afficher tout le registre</span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Mobile Tap Cards List (Zero horizontal scrolling) */}
                  <div className="divide-y divide-slate-100 md:hidden">
                    {filteredSites.map((site) => (
                      <button
                        key={site.id}
                        type="button"
                        onClick={() => onSelectSite(site)}
                        className="block w-full px-4 py-4 text-left transition-colors active:bg-[#F0F7FF] cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-[#004E9E]">
                            {site.permitCode} · {site.territory}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#CE1021]">
                            Détails <ChevronRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{site.siteName}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {site.operator} · {site.status}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                          <span className="font-medium text-slate-700">{site.primarySubstance}</span>
                          <span className="font-mono text-slate-900 tabular-nums">
                            <CountingNumber
                              value={site.annualProductionTonnes}
                              decimals={0}
                              duration={0.95}
                              className="font-extrabold text-slate-950"
                            />{' '}
                            <span className="font-medium text-slate-500">t</span>{' '}
                            <span aria-hidden="true">·</span>{' '}
                            <CountingNumber
                              value={site.gradePercent}
                              decimals={2}
                              duration={0.95}
                              className="font-extrabold text-slate-950"
                            />{' '}
                            <span className="font-normal text-slate-500">%</span>
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Desktop Structured Data Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                          <th className="px-5 py-3.5">Titre</th>
                          <th className="px-4 py-3.5">Gisement &amp; Opérateur</th>
                          <th className="px-4 py-3.5">Territoire</th>
                          <th className="px-4 py-3.5">Substance</th>
                          <th className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('annualProductionTonnes')}
                              className="inline-flex items-center gap-1 hover:text-slate-950 cursor-pointer"
                            >
                              <span>Volume annuel</span>
                              <ArrowUpDown className="h-3.5 w-3.5" />
                            </button>
                          </th>
                          <th className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleSort('gradePercent')}
                              className="inline-flex items-center gap-1 hover:text-slate-950 cursor-pointer"
                            >
                              <span>Teneur</span>
                              <ArrowUpDown className="h-3.5 w-3.5" />
                            </button>
                          </th>
                          <th className="px-5 py-3.5 text-right">Fiche</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredSites.map((site) => (
                          <tr
                            key={site.id}
                            onClick={() => onSelectSite(site)}
                            className="group cursor-pointer transition-colors hover:bg-[#F0F7FF]/60"
                          >
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#004E9E] whitespace-nowrap">
                              {site.permitCode}
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="font-semibold text-slate-900 group-hover:text-[#004E9E] transition-colors">
                                {site.siteName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {site.operator} <span aria-hidden="true">·</span> {site.status}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                              {site.territory}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-700 whitespace-nowrap">
                              {site.primarySubstance}
                              {site.secondarySubstance ? ` / ${site.secondarySubstance.split(' ')[0]}` : ''}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-950 tabular-nums whitespace-nowrap">
                              <CountingNumber
                                value={site.annualProductionTonnes}
                                decimals={0}
                                duration={0.95}
                                className="font-extrabold"
                              />{' '}
                              <span className="font-medium text-slate-500">t</span>
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                              <CountingNumber
                                value={site.gradePercent}
                                decimals={2}
                                duration={0.95}
                                className="font-extrabold"
                              />{' '}
                              <span className="font-normal text-slate-500">%</span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#CE1021] group-hover:translate-x-0.5 transition-transform">
                                <span>Détails</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="production-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-8 grid gap-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6 lg:grid-cols-12"
            >
              {/* Interactive Chart */}
              <div className="lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Évolution de la production déclarée (2021–2025)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Touchez ou survolez une année pour afficher le détail par filière
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 sm:gap-4">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#007FFF]" aria-hidden="true" />
                      Cuivre (kt)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#F7D618]" aria-hidden="true" />
                      Cobalt (×10 kt)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-xs bg-[#CE1021]" aria-hidden="true" />
                      Manganèse (×10 kt)
                    </span>
                  </div>
                </div>

                {/* Responsive Bar Columns */}
                <div className="mt-6 grid grid-cols-5 items-end gap-1.5 border-b border-slate-200 pb-4 sm:mt-8 sm:gap-6">
                  {productionStats.slice(-5).map((stat) => {
                    const isActive = hoveredYear === stat.year;
                    const cuHeight = Math.round((stat.cuivreKt / maxChartScale) * 160);
                    const coHeight = Math.round(((stat.cobaltKt * 10) / maxChartScale) * 160);
                    const mnHeight = Math.round(((stat.manganeseKt * 10) / maxChartScale) * 160);
                    return (
                      <button
                        key={stat.year}
                        type="button"
                        onMouseEnter={() => setHoveredYear(stat.year)}
                        onClick={() => setHoveredYear(stat.year)}
                        className={`group flex flex-col items-center rounded-xl p-1.5 transition-colors sm:p-2 cursor-pointer ${
                          isActive ? 'bg-[#F0F7FF]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex h-[165px] items-end gap-1 sm:h-[180px] sm:gap-2">
                          <motion.div
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.35 }}
                            style={{ height: `${cuHeight}px`, transformOrigin: 'bottom' }}
                            className="w-2.5 rounded-t bg-[#007FFF] sm:w-6"
                          />
                          <motion.div
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.35, delay: 0.05 }}
                            style={{ height: `${coHeight}px`, transformOrigin: 'bottom' }}
                            className="w-2.5 rounded-t bg-[#F7D618] sm:w-6"
                          />
                          <motion.div
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.35, delay: 0.1 }}
                            style={{ height: `${mnHeight}px`, transformOrigin: 'bottom' }}
                            className="w-2.5 rounded-t bg-[#CE1021] sm:w-6"
                          />
                        </div>
                        <span
                          className={`mt-2.5 font-mono text-[11px] font-semibold tabular-nums sm:mt-3 sm:text-xs ${
                            isActive ? 'text-[#004E9E]' : 'text-slate-600'
                          }`}
                        >
                          {stat.year}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Year Summary Panel */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-5 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#004E9E]">
                      EXERCICE {selectedYearStat.year}
                    </span>
                    <Layers className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  </div>
                  <h4 className="mt-1 font-display tracking-tight text-xl font-semibold text-slate-900">
                    Bilan Annuel Consolidé
                  </h4>

                  <dl className="mt-5 space-y-3.5 border-t border-slate-200 pt-4 text-sm">
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Cuivre métal / équiv.</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        <strong className="font-extrabold">
                          <CountingNumber value={selectedYearStat.cuivreKt} decimals={0} duration={0.9} className="font-extrabold" />
                        </strong>{' '}
                        <span className="font-normal text-slate-500">kt</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Cobalt contenu</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        <strong className="font-extrabold">
                          <CountingNumber value={selectedYearStat.cobaltKt} decimals={1} duration={0.9} className="font-extrabold" />
                        </strong>{' '}
                        <span className="font-normal text-slate-500">kt</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-slate-600">Manganèse (Kisenge)</dt>
                      <dd className="font-mono text-slate-900 tabular-nums">
                        <strong className="font-extrabold">
                          <CountingNumber value={selectedYearStat.manganeseKt} decimals={1} duration={0.9} className="font-extrabold" />
                        </strong>{' '}
                        <span className="font-normal text-slate-500">kt</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200 pt-3">
                      <dt className="text-slate-600">Part artisanale encadrée</dt>
                      <dd className="font-mono font-extrabold text-[#CE1021] tabular-nums">
                        <CountingNumber value={selectedYearStat.artisanalPercent} decimals={1} duration={0.9} className="font-extrabold" /> %
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('registry')}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#007FFF] bg-white px-4 py-2 text-xs font-semibold text-[#004E9E] transition-colors hover:bg-[#007FFF] hover:text-white cursor-pointer"
                >
                  <span>Explorer les gisements actifs</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
