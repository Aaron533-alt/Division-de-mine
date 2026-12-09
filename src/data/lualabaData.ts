export type Territory = 'Kolwezi' | 'Mutshatsha' | 'Lubudi' | 'Dilolo' | 'Kapanga' | 'Sandoa';
export type MineralSubstance = 'Cuivre (Cu)' | 'Cobalt (Co)' | 'Manganèse (Mn)' | 'Cassitérite (Sn)' | 'Or (Au)';
export type PermitType = 'PE' | 'PR' | 'PEPM' | 'ZEA';

export interface SiteSettings {
  brandTitle: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  spotlightBadge: string;
  spotlightTitle: string;
  spotlightDescription: string;
  spotlightReportId: string;
  officeAddress: string;
  officeHours: string;
  officePhone: string;
  officeEmail: string;
  copyrightText: string;
}

export interface GuichetRequest {
  id: string;
  reference: string;
  createdAt: string;
  procedure: string;
  organization: string;
  email: string;
  permitRef: string;
  message: string;
  status: 'Nouvelle' | 'En traitement' | 'Traitée';
}

export interface MiningSiteRecord {
  id: string;
  permitCode: string;
  permitType: PermitType;
  siteName: string;
  operator: string;
  territory: Territory;
  primarySubstance: MineralSubstance;
  secondarySubstance?: MineralSubstance;
  annualProductionTonnes: number;
  gradePercent: number;
  status: 'En exploitation' | 'Exploration active' | 'Encadrement artisanal' | 'Réhabilitation';
  coordinates: string;
  geologicalFormation: string;
  lastInspectionDate: string;
  summary: string;
}

export interface ProductionStat {
  year: string;
  cuivreKt: number;
  cobaltKt: number;
  manganeseKt: number;
  artisanalPercent: number;
}

export interface GeologicalReport {
  id: string;
  accessionCode: string;
  title: string;
  subtitle: string;
  category: 'Stratigraphie' | 'Gîtes Cupro-Cobaltifères' | 'Hydrogéologie' | 'Cartographie Structurale';
  territory: Territory | 'Province du Lualaba';
  publishedDate: string;
  authorUnit: string;
  pages: number;
  scale?: string;
  abstract: string;
  keyFindings: string[];
  formationsCovered: string[];
  coverAccent: 'blue' | 'gold' | 'red';
}

export interface NewsArticle {
  id: string;
  title: string;
  kicker: string;
  publishedDate: string;
  dateLabel: string;
  territory: Territory | 'Kolwezi';
  readTime: string;
  excerpt: string;
  content: string[];
  featured?: boolean;
  visualTheme: 'stratigraphy' | 'inspection' | 'artisanal' | 'laboratory' | 'cadastre';
  imageUrl?: string;
  images?: string[];
}

export interface AgendaEvent {
  id: string;
  day: string;
  month: string;
  isoDate: string;
  title: string;
  type: 'Commission Technique' | 'Avis Réglementaire' | 'Atelier Géologique' | 'Inspection Provinciale';
  location: string;
  time: string;
  description: string;
  referenceCode?: string;
  rsvpEnabled?: boolean;
}

export interface TerritoryProfile {
  name: Territory;
  capital: string;
  activePermits: number;
  dominantMinerals: string;
  geologicalNote: string;
  coordinates: { x: number; y: number };
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandTitle: 'Mines & Géologie Lualaba',
  heroEyebrow: 'République Démocratique du Congo · Province du Lualaba · Kolwezi',
  heroTitle: 'Division Provinciale des Mines et Géologie du Lualaba',
  heroSubtitle:
    'Portail officiel de consultation des statistiques de production minière, des rapports géologiques certifiés et des actualités du secteur minier provincial.',
  heroImageUrl: '/assets/aistudio/IMG_0063_a6b00b05.jpeg',
  spotlightBadge: 'À LA UNE · PUBLICATION OFFICIELLE',
  spotlightTitle: 'Atlas Stratigraphique du Bassin de Kolwezi 2026',
  spotlightDescription:
    'Consultez la synthèse officielle des coupes structurales transversales SO–NE et la corrélation complète des formations du Groupe des Mines (R-2), incluant les recommandations de sondages carottés.',
  spotlightReportId: 'rep-01',
  officeAddress: 'Avenue des Mines, Quartier Biashara · Ville de Kolwezi, Province du Lualaba',
  officeHours: 'Lundi – Vendredi : 08h00 – 16h00 · Samedi : permanence technique',
  officePhone: '+243 97 000 42 10',
  officeEmail: 'contact@mines-geologie-lualaba.cd',
  copyrightText: '© 2026 Division Provinciale des Mines et Géologie du Lualaba · Kolwezi, RDC',
};

export const PRODUCTION_STATS: ProductionStat[] = [
  { year: '2021', cuivreKt: 1320, cobaltKt: 88.4, manganeseKt: 42.0, artisanalPercent: 11.4 },
  { year: '2022', cuivreKt: 1585, cobaltKt: 104.2, manganeseKt: 56.5, artisanalPercent: 10.2 },
  { year: '2023', cuivreKt: 1840, cobaltKt: 119.8, manganeseKt: 68.2, artisanalPercent: 9.6 },
  { year: '2024', cuivreKt: 2115, cobaltKt: 134.5, manganeseKt: 79.4, artisanalPercent: 8.9 },
  { year: '2025', cuivreKt: 2340, cobaltKt: 146.0, manganeseKt: 91.8, artisanalPercent: 8.4 },
];

export const MINING_SITES: MiningSiteRecord[] = [
  {
    id: 'site-01',
    permitCode: 'PE-13054',
    permitType: 'PE',
    siteName: 'Gisement de Kamoto-Kov & Écaille de Kolwezi',
    operator: 'Kamoto Copper Company (KCC)',
    territory: 'Kolwezi',
    primarySubstance: 'Cuivre (Cu)',
    secondarySubstance: 'Cobalt (Co)',
    annualProductionTonnes: 218400,
    gradePercent: 3.45,
    status: 'En exploitation',
    coordinates: '10°43′18″S 25°25′42″E',
    geologicalFormation: 'Groupe des Mines (R-2) · Formations SDB & RSC',
    lastInspectionDate: '18 nov. 2026',
    summary: 'Exploitation souterraine et à ciel ouvert dans les écailles dolomitiques minéralisées du Supergroupe du Katanga. Suivi piézométrique et contrôle environnemental trimestriel validés par la Division Provinciale.',
  },
  {
    id: 'site-02',
    permitCode: 'PE-12082',
    permitType: 'PE',
    siteName: 'Polygone Cupro-Cobaltifère de Mutanda',
    operator: 'Mutanda Mining (MUMI)',
    territory: 'Mutshatsha',
    primarySubstance: 'Cuivre (Cu)',
    secondarySubstance: 'Cobalt (Co)',
    annualProductionTonnes: 164200,
    gradePercent: 2.82,
    status: 'En exploitation',
    coordinates: '10°47′10″S 25°48′15″E',
    geologicalFormation: 'Série des Mines · Brèches de RAT Lilas & Dolomies Stratifiées',
    lastInspectionDate: '24 nov. 2026',
    summary: 'Complexe hydrométallurgique majeur situé sur le flanc oriental du district minier de Kolwezi-Mutshatsha. Données de production et rejets contrôlés conformément au Code Minier révisé.',
  },
  {
    id: 'site-03',
    permitCode: 'PE-05419',
    permitType: 'PE',
    siteName: 'Concession de Tenke-Fungurume (Secteur Ouest)',
    operator: 'Tenke Fungurume Mining (TFM)',
    territory: 'Lubudi',
    primarySubstance: 'Cuivre (Cu)',
    secondarySubstance: 'Cobalt (Co)',
    annualProductionTonnes: 342800,
    gradePercent: 3.18,
    status: 'En exploitation',
    coordinates: '10°36′50″S 26°09′24″E',
    geologicalFormation: 'Supergroupe du Katanga · Faciès CMN & SD',
    lastInspectionDate: '02 déc. 2026',
    summary: 'Un des ensembles minéralisés les plus vastes de l’arc katangais, s’étendant sur le territoire de Lubudi avec unités de lixiviation et contrôle géotechnique des talus.',
  },
  {
    id: 'site-04',
    permitCode: 'PE-09821',
    permitType: 'PE',
    siteName: 'Gisement de Manganèse de Kisenge',
    operator: 'Entreprise Minière de Kisenge Manganèse',
    territory: 'Dilolo',
    primarySubstance: 'Manganèse (Mn)',
    annualProductionTonnes: 91800,
    gradePercent: 44.60,
    status: 'En exploitation',
    coordinates: '10°42′04″S 23°10′51″E',
    geologicalFormation: 'Complexe Métamorphique de Kisenge · Oxydes supergènes',
    lastInspectionDate: '14 nov. 2026',
    summary: 'Exploitation stratégique de minerai de manganèse à haute teneur dans l’ouest du Lualaba, connectée au corridor ferroviaire de Dilolo.',
  },
  {
    id: 'site-05',
    permitCode: 'PE-14210',
    permitType: 'PE',
    siteName: 'Complexe Kamoa-Kakula (Bassin Occidental)',
    operator: 'Kamoa Copper SA',
    territory: 'Mutshatsha',
    primarySubstance: 'Cuivre (Cu)',
    annualProductionTonnes: 438500,
    gradePercent: 5.12,
    status: 'En exploitation',
    coordinates: '10°46′30″S 25°14′11″E',
    geologicalFormation: 'Grand Conglomérat (Ng 1.1) · Siltites minéralisées à chalcocite',
    lastInspectionDate: '29 nov. 2026',
    summary: 'Gisement stratiforme à très haute teneur logé à la base du Nguba. Intègre des infrastructures hydroélectriques et fonderie blister sous supervision provinciale.',
  },
  {
    id: 'site-06',
    permitCode: 'ZEA-0412',
    permitType: 'ZEA',
    siteName: 'Zone d’Exploitation Artisanale de Kasulo',
    operator: 'Coopératives Minières Encadrées (SAEMAPE)',
    territory: 'Kolwezi',
    primarySubstance: 'Cobalt (Co)',
    secondarySubstance: 'Cuivre (Cu)',
    annualProductionTonnes: 14600,
    gradePercent: 1.95,
    status: 'Encadrement artisanal',
    coordinates: '10°41′55″S 25°28′09″E',
    geologicalFormation: 'Altérites oxydées supergènes sur R-2',
    lastInspectionDate: '01 déc. 2026',
    summary: 'Périmètre strictement délimité et sécurisé par la Division Provinciale pour l’encadrement, la traçabilité des lots artisanaux et la prévention des éboulements.',
  },
  {
    id: 'site-07',
    permitCode: 'PR-15608',
    permitType: 'PR',
    siteName: 'Bloc d’Exploration Aurifère de Lulua-Nord',
    operator: 'Lualaba GeoResources SARL',
    territory: 'Kapanga',
    primarySubstance: 'Or (Au)',
    annualProductionTonnes: 1250,
    gradePercent: 2.15,
    status: 'Exploration active',
    coordinates: '08°22′14″S 22°35′08″E',
    geologicalFormation: 'Socle Kibarien-Kasaien · Veines de quartz aurifères',
    lastInspectionDate: '09 nov. 2026',
    summary: 'Campagne de sondages carottés et géochimie de sol sur 3 800 m linéaires destinée à certifier les ressources inférées du nord-ouest provincial.',
  },
  {
    id: 'site-08',
    permitCode: 'PEPM-0891',
    permitType: 'PEPM',
    siteName: 'Périmètre Stannifère de Busanga-Sud',
    operator: 'Société Minière de Sandoa-Est',
    territory: 'Sandoa',
    primarySubstance: 'Cassitérite (Sn)',
    annualProductionTonnes: 6420,
    gradePercent: 62.40,
    status: 'En exploitation',
    coordinates: '09°41′12″S 23°56′40″E',
    geologicalFormation: 'Pegmatites stannifères de la ceinture Kibarienne',
    lastInspectionDate: '19 nov. 2026',
    summary: 'Exploitation de petite mine de cassitérite avec certification de traçabilité ITSCI et contrôle gravimétrique des concentrés.',
  },
];

export const GEOLOGICAL_REPORTS: GeologicalReport[] = [
  {
    id: 'rep-01',
    accessionCode: 'DPMG-LUB-2026-041',
    title: 'Log Stratigraphique et Lithologie Minéralisée du Bassin de Kolwezi',
    subtitle: 'Coupe structurale transversale SO–NE et corrélation des écailles R-2 (RAT, RSC, SDB, CMN)',
    category: 'Stratigraphie',
    territory: 'Kolwezi',
    publishedDate: 'Novembre 2026',
    authorUnit: 'Service Géologique Provincial · Cellule Cartographie',
    pages: 68,
    scale: '1 : 10 000',
    abstract:
      'Synthèse officielle des campagnes de sondages carottés et levés de terrain conduits sur la séquence classique de Kolwezi. Le document établit la géométrie précise des écailles chevauchantes du Groupe des Mines (R-2) et caractérise les horizons dolomitiques porteurs de chalcosine, bornite et hétérogénite.',
    keyFindings: [
      'Continuité latérale confirmée de l’horizon SDB (Orebody Supérieur) sur 4,2 km avec une puissance moyenne de 12 à 18 m.',
      'Recommandation d’une campagne complémentaire de 3 800 m de sondages sur maille resserrée pour passer en réserves prouvées.',
      'Cartographie des zones de fracturation karstique affectant le CMN (R-2.3) afin d’optimiser l’exhaure minière.',
    ],
    formationsCovered: ['RAT Lilas (R-1)', 'D.Strat & RSF (R-2.1)', 'RSC Roches Siliceuses Cellulaires', 'SDB & SD (R-2.2)', 'CMN (R-2.3)'],
    coverAccent: 'blue',
  },
  {
    id: 'rep-02',
    accessionCode: 'DPMG-LUB-2026-038',
    title: 'Inventaire des Gîtes Cupro-Cobaltifères du Corridor Mutshatsha–Lubudi',
    subtitle: 'Évaluation des teneurs de coupure, minéralogie des oxydes et potentiel sulfuré profond',
    category: 'Gîtes Cupro-Cobaltifères',
    territory: 'Mutshatsha',
    publishedDate: 'Octobre 2026',
    authorUnit: 'Bureau Provincial des Ressources Minérales',
    pages: 94,
    scale: '1 : 25 000',
    abstract:
      'Rapport technique consolidant les données d’exploration déclarées par les titulaires de Permis de Recherches (PR) et Permis d’Exploitation (PE) entre Mutshatsha et Lubudi. Met en évidence la transition géochimique entre la zone oxydée supergène et la minéralisation sulfurée primaire du Nguba.',
    keyFindings: [
      'Identification de trois anomalies géochimiques Cu-Co non encore forées en bordure sud de l’anticlinal de Kakula.',
      'Teneur moyenne pondérée du cuivre sulfuré évaluée à 3,94 % sur les 14 principaux profils analysés.',
      'Standardisation du protocole d’échantillonnage et de conservation des carottes de sondage à la carothèque de Kolwezi.',
    ],
    formationsCovered: ['Grand Conglomérat (Ng 1.1)', 'Groupe de Roan (R-2)', 'Mwashya Inférieur (R-4)'],
    coverAccent: 'gold',
  },
  {
    id: 'rep-03',
    accessionCode: 'DPMG-LUB-2026-029',
    title: 'Atlas Hydrogéologique et Stabilité des Talus Miniers au Lualaba',
    subtitle: 'Suivi piézométrique des nappes karstiques et prévention des risques géotechniques',
    category: 'Hydrogéologie',
    territory: 'Province du Lualaba',
    publishedDate: 'Septembre 2026',
    authorUnit: 'Inspection Technique & Environnement Minier',
    pages: 52,
    scale: '1 : 50 000',
    abstract:
      'Analyse pluriannuelle des rabattements de nappes dans les carrières à ciel ouvert et des pressions interstitielles durant la saison des pluies. Définit les seuils d’alerte géotechnique obligatoires pour les opérateurs industriels et les Zones d’Exploitation Artisanale.',
    keyFindings: [
      'Mise en place de 28 piézomètres de référence sur le pourtour de l’agglomération minière de Kolwezi.',
      'Modélisation des écoulements souterrains dans les dolomies fracturées du CMN et recommandations de drainage.',
      'Directives obligatoires de soutènement et de pente maximale de talus à 38° dans les formations altérées.',
    ],
    formationsCovered: ['Dolomies Karstifiées CMN', 'Altérites Supergènes', 'Alluvions de la Lualaba'],
    coverAccent: 'red',
  },
  {
    id: 'rep-04',
    accessionCode: 'DPMG-LUB-2026-019',
    title: 'Synthèse Structurale de la Ceinture Manganésifère et Stannifère Ouest',
    subtitle: 'Territoires de Dilolo, Kapanga et Sandoa : potentiel de diversification minérale',
    category: 'Cartographie Structurale',
    territory: 'Dilolo',
    publishedDate: 'Juillet 2026',
    authorUnit: 'Division Géologie & Cartographie de Base',
    pages: 81,
    scale: '1 : 100 000',
    abstract:
      'Étude destinée à promouvoir la diversification minière hors de l’arc cupro-cobaltifère. Cartographie les gisements de manganèse de Kisenge et les ceintures pegmatitiques stannifères et aurifères du socle ouest du Lualaba.',
    keyFindings: [
      'Réévaluation à la hausse de +18 % des réserves probables de manganèse haute teneur dans le secteur Kisenge-Est.',
      'Délimitation de six couloirs favorables à la cassitérite et aux minéraux critiques associés dans Sandoa.',
      'Recommandation de levés aéromagnétiques haute résolution pour la couverture du territoire de Kapanga.',
    ],
    formationsCovered: ['Complexe de Kisenge', 'Chaîne Kibarienne', 'Couverture du Kalahari'],
    coverAccent: 'blue',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-01',
    title: 'Campagne de vérification stratigraphique et structurale sur le bassin de Kolwezi',
    kicker: 'Mission de terrain · Stratigraphie',
    publishedDate: '02 décembre 2026',
    dateLabel: '02 DÉC.',
    territory: 'Kolwezi',
    readTime: '4 min de lecture',
    featured: true,
    visualTheme: 'stratigraphy',
    imageUrl: '/assets/aistudio/IMG_0063_a6b00b05.jpeg',
    images: [
      '/assets/aistudio/IMG_0063_a6b00b05.jpeg',
      '/src/assets/images/news_kolwezi_drilling_1796440060986.jpg',
      '/src/assets/images/news_cadastre_maps_1796440062523.jpg',
    ],
    excerpt:
      'Les géologues et inspecteurs de la Division Provinciale des Mines du Lualaba ont achevé le contrôle des logs stratigraphiques et des coupes structurales transversales SO-NE sur les périmètres prioritaires de Kolwezi.',
    content: [
      'Sous la conduite technique des services géologiques provinciaux basés à Kolwezi, une mission mixte d’inspection et de corrélation stratigraphique s’est déployée durant dix jours sur les chantiers d’exploration et d’exploitation du Groupe des Mines (R-2).',
      'L’examen conjoint des coupes structurales transversales SO–NE et des logs lithologiques a permis de valider la conformité des programmes de sondage carotté (maille resserrée sur 3 800 mètres) ainsi que le respect strict des normes de sécurité géotechnique.',
      'La Division Provinciale rappelle que toutes les données brutes de carottage et les rapports d’avancement trimestriels doivent être déposés à la Carothèque Provinciale afin d’actualiser la carte géologique officielle du Lualaba.',
    ],
  },
  {
    id: 'news-02',
    title: 'Renforcement du contrôle de traçabilité dans les Zones d’Exploitation Artisanale',
    kicker: 'Régulation · Encadrement artisanal',
    publishedDate: '27 novembre 2026',
    dateLabel: '27 NOV.',
    territory: 'Kolwezi',
    readTime: '3 min de lecture',
    visualTheme: 'artisanal',
    imageUrl: '/src/assets/images/news_artisanal_traceability_1796440061153.jpg',
    images: [
      '/src/assets/images/news_artisanal_traceability_1796440061153.jpg',
      '/src/assets/images/news_kolwezi_drilling_1796440060986.jpg',
      '/assets/aistudio/IMG_0063_a6b00b05.jpeg',
    ],
    excerpt:
      'Nouveau protocole de scellement numérique et de pesée contradictoire aux postes de contrôle de Kasulo et Kamilombe en collaboration avec le SAEMAPE.',
    content: [
      'Dans le cadre de l’assainissement de la chaîne d’approvisionnement des minerais critiques, la Division Provinciale des Mines du Lualaba déploie de nouveaux bordereaux de traçabilité sécurisés pour les coopératives agréées.',
      'Chaque lot de cobalt et de cuivre issu des ZEA fait l’objet d’une vérification d’origine, d’un contrôle radiamétrique et d’une saisie centralisée dans le registre provincial.',
    ],
  },
  {
    id: 'news-03',
    title: 'Publication du bilan minier T3 2026 : hausse de 10,6 % de la production cuprifère',
    kicker: 'Statistiques · Production',
    publishedDate: '19 novembre 2026',
    dateLabel: '19 NOV.',
    territory: 'Mutshatsha',
    readTime: '5 min de lecture',
    visualTheme: 'laboratory',
    imageUrl: '/src/assets/images/news_laboratory_copper_1796440060108.jpg',
    images: [
      '/src/assets/images/news_laboratory_copper_1796440060108.jpg',
      '/src/assets/images/news_kolwezi_drilling_1796440060986.jpg',
      '/src/assets/images/news_cadastre_maps_1796440062523.jpg',
    ],
    excerpt:
      'Les données consolidées des unités industrielles de Kolwezi, Mutshatsha et Lubudi confirment la progression soutenue des exportations de cathodes et concentrés.',
    content: [
      'La cellule statistique de la Division Provinciale publie ce mois-ci le consolidé des déclarations de production minière. Le Lualaba maintient sa place de pôle cuprifère et cobaltifère majeur de la République Démocratique du Congo.',
      'Cette progression s’accompagne d’un suivi accru du taux de transformation locale et de la conformité des redevances minières provinciales.',
    ],
  },
  {
    id: 'news-04',
    title: 'Modernisation du Guichet Unique de dépôt des rapports techniques annuels',
    kicker: 'Administration · Cadastre',
    publishedDate: '11 novembre 2026',
    dateLabel: '11 NOV.',
    territory: 'Lubudi',
    readTime: '3 min de lecture',
    visualTheme: 'cadastre',
    imageUrl: '/src/assets/images/news_cadastre_maps_1796440062523.jpg',
    images: [
      '/src/assets/images/news_cadastre_maps_1796440062523.jpg',
      '/assets/aistudio/IMG_0063_a6b00b05.jpeg',
      '/src/assets/images/news_laboratory_copper_1796440060108.jpg',
    ],
    excerpt:
      'Les titulaires de droits miniers disposent désormais d’un format normalisé pour la transmission des plans de réhabilitation environnementale et fiches de sondage.',
    content: [
      'Afin d’accélérer le traitement des dossiers techniques soumis par les opérateurs miniers, la Division Provinciale met en place des gabarits normalisés accessibles depuis le kiosque numérique.',
      'Les réunions d’orientation technique se tiennent chaque mardi au siège provincial de Kolwezi.',
    ],
  },
  {
    id: 'news-05',
    title: 'Mission d’évaluation du potentiel manganésifère et ferroviaire à Dilolo',
    kicker: 'Prospection · Diversification',
    publishedDate: '04 novembre 2026',
    dateLabel: '04 NOV.',
    territory: 'Dilolo',
    readTime: '4 min de lecture',
    visualTheme: 'inspection',
    imageUrl: '/src/assets/images/news_dilolo_manganese_1796440060674.jpg',
    images: [
      '/src/assets/images/news_dilolo_manganese_1796440060674.jpg',
      '/src/assets/images/news_cadastre_maps_1796440062523.jpg',
      '/src/assets/images/news_artisanal_traceability_1796440061153.jpg',
    ],
    excerpt:
      'Inspection géologique le long du corridor de Kisenge–Dilolo pour appuyer la relance structurée des gisements d’oxydes de manganèse.',
    content: [
      'Une équipe d’ingénieurs des mines et de géologues s’est rendue dans le territoire de Dilolo pour actualiser l’état des chantiers et vérifier les infrastructures de stockage minier.',
      'Les échantillons prélevés confirment des teneurs moyennes supérieures à 44 % Mn sur les fronts actifs.',
    ],
  },
];

export const AGENDA_EVENTS: AgendaEvent[] = [
  {
    id: 'evt-01',
    day: '12',
    month: 'DÉC.',
    isoDate: '20261212',
    title: 'Commission Provinciale de Validation des Rapports Géologiques',
    type: 'Commission Technique',
    location: 'Siège de la Division · Salle R-2, Kolwezi',
    time: '09h30 – 13h00',
    description: 'Examen trimestriel des rapports d’exploration (PR) et validation des logs stratigraphiques soumis par les bureaux d’études agréés.',
    referenceCode: 'AVIS-COM-2026-12',
    rsvpEnabled: true,
  },
  {
    id: 'evt-02',
    day: '18',
    month: 'DÉC.',
    isoDate: '20261218',
    title: 'Atelier sur la Sécurité Géotechnique et Exhaure en Saison des Pluies',
    type: 'Atelier Géologique',
    location: 'Centre Technique Minier, Kolwezi',
    time: '10h00 – 15h30',
    description: 'Séance technique obligatoire pour les directeurs de carrières, responsables HSE et chefs de chantiers artisanaux encadrés.',
    referenceCode: 'ATELIER-HSE-2026-08',
    rsvpEnabled: true,
  },
  {
    id: 'evt-03',
    day: '09',
    month: 'JAN.',
    isoDate: '20270109',
    title: 'Date limite de dépôt des Déclarations Annuelles de Production 2026',
    type: 'Avis Réglementaire',
    location: 'Guichet de la Division Provinciale · Kolwezi',
    time: '08h00 – 16h00',
    description: 'Clôture réglementaire de la collecte des bilans annuels de production, teneurs et exportations pour tous les titulaires PE et PEPM.',
    referenceCode: 'AVIS-REG-2027-01',
    rsvpEnabled: true,
  },
  {
    id: 'evt-04',
    day: '22',
    month: 'JAN.',
    isoDate: '20270122',
    title: 'Tournée d’Inspection Conjointe : Secteur Mutshatsha & Lubudi',
    type: 'Inspection Provinciale',
    location: 'Territoires de Mutshatsha et Lubudi',
    time: '07h30 – 17h00',
    description: 'Contrôle des bornes cadastrales, vérification de l’étalonnage des ponts-bascules et contrôle environnemental des bassins de rejets.',
    referenceCode: 'INSP-DPMG-2027-03',
    rsvpEnabled: false,
  },
];

export const TERRITORIES: TerritoryProfile[] = [
  {
    name: 'Kolwezi',
    capital: 'Ville de Kolwezi (Chef-lieu)',
    activePermits: 42,
    dominantMinerals: 'Cuivre, Cobalt',
    geologicalNote: 'Écailles chevauchantes du Groupe des Mines (R-2) · Bassin historique de Kolwezi',
    coordinates: { x: 262, y: 178 },
  },
  {
    name: 'Mutshatsha',
    capital: 'Mutshatsha',
    activePermits: 31,
    dominantMinerals: 'Cuivre, Cobalt',
    geologicalNote: 'Transition Roan / Nguba (Kamoa-Kakula, Mutanda) à très haute teneur sulfurée',
    coordinates: { x: 215, y: 192 },
  },
  {
    name: 'Lubudi',
    capital: 'Lubudi',
    activePermits: 24,
    dominantMinerals: 'Cuivre, Cobalt, Calcaire',
    geologicalNote: 'Prolongement oriental de l’arc katangais et formations carbonatées',
    coordinates: { x: 305, y: 158 },
  },
  {
    name: 'Dilolo',
    capital: 'Dilolo',
    activePermits: 14,
    dominantMinerals: 'Manganèse, Or',
    geologicalNote: 'Complexe métamorphique de Kisenge · Corridor manganésifère occidental',
    coordinates: { x: 88, y: 185 },
  },
  {
    name: 'Sandoa',
    capital: 'Sandoa',
    activePermits: 11,
    dominantMinerals: 'Cassitérite, Or',
    geologicalNote: 'Ceinture pegmatitique Kibarienne et alluvions stannifères',
    coordinates: { x: 146, y: 120 },
  },
  {
    name: 'Kapanga',
    capital: 'Kapanga',
    activePermits: 8,
    dominantMinerals: 'Or, Diamant, Indices Cu',
    geologicalNote: 'Socle granitique ancien et couverture sableuse du Kalahari',
    coordinates: { x: 122, y: 58 },
  },
];
