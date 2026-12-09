/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import {
  MiningSiteRecord,
  GeologicalReport,
  NewsArticle,
  AgendaEvent,
  PermitType,
} from './data/lualabaData';
import { SiteContentProvider } from './context/SiteContentContext';
import { AdminDashboard } from './components/AdminDashboard';
import { HeaderHeroDock } from './components/HeaderHeroDock';
import { NewsAndAgendaSection } from './components/NewsAndAgendaSection';
import { MiningDataSection } from './components/MiningDataSection';
import { KiosqueReportsSection } from './components/KiosqueReportsSection';
import { InstitutionalFooter } from './components/InstitutionalFooter';
import {
  SiteDetailModal,
  ReportDetailModal,
  NewsDetailModal,
  EventDetailModal,
  ArchiveListModal,
  GuichetModal,
} from './components/PortalModals';

export default function App() {
  const [isAdminView, setIsAdminView] = useState(false);
  const [selectedSite, setSelectedSite] = useState<MiningSiteRecord | null>(null);
  const [selectedReport, setSelectedReport] = useState<GeologicalReport | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<AgendaEvent | null>(null);
  const [archiveModalMode, setArchiveModalMode] = useState<'news' | 'agenda' | null>(null);
  const [isGuichetOpen, setIsGuichetOpen] = useState(false);
  const [externalPermitFilter, setExternalPermitFilter] = useState<PermitType | 'Tous'>('Tous');

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const openAdminDashboard = useCallback(() => {
    setIsAdminView(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const exitAdminDashboard = useCallback(() => {
    setIsAdminView(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDownloadReportSheet = useCallback((report: GeologicalReport) => {
    const lines = [
      'RÉPUBLIQUE DÉMOCRATIQUE DU CONGO',
      'PROVINCE DU LUALABA — DIVISION PROVINCIALE DES MINES ET GÉOLOGIE (KOLWEZI)',
      '========================================================================',
      `RÉFÉRENCE OFFICIELLE : ${report.accessionCode}`,
      `TITRE : ${report.title}`,
      `SOUS-TITRE : ${report.subtitle}`,
      `CATÉGORIE : ${report.category}`,
      `SECTEUR : ${report.territory}${report.scale ? ` | ÉCHELLE : ${report.scale}` : ''}`,
      `DATE DE PUBLICATION : ${report.publishedDate}`,
      `UNITÉ ÉMETTRICE : ${report.authorUnit}`,
      '',
      'RÉSUMÉ ANALYTIQUE :',
      report.abstract,
      '',
      'CONCLUSIONS PRINCIPALES :',
      ...report.keyFindings.map((f, i) => `  ${i + 1}. ${f}`),
      '',
      `FORMATIONS GÉOLOGIQUES COUVERTES : ${report.formationsCovered.join(' · ')}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.accessionCode}_fiche_officielle.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  return (
    <SiteContentProvider>
      <MotionConfig reducedMotion="user">
        {isAdminView ? (
          <AdminDashboard onExitAdmin={exitAdminDashboard} />
        ) : (
          <div className="min-h-screen overflow-x-clip bg-white text-slate-900">
            <HeaderHeroDock
              onNavigateSection={navigateToSection}
              onOpenGuichet={() => setIsGuichetOpen(true)}
              onOpenAdmin={openAdminDashboard}
              onSelectSite={setSelectedSite}
              onSelectReport={setSelectedReport}
              onSelectNews={setSelectedNews}
              onQuickCadastreFilter={() => setExternalPermitFilter('PE')}
            />

            <main>
              <NewsAndAgendaSection
                onSelectNews={setSelectedNews}
                onSelectEvent={setSelectedEvent}
                onSelectReport={setSelectedReport}
                onShowAllNews={() => setArchiveModalMode('news')}
                onShowAllAgenda={() => setArchiveModalMode('agenda')}
              />

              <MiningDataSection
                onSelectSite={setSelectedSite}
                externalPermitFilter={externalPermitFilter}
                onResetExternalFilter={() => setExternalPermitFilter('Tous')}
              />

              <KiosqueReportsSection
                onSelectReport={setSelectedReport}
                onDownloadReportSheet={handleDownloadReportSheet}
              />
            </main>

            <InstitutionalFooter
              onOpenGuichet={() => setIsGuichetOpen(true)}
              onOpenAdmin={openAdminDashboard}
              onNavigateSection={navigateToSection}
            />

            {/* Interactive Detail Modals */}
            <SiteDetailModal site={selectedSite} onClose={() => setSelectedSite(null)} />
            <ReportDetailModal
              report={selectedReport}
              onClose={() => setSelectedReport(null)}
              onDownloadReportSheet={handleDownloadReportSheet}
            />
            <NewsDetailModal article={selectedNews} onClose={() => setSelectedNews(null)} />
            <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
            <ArchiveListModal
              mode={archiveModalMode}
              onClose={() => setArchiveModalMode(null)}
              onSelectNews={setSelectedNews}
              onSelectEvent={setSelectedEvent}
            />
            <GuichetModal isOpen={isGuichetOpen} onClose={() => setIsGuichetOpen(false)} />
          </div>
        )}
      </MotionConfig>
    </SiteContentProvider>
  );
}
