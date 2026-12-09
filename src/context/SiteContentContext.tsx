import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  SiteSettings,
  MiningSiteRecord,
  ProductionStat,
  GeologicalReport,
  NewsArticle,
  AgendaEvent,
  TerritoryProfile,
  GuichetRequest,
  DEFAULT_SITE_SETTINGS,
  MINING_SITES,
  PRODUCTION_STATS,
  GEOLOGICAL_REPORTS,
  NEWS_ARTICLES,
  AGENDA_EVENTS,
  TERRITORIES,
} from '../data/lualabaData';

export interface SiteDataState {
  settings: SiteSettings;
  miningSites: MiningSiteRecord[];
  productionStats: ProductionStat[];
  reports: GeologicalReport[];
  news: NewsArticle[];
  agendaEvents: AgendaEvent[];
  territories: TerritoryProfile[];
  guichetRequests: GuichetRequest[];
  savedAgendaIds: string[];
}

const STORAGE_KEY = 'dpmg_lualaba_portal_state_v1';

const getInitialState = (): SiteDataState => ({
  settings: DEFAULT_SITE_SETTINGS,
  miningSites: MINING_SITES,
  productionStats: PRODUCTION_STATS,
  reports: GEOLOGICAL_REPORTS,
  news: NEWS_ARTICLES,
  agendaEvents: AGENDA_EVENTS,
  territories: TERRITORIES,
  guichetRequests: [
    {
      id: 'req-init-01',
      reference: 'DPMG-KOL-2026-4821',
      createdAt: '03 déc. 2026',
      procedure: 'Consultation Carothèque & Rapports',
      organization: 'Bureau Géologique du Katanga SARL',
      email: 'etudes@bgk-kolwezi.cd',
      permitRef: 'PR-15608',
      message: 'Demande d’accès aux logs carottés de référence du secteur Kolwezi-Nord.',
      status: 'En traitement',
    },
  ],
  savedAgendaIds: [],
});

interface SiteContentContextValue {
  data: SiteDataState;
  updateSettings: (next: Partial<SiteSettings>) => void;
  // News CRUD
  addNews: (article: Omit<NewsArticle, 'id'>) => void;
  updateNews: (id: string, patch: Partial<NewsArticle>) => void;
  deleteNews: (id: string) => void;
  setFeaturedNews: (id: string) => void;
  // Mining Sites CRUD
  addMiningSite: (site: Omit<MiningSiteRecord, 'id'>) => void;
  updateMiningSite: (id: string, patch: Partial<MiningSiteRecord>) => void;
  deleteMiningSite: (id: string) => void;
  // Production Stats CRUD
  upsertProductionStat: (stat: ProductionStat) => void;
  deleteProductionStat: (year: string) => void;
  // Geological Reports CRUD
  addReport: (report: Omit<GeologicalReport, 'id'>) => void;
  updateReport: (id: string, patch: Partial<GeologicalReport>) => void;
  deleteReport: (id: string) => void;
  // Agenda CRUD
  addAgendaEvent: (evt: Omit<AgendaEvent, 'id'>) => void;
  updateAgendaEvent: (id: string, patch: Partial<AgendaEvent>) => void;
  deleteAgendaEvent: (id: string) => void;
  // Territory update
  updateTerritory: (name: TerritoryProfile['name'], patch: Partial<TerritoryProfile>) => void;
  // Guichet requests
  addGuichetRequest: (req: Omit<GuichetRequest, 'id' | 'createdAt' | 'status'>) => void;
  updateGuichetRequestStatus: (id: string, status: GuichetRequest['status']) => void;
  // Agenda reminders / bookmarks
  toggleSavedAgenda: (eventId: string) => void;
  // Backup & Reset
  importFullState: (rawJson: string) => boolean;
  resetToDefaults: () => void;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteDataState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SiteDataState>;
        const defaults = getInitialState();
        return {
          settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
          miningSites: Array.isArray(parsed.miningSites) ? parsed.miningSites : defaults.miningSites,
          productionStats: Array.isArray(parsed.productionStats)
            ? parsed.productionStats
            : defaults.productionStats,
          reports: Array.isArray(parsed.reports) ? parsed.reports : defaults.reports,
          news: Array.isArray(parsed.news)
            ? parsed.news.map((item) => {
                if ((!item.images || item.images.length === 0) && !item.imageUrl) {
                  const def = defaults.news.find((n) => n.id === item.id);
                  if (def) {
                    return { ...item, imageUrl: def.imageUrl, images: def.images };
                  }
                }
                return item;
              })
            : defaults.news,
          agendaEvents: Array.isArray(parsed.agendaEvents) ? parsed.agendaEvents : defaults.agendaEvents,
          territories: Array.isArray(parsed.territories) ? parsed.territories : defaults.territories,
          guichetRequests: Array.isArray(parsed.guichetRequests)
            ? parsed.guichetRequests
            : defaults.guichetRequests,
          savedAgendaIds: Array.isArray(parsed.savedAgendaIds)
            ? parsed.savedAgendaIds
            : defaults.savedAgendaIds,
        };
      }
    } catch {
      // Fallback to defaults if storage unavailable or corrupted
    }
    return getInitialState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [data]);

  const updateSettings = useCallback((next: Partial<SiteSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...next },
    }));
  }, []);

  const addNews = useCallback((article: Omit<NewsArticle, 'id'>) => {
    const id = `news-${Date.now()}`;
    setData((prev) => {
      const baseList = article.featured
        ? prev.news.map((n) => ({ ...n, featured: false }))
        : prev.news;
      return {
        ...prev,
        news: [{ ...article, id }, ...baseList],
      };
    });
  }, []);

  const updateNews = useCallback((id: string, patch: Partial<NewsArticle>) => {
    setData((prev) => ({
      ...prev,
      news: prev.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  }, []);

  const deleteNews = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      news: prev.news.filter((n) => n.id !== id),
    }));
  }, []);

  const setFeaturedNews = useCallback((id: string) => {
    setData((prev) => {
      const target = prev.news.find((n) => n.id === id);
      if (!target) return prev;
      const others = prev.news.filter((n) => n.id !== id).map((n) => ({ ...n, featured: false }));
      return {
        ...prev,
        news: [{ ...target, featured: true }, ...others],
      };
    });
  }, []);

  const addMiningSite = useCallback((site: Omit<MiningSiteRecord, 'id'>) => {
    const id = `site-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      miningSites: [{ ...site, id }, ...prev.miningSites],
    }));
  }, []);

  const updateMiningSite = useCallback((id: string, patch: Partial<MiningSiteRecord>) => {
    setData((prev) => ({
      ...prev,
      miningSites: prev.miningSites.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteMiningSite = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      miningSites: prev.miningSites.filter((s) => s.id !== id),
    }));
  }, []);

  const upsertProductionStat = useCallback((stat: ProductionStat) => {
    setData((prev) => {
      const exists = prev.productionStats.some((p) => p.year === stat.year);
      const updated = exists
        ? prev.productionStats.map((p) => (p.year === stat.year ? stat : p))
        : [...prev.productionStats, stat];
      return {
        ...prev,
        productionStats: [...updated].sort((a, b) => a.year.localeCompare(b.year)),
      };
    });
  }, []);

  const deleteProductionStat = useCallback((year: string) => {
    setData((prev) => ({
      ...prev,
      productionStats: prev.productionStats.filter((p) => p.year !== year),
    }));
  }, []);

  const addReport = useCallback((report: Omit<GeologicalReport, 'id'>) => {
    const id = `rep-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      reports: [{ ...report, id }, ...prev.reports],
    }));
  }, []);

  const updateReport = useCallback((id: string, patch: Partial<GeologicalReport>) => {
    setData((prev) => ({
      ...prev,
      reports: prev.reports.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, []);

  const deleteReport = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reports: prev.reports.filter((r) => r.id !== id),
    }));
  }, []);

  const addAgendaEvent = useCallback((evt: Omit<AgendaEvent, 'id'>) => {
    const id = `evt-${Date.now()}`;
    setData((prev) => ({
      ...prev,
      agendaEvents: [{ ...evt, id }, ...prev.agendaEvents],
    }));
  }, []);

  const updateAgendaEvent = useCallback((id: string, patch: Partial<AgendaEvent>) => {
    setData((prev) => ({
      ...prev,
      agendaEvents: prev.agendaEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteAgendaEvent = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      agendaEvents: prev.agendaEvents.filter((e) => e.id !== id),
    }));
  }, []);

  const updateTerritory = useCallback(
    (name: TerritoryProfile['name'], patch: Partial<TerritoryProfile>) => {
      setData((prev) => ({
        ...prev,
        territories: prev.territories.map((t) => (t.name === name ? { ...t, ...patch } : t)),
      }));
    },
    []
  );

  const addGuichetRequest = useCallback(
    (req: Omit<GuichetRequest, 'id' | 'createdAt' | 'status'>) => {
      const created: GuichetRequest = {
        ...req,
        id: `req-${Date.now()}`,
        createdAt: new Date().toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        status: 'Nouvelle',
      };
      setData((prev) => ({
        ...prev,
        guichetRequests: [created, ...prev.guichetRequests],
      }));
    },
    []
  );

  const updateGuichetRequestStatus = useCallback(
    (id: string, status: GuichetRequest['status']) => {
      setData((prev) => ({
        ...prev,
        guichetRequests: prev.guichetRequests.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
    },
    []
  );

  const toggleSavedAgenda = useCallback((eventId: string) => {
    setData((prev) => {
      const exists = prev.savedAgendaIds.includes(eventId);
      return {
        ...prev,
        savedAgendaIds: exists
          ? prev.savedAgendaIds.filter((id) => id !== eventId)
          : [...prev.savedAgendaIds, eventId],
      };
    });
  }, []);

  const importFullState = useCallback((rawJson: string): boolean => {
    try {
      const parsed = JSON.parse(rawJson) as Partial<SiteDataState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.settings) return false;
      const defaults = getInitialState();
      setData({
        settings: { ...defaults.settings, ...parsed.settings },
        miningSites: Array.isArray(parsed.miningSites) ? parsed.miningSites : defaults.miningSites,
        productionStats: Array.isArray(parsed.productionStats)
          ? parsed.productionStats
          : defaults.productionStats,
        reports: Array.isArray(parsed.reports) ? parsed.reports : defaults.reports,
        news: Array.isArray(parsed.news) ? parsed.news : defaults.news,
        agendaEvents: Array.isArray(parsed.agendaEvents) ? parsed.agendaEvents : defaults.agendaEvents,
        territories: Array.isArray(parsed.territories) ? parsed.territories : defaults.territories,
        guichetRequests: Array.isArray(parsed.guichetRequests)
          ? parsed.guichetRequests
          : defaults.guichetRequests,
        savedAgendaIds: Array.isArray(parsed.savedAgendaIds)
          ? parsed.savedAgendaIds
          : defaults.savedAgendaIds,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetToDefaults = useCallback(() => {
    const fresh = getInitialState();
    setData(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return (
    <SiteContentContext.Provider
      value={{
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
        addGuichetRequest,
        updateGuichetRequestStatus,
        toggleSavedAgenda,
        importFullState,
        resetToDefaults,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used inside SiteContentProvider');
  return ctx;
};
