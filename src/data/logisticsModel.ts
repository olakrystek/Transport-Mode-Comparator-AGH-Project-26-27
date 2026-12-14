export type TransportModeId = 'road' | 'rail' | 'sea' | 'air';

export type RouteId =
  | 'warsaw-barcelona'
  | 'warsaw-istanbul'
  | 'warsaw-shanghai'
  | 'madrid-warsaw';

export interface ModeParameters {
  mainKm: number;
  deliveryKm: number;
  speedKmh: number;
  ratePerTkm: number;
  fixedCostEur: number;
  handlingHours: number;
  weeklyDepartures: number;
  maxWeightTons: number;
}

export interface ModeMeta {
  id: TransportModeId;
  name: string;
  color: string;
  darkColor: string;
  barClass: string;
  fadedBarClass: string;
  textClass: string;
}

export interface RouteHubQueries {
  originName: string;
  originQuery: string;
  destinationName: string;
  destinationQuery: string;
  railHubName: string;
  railHubQuery: string;
  seaPortOriginName: string;
  seaPortOriginQuery: string;
  seaPortDestName: string;
  seaPortDestQuery: string;
  supportsDrivingRoute: boolean;
}

export interface RouteDefinition {
  id: RouteId;
  label: string;
  corridorDescription: string;
  hubs: RouteHubQueries;
  defaultModes: Record<TransportModeId, ModeParameters>;
}

export interface TestScenario {
  id: string;
  label: string;
  weightTons: number;
  maxDays: number;
  budgetEur: number;
  minDepartures: number;
  weights: {
    cost: number;
    time: number;
    availability: number;
  };
}

export interface BibliographySource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  note: string;
}

export const MODE_ORDER: TransportModeId[] = ['road', 'rail', 'sea', 'air'];

export const MODE_META: Record<TransportModeId, ModeMeta> = {
  road: {
    id: 'road',
    name: 'Drogowy',
    color: '#0D9488',
    darkColor: '#2DD4BF',
    barClass: 'bg-teal-600 dark:bg-teal-500',
    fadedBarClass: 'bg-teal-200 dark:bg-teal-900/50',
    textClass: 'text-teal-700 dark:text-teal-400',
  },
  rail: {
    id: 'rail',
    name: 'Kolejowy',
    color: '#16A34A',
    darkColor: '#4ADE80',
    barClass: 'bg-emerald-600 dark:bg-emerald-500',
    fadedBarClass: 'bg-emerald-200 dark:bg-emerald-900/50',
    textClass: 'text-emerald-700 dark:text-emerald-400',
  },
  sea: {
    id: 'sea',
    name: 'Morski',
    color: '#6366F1',
    darkColor: '#818CF8',
    barClass: 'bg-indigo-600 dark:bg-indigo-400',
    fadedBarClass: 'bg-indigo-200 dark:bg-indigo-900/50',
    textClass: 'text-indigo-700 dark:text-indigo-400',
  },
  air: {
    id: 'air',
    name: 'Lotniczy',
    color: '#D97706',
    darkColor: '#FBBF24',
    barClass: 'bg-amber-600 dark:bg-amber-400',
    fadedBarClass: 'bg-amber-200 dark:bg-amber-900/50',
    textClass: 'text-amber-700 dark:text-amber-400',
  },
};

export const ROUTES: Record<RouteId, RouteDefinition> = {
  'warsaw-barcelona': {
    id: 'warsaw-barcelona',
    label: 'Warszawa → Barcelona',
    corridorDescription: 'Korytarz zachodnioeuropejski (UE)',
    hubs: {
      originName: 'Warszawa',
      originQuery: 'Warsaw, Poland',
      destinationName: 'Barcelona',
      destinationQuery: 'Barcelona, Spain',
      railHubName: 'Lyon (korytarz kolejowy)',
      railHubQuery: 'Lyon, France',
      seaPortOriginName: 'Port Gdańsk',
      seaPortOriginQuery: 'Port of Gdansk, Poland',
      seaPortDestName: 'Port Barcelona',
      seaPortDestQuery: 'Port of Barcelona, Spain',
      supportsDrivingRoute: true,
    },
    defaultModes: {
      road: {
        mainKm: 2850,
        deliveryKm: 0,
        speedKmh: 45,
        ratePerTkm: 0.1,
        fixedCostEur: 180,
        handlingHours: 4,
        weeklyDepartures: 14,
        maxWeightTons: 24,
      },
      rail: {
        mainKm: 2700,
        deliveryKm: 180,
        speedKmh: 35,
        ratePerTkm: 0.055,
        fixedCostEur: 500,
        handlingHours: 24,
        weeklyDepartures: 4,
        maxWeightTons: 60,
      },
      sea: {
        mainKm: 4200,
        deliveryKm: 300,
        speedKmh: 28,
        ratePerTkm: 0.025,
        fixedCostEur: 700,
        handlingHours: 48,
        weeklyDepartures: 2,
        maxWeightTons: 100,
      },
      air: {
        mainKm: 1900,
        deliveryKm: 90,
        speedKmh: 650,
        ratePerTkm: 0.85,
        fixedCostEur: 450,
        handlingHours: 16,
        weeklyDepartures: 14,
        maxWeightTons: 15,
      },
    },
  },
  'warsaw-istanbul': {
    id: 'warsaw-istanbul',
    label: 'Warszawa → Stambuł',
    corridorDescription: 'Korytarz południowo-wschodni (Polska – Turcja)',
    hubs: {
      originName: 'Warszawa',
      originQuery: 'Warsaw, Poland',
      destinationName: 'Stambuł',
      destinationQuery: 'Istanbul, Turkey',
      railHubName: 'Sofia (korytarz kolejowy)',
      railHubQuery: 'Sofia, Bulgaria',
      seaPortOriginName: 'Port Konstanca',
      seaPortOriginQuery: 'Port of Constanta, Romania',
      seaPortDestName: 'Port Ambarlı (Stambuł)',
      seaPortDestQuery: 'Ambarli Port, Istanbul, Turkey',
      supportsDrivingRoute: true,
    },
    defaultModes: {
      road: {
        mainKm: 1850,
        deliveryKm: 0,
        speedKmh: 42,
        ratePerTkm: 0.11,
        fixedCostEur: 260,
        handlingHours: 10,
        weeklyDepartures: 10,
        maxWeightTons: 24,
      },
      rail: {
        mainKm: 1980,
        deliveryKm: 140,
        speedKmh: 32,
        ratePerTkm: 0.06,
        fixedCostEur: 520,
        handlingHours: 28,
        weeklyDepartures: 3,
        maxWeightTons: 60,
      },
      sea: {
        mainKm: 2450,
        deliveryKm: 380,
        speedKmh: 26,
        ratePerTkm: 0.03,
        fixedCostEur: 680,
        handlingHours: 48,
        weeklyDepartures: 2,
        maxWeightTons: 100,
      },
      air: {
        mainKm: 1420,
        deliveryKm: 80,
        speedKmh: 650,
        ratePerTkm: 0.78,
        fixedCostEur: 420,
        handlingHours: 16,
        weeklyDepartures: 14,
        maxWeightTons: 15,
      },
    },
  },
  'warsaw-shanghai': {
    id: 'warsaw-shanghai',
    label: 'Warszawa → Szanghaj',
    corridorDescription: 'Korytarz interkontynentalny (Europa – Azja Wschodnia)',
    hubs: {
      originName: 'Warszawa',
      originQuery: 'Warsaw, Poland',
      destinationName: 'Szanghaj',
      destinationQuery: 'Shanghai, China',
      railHubName: 'Małaszewicze (terminal)',
      railHubQuery: 'Malaszewicze, Poland',
      seaPortOriginName: 'Port Gdańsk',
      seaPortOriginQuery: 'Port of Gdansk, Poland',
      seaPortDestName: 'Port Said (Kanał Sueski)',
      seaPortDestQuery: 'Port Said, Egypt',
      supportsDrivingRoute: false,
    },
    defaultModes: {
      road: {
        mainKm: 9200,
        deliveryKm: 0,
        speedKmh: 34,
        ratePerTkm: 0.115,
        fixedCostEur: 920,
        handlingHours: 36,
        weeklyDepartures: 3,
        maxWeightTons: 22,
      },
      rail: {
        mainKm: 10200,
        deliveryKm: 180,
        speedKmh: 28,
        ratePerTkm: 0.042,
        fixedCostEur: 650,
        handlingHours: 48,
        weeklyDepartures: 5,
        maxWeightTons: 60,
      },
      sea: {
        mainKm: 19500,
        deliveryKm: 340,
        speedKmh: 24,
        ratePerTkm: 0.01,
        fixedCostEur: 750,
        handlingHours: 72,
        weeklyDepartures: 3,
        maxWeightTons: 100,
      },
      air: {
        mainKm: 8050,
        deliveryKm: 110,
        speedKmh: 760,
        ratePerTkm: 0.29,
        fixedCostEur: 680,
        handlingHours: 24,
        weeklyDepartures: 10,
        maxWeightTons: 18,
      },
    },
  },
  'madrid-warsaw': {
    id: 'madrid-warsaw',
    label: 'Madryt → Warszawa',
    corridorDescription: 'Korytarz kontynentalny (Hiszpania – Polska)',
    hubs: {
      originName: 'Madryt',
      originQuery: 'Madrid, Spain',
      destinationName: 'Warszawa',
      destinationQuery: 'Warsaw, Poland',
      railHubName: 'Duisburg (terminal intermodalny)',
      railHubQuery: 'Duisburg, Germany',
      seaPortOriginName: 'Port Bilbao',
      seaPortOriginQuery: 'Port of Bilbao, Spain',
      seaPortDestName: 'Port Gdańsk',
      seaPortDestQuery: 'Port of Gdansk, Poland',
      supportsDrivingRoute: true,
    },
    defaultModes: {
      road: {
        mainKm: 2900,
        deliveryKm: 0,
        speedKmh: 45,
        ratePerTkm: 0.09,
        fixedCostEur: 190,
        handlingHours: 4,
        weeklyDepartures: 14,
        maxWeightTons: 24,
      },
      rail: {
        mainKm: 2850,
        deliveryKm: 210,
        speedKmh: 32,
        ratePerTkm: 0.052,
        fixedCostEur: 510,
        handlingHours: 28,
        weeklyDepartures: 4,
        maxWeightTons: 60,
      },
      sea: {
        mainKm: 4100,
        deliveryKm: 720,
        speedKmh: 26,
        ratePerTkm: 0.022,
        fixedCostEur: 640,
        handlingHours: 54,
        weeklyDepartures: 2,
        maxWeightTons: 100,
      },
      air: {
        mainKm: 2280,
        deliveryKm: 90,
        speedKmh: 680,
        ratePerTkm: 0.39,
        fixedCostEur: 520,
        handlingHours: 16,
        weeklyDepartures: 12,
        maxWeightTons: 15,
      },
    },
  },
};

export const TEST_SCENARIOS: TestScenario[] = [
  {
    id: 'base',
    label: 'Bazowy',
    weightTons: 10,
    maxDays: 14,
    budgetEur: 0,
    minDepartures: 2,
    weights: { cost: 45, time: 35, availability: 20 },
  },
  {
    id: 'urgent',
    label: 'Pilny',
    weightTons: 2,
    maxDays: 3,
    budgetEur: 0,
    minDepartures: 5,
    weights: { cost: 20, time: 66, availability: 14 },
  },
  {
    id: 'economic',
    label: 'Ekonomiczny',
    weightTons: 18,
    maxDays: 25,
    budgetEur: 3500,
    minDepartures: 1,
    weights: { cost: 65, time: 20, availability: 15 },
  },
  {
    id: 'availability',
    label: 'Dostępność',
    weightTons: 8,
    maxDays: 10,
    budgetEur: 0,
    minDepartures: 10,
    weights: { cost: 25, time: 25, availability: 50 },
  },
];

export const BIBLIOGRAPHY_SOURCES: BibliographySource[] = [
  {
    id: 'fbx',
    title: 'Freightos Baltic Index (FBX) — Global Container Pricing Index',
    publisher: 'Freightos Terminal',
    url: 'https://www.freightos.com/enterprise/terminal/freightos-baltic-index-global-container-pricing-index/',
    note: 'Globalne indeksy stawek kontenerowych FCL pomiędzy Azją a Europą.',
  },
  {
    id: 'drewry',
    title: 'World Container Index (WCI)',
    publisher: 'Drewry Maritime Research',
    url: 'https://www.drewry.co.uk/WCI?redirected=1',
    note: 'Tygodniowe zestawienia stawek spot dla relacji morskich.',
  },
  {
    id: 'searates',
    title: 'Multi-Modal Freight Rate & Transit Time Calculator',
    publisher: 'SeaRates (DP World)',
    url: 'https://www.searates.com/freight-rate-calculator/',
    note: 'Szacowanie odległości multimodalnych, czasów przeładunku i kosztów dowozu.',
  },
  {
    id: 'transeu',
    title: 'Indeksy stawek i podaży transportu drogowego',
    publisher: 'Trans.eu',
    url: 'https://www.trans.eu/pl/',
    note: 'Stawki w transporcie drogowym FTL/LTL oraz dostępność taboru w UE.',
  },
  {
    id: 'eurostat',
    title: 'Transport Statistics Database',
    publisher: 'Eurostat (Komisja Europejska)',
    url: 'https://ec.europa.eu/eurostat/web/transport',
    note: 'Dane o strukturze przewozów międzynarodowych i infrastrukturze.',
  },
  {
    id: 'gus',
    title: 'Transport i łączność — opracowania statystyczne',
    publisher: 'Główny Urząd Statystyczny (GUS)',
    url: 'https://stat.gov.pl/obszary-tematyczne/transport-i-lacznosc/',
    note: 'Krajowe przewozy intermodalne, terminale kolejowe i porty morskie.',
  },
];
