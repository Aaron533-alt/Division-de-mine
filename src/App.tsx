/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect } from 'react';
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
  const [publicPage, setPublicPage] = useState<'home' | 'mining-data' | 'kiosque'>(() => {
    if (typeof window === 'undefined') return 'home';
    if (window.location.hash === '#donnees-minieres') return 'mining-data';
    if (window.location.hash === '#kiosque-rapports') return 'kiosque';
    return 'home';
  });
  const [selectedSite, setSelectedSite] = useState<MiningSiteRecord | null>(null);
  const [selectedReport, setSelectedReport] = useState<GeologicalReport | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<AgendaEvent | null>(null);
  const [archiveModalMode, setArchiveModalMode] = useState<'news' | 'agenda' | null>(null);
  const [isGuichetOpen, setIsGuichetOpen] = useState(false);
  const [externalPermitFilter, setExternalPermitFilter] = useState<PermitType | 'Tous'>('Tous');

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#donnees-minieres') {
        setPublicPage('mining-data');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (window.location.hash === '#kiosque-rapports') {
        setPublicPage('kiosque');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setPublicPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const goToHomePage = useCallback(() => {
    setPublicPage('home');
    if (
      window.location.hash === '#donnees-minieres' ||
      window.location.hash === '#kiosque-rapports'
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (sectionId === 'donnees-minieres') {
        setPublicPage('mining-data');
        if (window.location.hash !== '#donnees-minieres') {
          window.location.hash = 'donnees-minieres';
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (sectionId === 'kiosque-rapports') {
        setPublicPage('kiosque');
        if (window.location.hash !== '#kiosque-rapports') {
          window.location.hash = 'kiosque-rapports';
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (publicPage !== 'home') {
        setPublicPage('home');
        if (
          window.location.hash === '#donnees-minieres' ||
          window.location.hash === '#kiosque-rapports'
        ) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
        window.setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
        return;
      }

      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [publicPage]
  );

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
              compactHeaderOnly={publicPage !== 'home'}
              activePage={publicPage}
              onGoHome={goToHomePage}
            />

            <main>
              {publicPage === 'mining-data' ? (
                <MiningDataSection
                  onSelectSite={setSelectedSite}
                  externalPermitFilter={externalPermitFilter}
                  onResetExternalFilter={() => setExternalPermitFilter('Tous')}
                  onBackHome={goToHomePage}
                />
              ) : publicPage === 'kiosque' ? (
                <KiosqueReportsSection
                  onSelectReport={setSelectedReport}
                  onDownloadReportSheet={handleDownloadReportSheet}
                  onBackHome={goToHomePage}
                />
              ) : (
                <NewsAndAgendaSection
                  onSelectNews={setSelectedNews}
                  onSelectEvent={setSelectedEvent}
                  onSelectReport={setSelectedReport}
                  onShowAllNews={() => setArchiveModalMode('news')}
                  onShowAllAgenda={() => setArchiveModalMode('agenda')}
                />
              )}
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
