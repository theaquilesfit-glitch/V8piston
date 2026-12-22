'use client';

import { useMemo, useRef, useState } from 'react';
import BrandLogo from '@/components/BrandLogo';

export interface Vehicle {
  id?: string | number;
  title?: string | null;
  kind?: 'coche' | 'pieza' | string | null;
  part_type?: string | null;
  part_subtype?: string | null;
  oem_code?: string | null;
  license_plate?: string | null;
  country?: string | null;
  created_at?: string | number | null;
  brand: string;
  model: string;
  manufacturing_years?: string | null;
  engines?: string[] | string | null;
  trims?: string[] | string | null;
  is_classic?: boolean | null;
  chassis_code?: string | null;
  price_eur?: number | null;
  color?: string | null;
  body_type?: string | null;
  mileage_km?: number | null;
  transmission?: string | null;
  condition?: string | null;
  description?: string | null;
  photos?: string[] | null;
  seller_profile?: {
    id: string;
    displayName: string;
    role: 'particular' | 'profesional';
    proSubtype?: 'taller' | 'concesionario' | 'desguace';
    city?: string;
  } | null;
}

interface VehicleCatalogProps {
  vehicles?: Vehicle[];
}

type ProfileRole = 'particular' | 'profesional';
type ProSubtype = 'taller' | 'concesionario' | 'desguace';

interface UserProfile {
  id: string;
  displayName: string;
  role: ProfileRole;
  proSubtype?: ProSubtype;
  passwordHash?: string;
  hasPassword?: boolean;
  taxId?: string;
  phone?: string;
  city?: string;
  addressOrZone?: string;
  specialty?: string;
  bio?: string;
}

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
  status?: 'sent' | 'read';
}

interface ChatConversation {
  id: string;
  contactName: string;
  roleLabel: string;
  online: boolean;
  listingLabel: string;
  listingBadge: string;
  priceLabel?: string;
  unreadCount: number;
  messages: ChatMessage[];
}

type FuelFilter = '' | 'diesel' | 'gasolina';

interface ExploreState {
  q: string;
  kind: '' | 'coche' | 'pieza';
  country: string;
  brand: string;
  yearMin: string;
  priceMax: string;
  sort: 'recientes' | 'precio_asc' | 'precio_desc';
}

interface PowerSpan {
  min: number;
  max: number;
}

interface PriceMarketAdvice {
  low: number;
  average: number;
  high: number;
  comparablesCount: number;
  positioning: string;
  recommendation: string;
}

interface OemKnowledgeEntry {
  oem: string;
  partName: string;
  category: string;
  subtype: string;
  brand: string;
  model: string;
  engine: string;
  avgPrice: number | null;
  seenCount: number;
  updatedAt: string;
}

interface OemLookupResult {
  normalizedOem: string;
  partName: string;
  category: string;
  subtype: string;
  suggestedBrand: string;
  suggestedModel: string;
  suggestedEngine: string;
  estimatedPrice: number | null;
  learnedFromCatalog: boolean;
  seenCount: number;
}

interface PlateVehicleInfo {
  plate: string;
  brand: string;
  model: string;
  trim: string;
  engine: string;
  yearRange: string;
  source: 'catalog' | 'memory' | 'era';
}

interface LearnedModelStat {
  key: string;
  brand: string;
  model: string;
  count: number;
  isNewModel: boolean;
  highStat: boolean;
  lastSeen: string;
}

interface SelectOption {
  value: string;
  label: string;
}

const PREVIOUS_CATALOG_BRANDS = [
  'Peugeot',
  'BMW',
  'Volkswagen',
  'Audi',
  'SEAT',
  'Mercedes-Benz',
  'Renault',
  'Citroën',
  'Toyota',
  'Ford',
  'Opel',
  'Honda',
];

const PART_SUBTYPES_BY_TYPE = {
  'Motor y distribución': [
    'Correa de distribución',
    'Cadena de distribución',
    'Kit de distribución',
    'Bomba de agua',
    'Culata',
    'Junta de culata',
    'Polea / Tensor',
    'Bloque motor y cárter',
    'Pistones / Bielas / Cigüeñal',
    'Árbol de levas / Taqués',
  ],
  'Inyección y combustible': [
    'Inyector',
    'Bomba de combustible / alta presión',
    'Caudalímetro / MAF',
    'Cuerpo de mariposa',
    'Válvula EGR',
    'Rampa / Rail de combustible',
    'Depósito y aforador',
  ],
  'Sobrealimentación y admisión': [
    'Turbocompresor',
    'Intercooler',
    'Colector de admisión',
    'Válvula de descarga / Wastegate',
    'Conductos y manguitos de admisión',
  ],
  Frenos: [
    'Pastillas de freno',
    'Discos de freno',
    'Pinza de freno',
    'Latiguillo de freno',
    'Servofreno / Bomba de freno',
    'Módulo / Sensor ABS',
  ],
  'Suspensión y dirección': [
    'Amortiguador',
    'Muelles / Espiras',
    'Brazo de suspensión',
    'Rótula / Bieleta',
    'Copela / Silentblock',
    'Cremallera y columna de dirección',
    'Bomba / Caja de dirección asistida',
  ],
  'Electricidad y carga': [
    'Alternador',
    'Motor de arranque',
    'Batería',
    'Sensor / Captador',
    'Bobina de encendido',
    'Centralita / ECU / BSI / BCM',
    'Relé / Fusible / Cableado',
    'Interruptor / Conmutador',
  ],
  'Carrocería y visibilidad': [
    'Parachoques delantero / trasero',
    'Capó',
    'Aleta',
    'Puerta',
    'Retrovisor',
    'Luna / Parabrisas / Cristal',
    'Limpiaparabrisas y motor limpia',
    'Rejilla / Moldura / Estribo',
  ],
  Iluminación: [
    'Faro delantero',
    'Piloto trasero',
    'Intermitente / Repetidor',
    'Faro antiniebla',
    'Balastro / Módulo LED o xenón',
    'Luz diurna / Matrícula',
  ],
  'Transmisión y embrague': [
    'Kit de embrague',
    'Volante motor / Bimasa',
    'Caja de cambios',
    'Palier / Árbol de transmisión',
    'Junta homocinética / Guardapolvo',
    'Diferencial / Transfer',
  ],
  'Escape y anticontaminación': [
    'Catalizador',
    'Filtro antipartículas (DPF / FAP)',
    'Sonda lambda / NOx',
    'Silencioso / Tubo de escape',
    'Colector de escape',
    'Depósito / Inyector AdBlue',
  ],
  'Climatización y refrigeración': [
    'Radiador de refrigeración',
    'Compresor de aire acondicionado',
    'Condensador A/A',
    'Termostato',
    'Electroventilador',
    'Evaporador / Calefacción / Resistencia ventilador',
  ],
  'Interior y habitáculo': [
    'Asiento',
    'Volante',
    'Salpicadero / Consola',
    'Elevalunas / Motor elevalunas',
    'Guantera / Moldura interior',
    'Mando / Botonera',
    'Cinturón / Pretensor / Airbag',
    'Tapizado / Panel de puerta',
  ],
} as const;

type PartType = keyof typeof PART_SUBTYPES_BY_TYPE;

const PART_TYPES = Object.keys(PART_SUBTYPES_BY_TYPE) as PartType[];

const MOBILE_DE_BODY_TYPES = [
  'Berlina',
  'Familiar / SW',
  'SUV / Todoterreno',
  'Coupé',
  'Cabrio / Roadster',
  'Monovolumen',
  'Furgoneta / Comercial',
];

const MOBILE_DE_TRANSMISSIONS = ['Manual', 'Automática'];

const MOBILE_DE_COLORS = [
  'Negro',
  'Blanco',
  'Gris / Plata',
  'Azul',
  'Rojo',
  'Verde',
  'Marrón / Beige',
];

const CAR_POWER_PRESETS = ['90', '110', '136', '150', '180', '220', '300'];
const CAR_PRICE_PRESETS = ['5000', '10000', '15000', '25000', '40000', '60000'];
const CAR_MILEAGE_PRESETS = ['50000', '100000', '150000', '200000', '250000'];
const PART_PRICE_PRESETS = ['50', '100', '200', '400', '750', '1500'];

const MODERN_PLATE_LETTERS = 'BCDFGHJKLMNPRSTVWXYZ';

function encodePasswordDigest(rawPassword: string): string {
  let hash = 2166136261;
  for (let i = 0; i < rawPassword.length; i++) {
    hash ^= rawPassword.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}

const INITIAL_PROFILES: UserProfile[] = [
  {
    id: 'prof-particular-1',
    displayName: 'Cuenta Particular',
    role: 'particular',
    hasPassword: false,
    city: 'Madrid / Toledo',
    bio: 'Compra y venta particular de vehículos y recambios.',
  },
  {
    id: 'prof-taller-1',
    displayName: 'Taller Mecánico & Diagnosis',
    role: 'profesional',
    proSubtype: 'taller',
    hasPassword: false,
    taxId: 'B12345678',
    phone: '+34 600 000 001',
    city: 'Madrid Sur',
    addressOrZone: 'Polígono Industrial Sur',
    specialty: 'Mecánica multimarca, diagnosis, frenos y distribución',
    bio: 'Taller profesional especializado en mantenimiento, reparación y recambios.',
  },
  {
    id: 'prof-concesionario-1',
    displayName: 'Motor Selection VO',
    role: 'profesional',
    proSubtype: 'concesionario',
    hasPassword: false,
    taxId: 'B87654321',
    phone: '+34 600 000 002',
    city: 'Madrid',
    addressOrZone: 'Zona Norte / Nacional',
    specialty: 'Vehículos revisados, ocasión y seminuevos',
    bio: 'Concesionario de vehículos seleccionados y revisados.',
  },
  {
    id: 'prof-desguace-1',
    displayName: 'Centro Autorizado Recambios OEM',
    role: 'profesional',
    proSubtype: 'desguace',
    hasPassword: false,
    taxId: 'B44556677',
    phone: '+34 600 000 003',
    city: 'Toledo Norte',
    addressOrZone: 'Carretera Comarcal',
    specialty: 'Despiece verificado, piezas OEM, centralitas y carrocería',
    bio: 'Recambios originales recuperados y comprobados por referencia OEM.',
  },
];

function formatProfileBadge(profile?: UserProfile | null): string {
  if (!profile) return 'Perfil particular';
  if (profile.role === 'particular') return 'Perfil particular';
  const subLabel =
    profile.proSubtype === 'taller'
      ? 'Taller'
      : profile.proSubtype === 'concesionario'
      ? 'Concesionario'
      : profile.proSubtype === 'desguace'
      ? 'Desguace'
      : 'Profesional';
  return `Profesional · ${subLabel}`;
}

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv-1',
    contactName: 'Javier Morales',
    roleLabel: 'Vendedor particular',
    online: true,
    listingLabel: 'Peugeot 407 SW 2.0 HDi · 1234 ABC',
    listingBadge: 'Coche',
    priceLabel: '5.400 €',
    unreadCount: 2,
    messages: [
      {
        id: 'm-1',
        sender: 'them',
        text: 'Hola, el coche tiene ITV al día y el techo panorámico funciona sin ruidos.',
        time: '09:42',
        status: 'read',
      },
      {
        id: 'm-2',
        sender: 'them',
        text: 'Si quieres revisar historial o venir a verlo esta semana, avísame.',
        time: '09:43',
        status: 'read',
      },
    ],
  },
  {
    id: 'conv-2',
    contactName: 'Recambios Norte',
    roleLabel: 'Profesional · Desguace',
    online: true,
    listingLabel: 'Inyector diésel · OEM 03G130073G',
    listingBadge: 'Pieza',
    priceLabel: '185 €',
    unreadCount: 0,
    messages: [
      {
        id: 'm-3',
        sender: 'me',
        text: '¿Tenéis en stock esta referencia OEM y confirmáis compatibilidad con motor 2.0 TDI?',
        time: 'Ayer',
        status: 'read',
      },
      {
        id: 'm-4',
        sender: 'them',
        text: 'Sí, tenemos unidad disponible. Pásanos matrícula o código de motor y lo verificamos.',
        time: 'Ayer',
        status: 'read',
      },
    ],
  },
  {
    id: 'conv-3',
    contactName: 'Carlos Delgado',
    roleLabel: 'Profesional · Taller',
    online: false,
    listingLabel: 'Volkswagen Golf Sport · Acabado Sport',
    listingBadge: 'Coche',
    priceLabel: '11.900 €',
    unreadCount: 0,
    messages: [
      {
        id: 'm-5',
        sender: 'them',
        text: 'Buenas, ¿el precio es negociable o incluye cambio de nombre?',
        time: 'Viernes',
        status: 'read',
      },
    ],
  },
];

function formatCurrentTime(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getSubtypesForType(partType?: string | null): readonly string[] {
  if (partType && partType in PART_SUBTYPES_BY_TYPE) {
    return PART_SUBTYPES_BY_TYPE[partType as PartType];
  }
  return PART_SUBTYPES_BY_TYPE['Motor y distribución'];
}

const MIN_CV = 50;
const MAX_CV = 1000;
const HIGH_STAT_THRESHOLD = 2;

function normalizePlate(raw?: string | null): string {
  if (!raw) return '';
  return String(raw)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .trim();
}

function formatPlateDisplay(normalized: string): string {
  const modernMatch = normalized.match(/^(\d{4})([A-Z]{3})$/);
  if (modernMatch) {
    return `${modernMatch[1]} ${modernMatch[2]}`;
  }
  return normalized;
}

function estimateYearRangeFromPlate(normalized: string): string {
  const modernMatch = normalized.match(/^(\d{4})([B-Z]{3})$/);
  if (!modernMatch) return '';
  const num = Number(modernMatch[1]);
  const letters = modernMatch[2];
  const l0 = MODERN_PLATE_LETTERS.indexOf(letters[0]);
  const l1 = MODERN_PLATE_LETTERS.indexOf(letters[1]);
  const l2 = MODERN_PLATE_LETTERS.indexOf(letters[2]);
  if (l0 < 0 || l1 < 0 || l2 < 0) return '';

  const base = MODERN_PLATE_LETTERS.length;
  const totalCombos = base * base * base;
  const index = (l0 * base + l1) * base + l2;
  const ratio = index / Math.max(1, totalCombos);

  const approxYear = Math.min(
    2026,
    Math.max(2000, Math.round(2000 + ratio * 26))
  );
  if (num >= 0) {
    return String(approxYear);
  }
  return '';
}

function resolvePlateLookup(
  rawPlate: string,
  memoryMap: Record<string, PlateVehicleInfo>,
  vehiclesPool: Vehicle[]
): PlateVehicleInfo | null {
  const normalized = normalizePlate(rawPlate);
  if (!normalized) return null;

  const fromMemory = memoryMap[normalized];
  if (fromMemory) {
    return { ...fromMemory, plate: normalized, source: 'memory' };
  }

  const fromVehicle = vehiclesPool.find(
    (v) => normalizePlate(v.license_plate) === normalized
  );
  if (fromVehicle) {
    return {
      plate: normalized,
      brand: cleanDisplayText(fromVehicle.brand),
      model: cleanDisplayText(fromVehicle.model),
      trim: parseTokens(fromVehicle.trims)[0] || '',
      engine: parseTokens(fromVehicle.engines)[0] || '',
      yearRange: formatYearRange(fromVehicle.manufacturing_years),
      source: 'catalog',
    };
  }

  const estimatedYear = estimateYearRangeFromPlate(normalized);
  return {
    plate: normalized,
    brand: '',
    model: '',
    trim: '',
    engine: '',
    yearRange: estimatedYear,
    source: 'era',
  };
}

function normalizeOemCode(raw?: string | null): string {
  if (!raw) return '';
  return String(raw)
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .trim();
}

function extractOemFromText(raw?: string | null): string {
  if (!raw) return '';
  const match = String(raw)
    .toUpperCase()
    .match(/\b[0-9][A-Z0-9]{4}[A-Z0-9]{2,6}\b/);
  return match ? normalizeOemCode(match[0]) : '';
}

function inferPartFromKeyword(text: string): {
  partName: string;
  category: PartType;
  subtype: string;
  defaultPrice: number | null;
} {
  const lower = text.toLowerCase();

  if (/\b(correa|cadena|culata|junta|bomba de agua|polea|tensor|bloque|pist[oó]n|biela|cig[uü]e[ñn]al|[aá]rbol de levas|taqu[eé]s)\b/.test(lower)) {
    let subtype = 'Kit de distribución';
    if (/correa/.test(lower)) subtype = 'Correa de distribución';
    else if (/cadena/.test(lower)) subtype = 'Cadena de distribución';
    else if (/bomba de agua/.test(lower)) subtype = 'Bomba de agua';
    else if (/junta/.test(lower)) subtype = 'Junta de culata';
    else if (/culata/.test(lower)) subtype = 'Culata';
    else if (/polea|tensor/.test(lower)) subtype = 'Polea / Tensor';
    else if (/bloque|c[aá]rter/.test(lower)) subtype = 'Bloque motor y cárter';
    else if (/pist[oó]n|biela|cig[uü]e[ñn]al/.test(lower)) subtype = 'Pistones / Bielas / Cigüeñal';
    else if (/[aá]rbol de levas|taqu[eé]s/.test(lower)) subtype = 'Árbol de levas / Taqués';
    return {
      partName: subtype,
      category: 'Motor y distribución',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(inyector|bomba de combustible|caudal[ií]metro|maf|mariposa|egr|rail|rampa|dep[oó]sito|aforador)\b/.test(lower)) {
    let subtype = 'Inyector';
    if (/bomba de combustible|alta presi[oó]n/.test(lower)) subtype = 'Bomba de combustible / alta presión';
    else if (/caudal[ií]metro|maf/.test(lower)) subtype = 'Caudalímetro / MAF';
    else if (/mariposa/.test(lower)) subtype = 'Cuerpo de mariposa';
    else if (/egr/.test(lower)) subtype = 'Válvula EGR';
    else if (/rail|rampa/.test(lower)) subtype = 'Rampa / Rail de combustible';
    else if (/dep[oó]sito|aforador/.test(lower)) subtype = 'Depósito y aforador';
    return {
      partName: subtype,
      category: 'Inyección y combustible',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(turbo|turbocompresor|intercooler|admisi[oó]n|wastegate|descarga|manguito)\b/.test(lower)) {
    let subtype = 'Turbocompresor';
    if (/intercooler/.test(lower)) subtype = 'Intercooler';
    else if (/colector/.test(lower)) subtype = 'Colector de admisión';
    else if (/wastegate|descarga/.test(lower)) subtype = 'Válvula de descarga / Wastegate';
    else if (/manguito|conducto/.test(lower)) subtype = 'Conductos y manguitos de admisión';
    return {
      partName: subtype,
      category: 'Sobrealimentación y admisión',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(freno|disco|pastilla|pinza|latiguillo|servofreno|abs)\b/.test(lower)) {
    let subtype = 'Pastillas de freno';
    if (/disco/.test(lower)) subtype = 'Discos de freno';
    else if (/pinza/.test(lower)) subtype = 'Pinza de freno';
    else if (/latiguillo/.test(lower)) subtype = 'Latiguillo de freno';
    else if (/servofreno|bomba de freno/.test(lower)) subtype = 'Servofreno / Bomba de freno';
    else if (/abs/.test(lower)) subtype = 'Módulo / Sensor ABS';
    return {
      partName: subtype,
      category: 'Frenos',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(amortiguador|muelle|espira|brazo|suspensi[oó]n|rotula|r[oó]tula|bieleta|copela|silentblock|cremallera|direcci[oó]n)\b/.test(lower)) {
    let subtype = 'Amortiguador';
    if (/muelle|espira/.test(lower)) subtype = 'Muelles / Espiras';
    else if (/brazo/.test(lower)) subtype = 'Brazo de suspensión';
    else if (/rotula|r[oó]tula|bieleta/.test(lower)) subtype = 'Rótula / Bieleta';
    else if (/copela|silentblock/.test(lower)) subtype = 'Copela / Silentblock';
    else if (/cremallera|columna/.test(lower)) subtype = 'Cremallera y columna de dirección';
    else if (/bomba.*direcci[oó]n|caja.*direcci[oó]n/.test(lower)) subtype = 'Bomba / Caja de dirección asistida';
    return {
      partName: subtype,
      category: 'Suspensión y dirección',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(alternador|arranque|bater[ií]a|sensor|captador|bobina|centralita|ecu|bsi|bcm|rele|rel[eé]|fusible|cableado|interruptor|conmutador)\b/.test(lower)) {
    let subtype = 'Sensor / Captador';
    if (/alternador/.test(lower)) subtype = 'Alternador';
    else if (/arranque/.test(lower)) subtype = 'Motor de arranque';
    else if (/bater[ií]a/.test(lower)) subtype = 'Batería';
    else if (/bobina/.test(lower)) subtype = 'Bobina de encendido';
    else if (/centralita|ecu|bsi|bcm/.test(lower)) subtype = 'Centralita / ECU / BSI / BCM';
    else if (/rele|rel[eé]|fusible|cableado/.test(lower)) subtype = 'Relé / Fusible / Cableado';
    else if (/interruptor|conmutador/.test(lower)) subtype = 'Interruptor / Conmutador';
    return {
      partName: subtype,
      category: 'Electricidad y carga',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(parachoques|cap[oó]|aleta|puerta|retrovisor|luna|parabrisas|cristal|limpiaparabrisas|rejilla|moldura|estribo)\b/.test(lower)) {
    let subtype = 'Parachoques delantero / trasero';
    if (/cap[oó]/.test(lower)) subtype = 'Capó';
    else if (/aleta/.test(lower)) subtype = 'Aleta';
    else if (/puerta/.test(lower)) subtype = 'Puerta';
    else if (/retrovisor/.test(lower)) subtype = 'Retrovisor';
    else if (/luna|parabrisas|cristal/.test(lower)) subtype = 'Luna / Parabrisas / Cristal';
    else if (/limpiaparabrisas|limpia/.test(lower)) subtype = 'Limpiaparabrisas y motor limpia';
    else if (/rejilla|moldura|estribo/.test(lower)) subtype = 'Rejilla / Moldura / Estribo';
    return {
      partName: subtype,
      category: 'Carrocería y visibilidad',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(faro|piloto|intermitente|repetidor|antiniebla|balastro|xen[oó]n|led|diurna|matr[ií]cula)\b/.test(lower)) {
    let subtype = 'Faro delantero';
    if (/piloto/.test(lower)) subtype = 'Piloto trasero';
    else if (/intermitente|repetidor/.test(lower)) subtype = 'Intermitente / Repetidor';
    else if (/antiniebla/.test(lower)) subtype = 'Faro antiniebla';
    else if (/balastro|xen[oó]n|led/.test(lower)) subtype = 'Balastro / Módulo LED o xenón';
    else if (/diurna|matr[ií]cula/.test(lower)) subtype = 'Luz diurna / Matrícula';
    return {
      partName: subtype,
      category: 'Iluminación',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(embrague|volante motor|bimasa|caja de cambios|palier|transmisi[oó]n|homocin[eé]tica|guardapolvo|diferencial|transfer)\b/.test(lower)) {
    let subtype = 'Kit de embrague';
    if (/volante motor|bimasa/.test(lower)) subtype = 'Volante motor / Bimasa';
    else if (/caja de cambios/.test(lower)) subtype = 'Caja de cambios';
    else if (/palier|[aá]rbol de transmisi[oó]n/.test(lower)) subtype = 'Palier / Árbol de transmisión';
    else if (/homocin[eé]tica|guardapolvo/.test(lower)) subtype = 'Junta homocinética / Guardapolvo';
    else if (/diferencial|transfer/.test(lower)) subtype = 'Diferencial / Transfer';
    return {
      partName: subtype,
      category: 'Transmisión y embrague',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(escape|catalizador|dpf|fap|lambda|nox|silencioso|colector de escape|adblue)\b/.test(lower)) {
    let subtype = 'Silencioso / Tubo de escape';
    if (/catalizador/.test(lower)) subtype = 'Catalizador';
    else if (/dpf|fap|antipart[ií]culas/.test(lower)) subtype = 'Filtro antipartículas (DPF / FAP)';
    else if (/lambda|nox/.test(lower)) subtype = 'Sonda lambda / NOx';
    else if (/colector/.test(lower)) subtype = 'Colector de escape';
    else if (/adblue/.test(lower)) subtype = 'Depósito / Inyector AdBlue';
    return {
      partName: subtype,
      category: 'Escape y anticontaminación',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(radiador|compresor|condensador|termostato|electroventilador|ventilador|evaporador|calefacci[oó]n|climatizador)\b/.test(lower)) {
    let subtype = 'Radiador de refrigeración';
    if (/compresor/.test(lower)) subtype = 'Compresor de aire acondicionado';
    else if (/condensador/.test(lower)) subtype = 'Condensador A/A';
    else if (/termostato/.test(lower)) subtype = 'Termostato';
    else if (/electroventilador|ventilador/.test(lower)) subtype = 'Electroventilador';
    else if (/evaporador|calefacci[oó]n|resistencia/.test(lower)) subtype = 'Evaporador / Calefacción / Resistencia ventilador';
    return {
      partName: subtype,
      category: 'Climatización y refrigeración',
      subtype,
      defaultPrice: null,
    };
  }

  if (/\b(asiento|volante|salpicadero|consola|elevalunas|guantera|mando|botonera|cintur[oó]n|pretensor|airbag|tapizado|panel)\b/.test(lower)) {
    let subtype = 'Asiento';
    if (/volante/.test(lower)) subtype = 'Volante';
    else if (/salpicadero|consola/.test(lower)) subtype = 'Salpicadero / Consola';
    else if (/elevalunas/.test(lower)) subtype = 'Elevalunas / Motor elevalunas';
    else if (/guantera|moldura interior/.test(lower)) subtype = 'Guantera / Moldura interior';
    else if (/mando|botonera/.test(lower)) subtype = 'Mando / Botonera';
    else if (/cintur[oó]n|pretensor|airbag/.test(lower)) subtype = 'Cinturón / Pretensor / Airbag';
    else if (/tapizado|panel/.test(lower)) subtype = 'Tapizado / Panel de puerta';
    return {
      partName: subtype,
      category: 'Interior y habitáculo',
      subtype,
      defaultPrice: null,
    };
  }

  return {
    partName: 'Correa de distribución',
    category: 'Motor y distribución',
    subtype: 'Correa de distribución',
    defaultPrice: null,
  };
}

function detectPartCategory(item: Vehicle): string {
  const explicitCategory = cleanDisplayText(item.part_type);
  if (explicitCategory) return explicitCategory;

  const probe = `${cleanDisplayText(item.part_subtype)} ${cleanDisplayText(
    item.title
  )} ${cleanDisplayText(item.description)} ${cleanDisplayText(item.body_type)}`;
  return inferPartFromKeyword(probe).category;
}

function detectPartSubtype(item: Vehicle): string {
  const explicitSubtype = cleanDisplayText(item.part_subtype);
  if (explicitSubtype) return explicitSubtype;

  const probe = `${cleanDisplayText(item.part_type)} ${cleanDisplayText(
    item.title
  )} ${cleanDisplayText(item.description)} ${cleanDisplayText(item.body_type)}`;
  return inferPartFromKeyword(probe).subtype;
}

function resolveOemPart(
  rawOemOrQuery: string,
  knowledgeMap: Record<string, OemKnowledgeEntry>,
  vehiclesPool: Vehicle[],
  contextHint = ''
): OemLookupResult {
  const normalized = normalizeOemCode(rawOemOrQuery);
  const exactEntry = normalized ? knowledgeMap[normalized] : undefined;

  if (exactEntry) {
    return {
      normalizedOem: exactEntry.oem,
      partName: exactEntry.partName,
      category: exactEntry.category,
      subtype: exactEntry.subtype,
      suggestedBrand: exactEntry.brand,
      suggestedModel: exactEntry.model,
      suggestedEngine: exactEntry.engine,
      estimatedPrice: exactEntry.avgPrice,
      learnedFromCatalog: true,
      seenCount: exactEntry.seenCount,
    };
  }

  const matchedVehicle = normalized
    ? vehiclesPool.find((v) => {
        const vOem = normalizeOemCode(v.oem_code);
        const descOem = extractOemFromText(
          `${v.title || ''} ${v.description || ''}`
        );
        return vOem === normalized || descOem === normalized;
      })
    : undefined;

  if (matchedVehicle) {
    const inferred = inferPartFromKeyword(
      `${matchedVehicle.part_type || ''} ${matchedVehicle.part_subtype || ''} ${matchedVehicle.title || ''} ${matchedVehicle.description || ''} ${contextHint}`
    );
    return {
      normalizedOem: normalized,
      partName:
        cleanDisplayText(matchedVehicle.title) || inferred.partName,
      category: cleanDisplayText(matchedVehicle.part_type) || inferred.category,
      subtype:
        cleanDisplayText(matchedVehicle.part_subtype) || inferred.subtype,
      suggestedBrand: cleanDisplayText(matchedVehicle.brand),
      suggestedModel: cleanDisplayText(matchedVehicle.model),
      suggestedEngine: parseTokens(matchedVehicle.engines)[0] || '',
      estimatedPrice:
        typeof matchedVehicle.price_eur === 'number'
          ? matchedVehicle.price_eur
          : inferred.defaultPrice,
      learnedFromCatalog: true,
      seenCount: 1,
    };
  }

  const fallback = inferPartFromKeyword(`${rawOemOrQuery} ${contextHint}`);

  return {
    normalizedOem: normalized,
    partName: fallback.partName,
    category: fallback.category,
    subtype: fallback.subtype,
    suggestedBrand: '',
    suggestedModel: '',
    suggestedEngine: '',
    estimatedPrice: fallback.defaultPrice,
    learnedFromCatalog: false,
    seenCount: 0,
  };
}

function joinClasses(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(' ');
}

function cleanDisplayText(raw?: string | null): string {
  if (!raw) return '';
  return String(raw)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseTokens(value?: string[] | string | null): string[] {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value
      .flatMap((item) => String(item).split(','))
      .map((s) => cleanDisplayText(s))
      .filter(Boolean);
  }
  return String(value)
    .split(',')
    .map((s) => cleanDisplayText(s))
    .filter(Boolean);
}

function detectListingKind(vehicle: Vehicle): 'coche' | 'pieza' {
  const rawKind = String(vehicle.kind || '').toLowerCase();
  if (
    rawKind === 'pieza' ||
    rawKind === 'piezas' ||
    rawKind === 'recambio' ||
    rawKind === 'recambios' ||
    rawKind === 'part' ||
    rawKind === 'parts'
  ) {
    return 'pieza';
  }
  if (rawKind === 'coche' || rawKind === 'car' || rawKind === 'vehicle') {
    return 'coche';
  }
  if (
    cleanDisplayText(vehicle.oem_code) ||
    cleanDisplayText(vehicle.part_type) ||
    cleanDisplayText(vehicle.part_subtype)
  ) {
    return 'pieza';
  }
  const probe = `${cleanDisplayText(vehicle.title)} ${cleanDisplayText(
    vehicle.body_type
  )} ${cleanDisplayText(vehicle.description)}`.toLowerCase();
  if (
    /\b(pieza|piezas|recambio|recambios|repuesto|repuestos|alternador|turbo|inyector|faro|piloto|parachoques|llanta|centralita|embrague|amortiguador|sensor|culata|oem)\b/.test(
      probe
    )
  ) {
    return 'pieza';
  }
  return 'coche';
}

function isClassicVehicle(vehicle: Vehicle): boolean {
  if (detectListingKind(vehicle) === 'pieza') return false;
  if (Boolean(vehicle.is_classic)) return true;

  const years = expandManufacturingYears(vehicle.manufacturing_years);
  if (years.length > 0 && Math.max(...years) <= 1998) {
    return true;
  }

  const probe = `${cleanDisplayText(vehicle.title)} ${cleanDisplayText(
    vehicle.body_type
  )} ${cleanDisplayText(vehicle.description)} ${parseTokens(
    vehicle.trims
  ).join(' ')}`.toLowerCase();

  return /\b(clasic[oa]s?|clásic[oa]s?|historico|histórico|vintage|retro)\b/.test(
    probe
  );
}

function detectEngineFuel(engineToken: string): 'diesel' | 'gasolina' | 'otro' {
  const lower = engineToken.toLowerCase();

  if (
    /\b(tdi|sdi|bitdi|gtd|hdi|bluehdi|dci|crdi|cdti|d-4d|skyactiv-d|i-dtec|i-ctdi|e-xdi|td|jtd|cdi|diesel|diésel)\b/i.test(
      lower
    )
  ) {
    return 'diesel';
  }

  if (
    /\b(tsi|tfsi|etsi|ecotsi|fsi|mpi|gti|gsi|cupra|vr5|v5|vr6|r32|puretech|thp|vti|t-gdi|gdi|vvt-i|vvtl-i|i-vtec|vtec|skyactiv-g|boosterjet|gasolina|opc|rs|v6|v8|boxer)\b/i.test(
      lower
    )
  ) {
    return 'gasolina';
  }

  return 'otro';
}

function matchesFuelFilter(vehicle: Vehicle, fuel: FuelFilter): boolean {
  if (!fuel) return true;
  const tokens = parseTokens(vehicle.engines);
  return tokens.some((token) => detectEngineFuel(token) === fuel);
}

function expandManufacturingYears(raw?: string | null): number[] {
  const yearsSet = new Set<number>();

  if (raw) {
    const text = String(raw).trim();
    const currentYear = new Date().getFullYear();
    const yearMatches = text.match(/\b(19\d{2}|20\d{2})\b/g);

    if (yearMatches && yearMatches.length > 0) {
      const startYear = Number(yearMatches[0]);
      let endYear = yearMatches.length > 1 ? Number(yearMatches[1]) : startYear;

      if (
        yearMatches.length === 1 &&
        /(present|actual|hoy|now|\+|desde)/i.test(text)
      ) {
        endYear = currentYear;
      }

      const min = Math.min(startYear, endYear);
      const max = Math.max(startYear, endYear);

      if (max - min <= 80) {
        for (let y = min; y <= max; y++) {
          yearsSet.add(y);
        }
      } else {
        yearsSet.add(startYear);
        yearsSet.add(endYear);
      }
    }
  }

  return Array.from(yearsSet).sort((a, b) => a - b);
}

function extractPowerSpans(enginesValue?: string[] | string | null): PowerSpan[] {
  const tokens = parseTokens(enginesValue);
  const spans: PowerSpan[] = [];

  for (const token of tokens) {
    const matches = Array.from(
      token.matchAll(/(\d{2,4})(?:\s*[-–/]\s*(\d{2,4}))?\s*CV\b/gi)
    );

    for (const m of matches) {
      const start = Number(m[1]);
      const end = m[2] ? Number(m[2]) : start;
      if (!Number.isNaN(start) && !Number.isNaN(end)) {
        spans.push({
          min: Math.min(start, end),
          max: Math.max(start, end),
        });
      }
    }
  }

  return spans;
}

function getVehiclePowerInfo(
  enginesValue?: string[] | string | null
): { label: string; max: number } | null {
  const tokens = parseTokens(enginesValue);
  const explicitMatches = tokens.flatMap((token) =>
    Array.from(
      token.matchAll(/(\d{2,4})(?:\s*[-–/]\s*(\d{2,4}))?\s*CV\b/gi)
    ).map((m) => {
      const start = Number(m[1]);
      const end = m[2] ? Number(m[2]) : start;
      return {
        min: Math.min(start, end),
        max: Math.max(start, end),
      };
    })
  );

  if (explicitMatches.length === 0) return null;

  const min = Math.min(...explicitMatches.map((s) => s.min));
  const max = Math.max(...explicitMatches.map((s) => s.max));
  return {
    label: min === max ? `${max} CV` : `${min}-${max} CV`,
    max,
  };
}

function getPowerBadgeClass(maxCv: number): string {
  if (maxCv >= 300) {
    return 'border-rose-200 bg-rose-50 text-rose-700';
  }
  if (maxCv >= 200) {
    return 'border-amber-200 bg-amber-50 text-amber-800';
  }
  return 'border-emerald-200 bg-emerald-50 text-emerald-700';
}

function matchesPowerSlider(
  vehicle: Vehicle,
  powerActive: boolean,
  targetCv: number
): boolean {
  if (!powerActive) return true;
  const spans = extractPowerSpans(vehicle.engines);
  if (spans.length === 0) return false;
  const tolerance = 25;
  return spans.some(
    (span) =>
      targetCv >= span.min - tolerance && targetCv <= span.max + tolerance
  );
}

function detectTransmission(vehicle: Vehicle): string {
  const explicit = cleanDisplayText(vehicle.transmission);
  if (explicit) return explicit;
  const probe = `${cleanDisplayText(vehicle.title)} ${parseTokens(
    vehicle.engines
  ).join(' ')} ${parseTokens(vehicle.trims).join(' ')} ${cleanDisplayText(
    vehicle.description
  )}`.toLowerCase();
  if (/\b(dsg|s-tronic|tiptronic|steptronic|autom[aá]tic[oa]|cvt|7g-tronic|9g-tronic|pdk)\b/.test(probe)) {
    return 'Automática';
  }
  if (/\b(manual|6 vel|5 vel|6v|5v)\b/.test(probe)) {
    return 'Manual';
  }
  return '';
}

function formatYearRange(raw?: string | null): string {
  if (!raw) return '';
  return cleanDisplayText(raw).replace(/\s*\/\s*/g, '-');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function clampCv(val: number): number {
  if (Number.isNaN(val)) return 150;
  return Math.min(MAX_CV, Math.max(MIN_CV, Math.round(val)));
}

function roundToHundred(val: number): number {
  return Math.max(500, Math.round(val / 100) * 100);
}

function buildAiPriceAdvice(params: {
  vehicles: Vehicle[];
  brand: string;
  model: string;
  isClassic: boolean;
  askingPrice?: number | null;
}): PriceMarketAdvice | null {
  const { vehicles, brand, model, isClassic, askingPrice } = params;

  const comparablePrices = vehicles
    .filter((v) => {
      if (typeof v.price_eur !== 'number' || Number.isNaN(v.price_eur)) {
        return false;
      }
      const sameBrand =
        brand &&
        cleanDisplayText(v.brand).toLowerCase() ===
          cleanDisplayText(brand).toLowerCase();
      const sameModel =
        model &&
        cleanDisplayText(v.model).toLowerCase() ===
          cleanDisplayText(model).toLowerCase();
      return sameBrand || sameModel || isClassicVehicle(v) === isClassic;
    })
    .map((v) => v.price_eur as number);

  if (comparablePrices.length === 0) {
    return null;
  }

  const sum = comparablePrices.reduce((acc, n) => acc + n, 0);
  const average = roundToHundred(sum / comparablePrices.length);
  const low = roundToHundred(average * 0.85);
  const high = roundToHundred(average * 1.15);

  let positioning = `Media calculada de anuncios publicados: ${average.toLocaleString('es-ES')} € (${comparablePrices.length} referencias).`;
  let recommendation = `Rango calculado según anuncios publicados: ${low.toLocaleString('es-ES')} € – ${high.toLocaleString('es-ES')} €.`;

  if (typeof askingPrice === 'number' && askingPrice > 0) {
    if (askingPrice < low) {
      positioning = `Precio indicado (${askingPrice.toLocaleString('es-ES')} €) por debajo de ${low.toLocaleString('es-ES')} €.`;
      recommendation = `Por debajo de la media actual de anuncios (${average.toLocaleString('es-ES')} €).`;
    } else if (askingPrice <= high) {
      positioning = `Precio indicado (${askingPrice.toLocaleString('es-ES')} €) dentro del rango de anuncios (${low.toLocaleString('es-ES')} € – ${high.toLocaleString('es-ES')} €).`;
      recommendation = 'Alineado con los anuncios actuales del catálogo.';
    } else {
      positioning = `Precio indicado (${askingPrice.toLocaleString('es-ES')} €) por encima de ${high.toLocaleString('es-ES')} €.`;
      recommendation = 'Por encima de la media actual de anuncios publicados.';
    }
  }

  return {
    low,
    average,
    high,
    comparablesCount: comparablePrices.length,
    positioning,
    recommendation,
  };
}

function buildAiDescription(params: {
  brand: string;
  model: string;
  year: string;
  engine: string;
  cv: string;
  trim: string;
  color: string;
  bodyType: string;
  mileageKm: string;
  transmission?: string;
  isClassic: boolean;
  notes: string;
}): string {
  const cleanBrand = cleanDisplayText(params.brand);
  const cleanModel = cleanDisplayText(params.model);
  const cleanYear = cleanDisplayText(params.year);
  const cleanEngine = cleanDisplayText(params.engine);
  const cleanCv = cleanDisplayText(params.cv);
  const cleanTrim = cleanDisplayText(params.trim);
  const cleanColor = cleanDisplayText(params.color);
  const cleanBodyType = cleanDisplayText(params.bodyType);
  const cleanMileage = cleanDisplayText(params.mileageKm);
  const cleanTrans = cleanDisplayText(params.transmission);
  const cleanNotes = cleanDisplayText(params.notes);

  const carName = [cleanBrand, cleanModel].filter(Boolean).join(' ');
  const cvValue = cleanCv ? `${cleanCv.replace(/\s*cv$/i, '')} CV` : '';
  const kmText = cleanMileage
    ? `${Number(cleanMileage).toLocaleString('es-ES')} km`
    : '';

  const lines: string[] = [];
  if (carName) {
    lines.push(
      `${params.isClassic ? 'Vehículo clásico' : 'Vehículo'}: ${carName}${
        cleanYear ? ` (${cleanYear})` : ''
      }${cleanBodyType ? ` · ${cleanBodyType}` : ''}.`
    );
  }
  if (cleanEngine || cvValue || kmText || cleanTrans) {
    lines.push(
      `Mecánica: ${[cleanEngine, cvValue, cleanTrans, kmText]
        .filter(Boolean)
        .join(' · ')}.`
    );
  }
  if (cleanTrim || cleanColor) {
    lines.push(
      `Configuración: ${[cleanTrim, cleanColor].filter(Boolean).join(' · ')}.`
    );
  }
  if (cleanNotes) {
    lines.push(`Detalles: ${cleanNotes}.`);
  }

  return lines.join('\n\n');
}

interface AiInterpretation {
  category: 'all' | 'modern' | 'classic';
  brand: string;
  model: string;
  year: string;
  powerActive: boolean;
  targetCv: number;
  fuel: FuelFilter;
  keyword: string;
}

function interpretPrompt(
  prompt: string,
  availableVehicles: Vehicle[]
): AiInterpretation {
  const lower = prompt.toLowerCase();

  let category: 'all' | 'modern' | 'classic' = 'all';
  if (/\b(clasic|clásic|clasico|clásico|retro|vintage)\b/.test(lower)) {
    category = 'classic';
  } else if (/\b(modern|actual|nuevo|reciente)\b/.test(lower)) {
    category = 'modern';
  }

  let fuel: FuelFilter = '';
  if (
    /\b(diesel|diésel|tdi|sdi|bitdi|gtd|hdi|bluehdi|dci|crdi|cdti)\b/.test(
      lower
    )
  ) {
    fuel = 'diesel';
  } else if (
    /\b(gasolina|tsi|tfsi|etsi|ecotsi|fsi|mpi|gti|gsi|cupra|vr6|r32|puretech|vtec)\b/.test(
      lower
    )
  ) {
    fuel = 'gasolina';
  }

  const brands = Array.from(
    new Set(
      availableVehicles
        .map((v) => cleanDisplayText(v.brand))
        .filter(Boolean)
    )
  ).sort((a, b) => b.length - a.length);

  const matchedBrand =
    brands.find((b) =>
      new RegExp(`\\b${escapeRegExp(b.toLowerCase())}\\b`, 'i').test(lower)
    ) ?? '';

  const modelCandidates = availableVehicles
    .filter((v) =>
      matchedBrand
        ? cleanDisplayText(v.brand).toLowerCase() === matchedBrand.toLowerCase()
        : true
    )
    .map((v) => cleanDisplayText(v.model))
    .filter((m): m is string => Boolean(m && m.length >= 2));

  const uniqueModels = Array.from(new Set(modelCandidates)).sort(
    (a, b) => b.length - a.length
  );

  const matchedModel =
    uniqueModels.find((m) =>
      new RegExp(`\\b${escapeRegExp(m.toLowerCase())}\\b`, 'i').test(lower)
    ) ?? '';

  const yearMatch = lower.match(/\b(19\d{2}|20\d{2})\b/);
  const matchedYear = yearMatch ? yearMatch[1] : '';

  let powerActive = false;
  let targetCv = 150;
  const cvMatch = lower.match(/\b(\d{2,4})\s*cv\b/);
  if (cvMatch) {
    powerActive = true;
    targetCv = clampCv(Number(cvMatch[1]));
  }

  return {
    category,
    brand: matchedBrand,
    model: matchedModel,
    year: matchedYear,
    powerActive,
    targetCv,
    fuel,
    keyword: '',
  };
}

function CascadeSelect({
  stepNumber,
  label,
  value,
  options,
  disabled,
  placeholder,
  onChange,
}: {
  stepNumber: number;
  label: string;
  value: string;
  options: SelectOption[];
  disabled: boolean;
  placeholder: string;
  onChange: (nextVal: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 flex items-center justify-between gap-1 text-[11px] font-bold uppercase tracking-wider text-neutral-600">
        <span>
          {stepNumber}. {label}
        </span>
        {disabled && (
          <span className="text-[10px] font-semibold normal-case text-neutral-400">
            Bloqueado
          </span>
        )}
      </label>
      <select
        aria-label={`${stepNumber}. ${label}`}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs transition hover:border-neutral-300 focus:border-neutral-950 focus:outline-none disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400"
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function UnifiedSearchAndFilterBar({
  query,
  onQueryChange,
  placeholder,
  ariaLabel,
  filterOpen,
  onToggleFilter,
  activeFilterCount,
  onSubmit,
  children,
}: {
  query: string;
  onQueryChange: (val: string) => void;
  placeholder: string;
  ariaLabel: string;
  filterOpen: boolean;
  onToggleFilter: () => void;
  activeFilterCount: number;
  onSubmit?: (e: React.FormEvent) => void;
  children?: React.ReactNode;
}) {
  const barContent = (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-2xs">
      <div className="flex min-w-[200px] flex-1 items-center gap-2 px-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-neutral-400"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label={ariaLabel}
          placeholder={placeholder}
          className="w-full bg-transparent py-1.5 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
          >
            Limpiar
          </button>
        )}
      </div>

      <button
        type="button"
        aria-expanded={filterOpen}
        onClick={onToggleFilter}
        className={joinClasses(
          'inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition',
          filterOpen || activeFilterCount > 0
            ? 'border-neutral-950 bg-neutral-950 text-white'
            : 'border-neutral-200 bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-3.5 w-3.5"
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span>Filtrar</span>
        {activeFilterCount > 0 && (
          <span className="rounded-full bg-white/20 px-1.5 py-0.2 font-mono text-[10px]">
            {activeFilterCount}
          </span>
        )}
      </button>
    </div>
  );

  return (
    <div className="space-y-3">
      {onSubmit ? (
        <form onSubmit={onSubmit}>{barContent}</form>
      ) : (
        barContent
      )}
      {filterOpen && children}
    </div>
  );
}

export default function VehicleCatalog(props: VehicleCatalogProps) {
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const initialVehicles = useMemo(
    () => (Array.isArray(props.vehicles) ? props.vehicles : []),
    [props.vehicles]
  );

  const [catalogVehicles, setCatalogVehicles] =
    useState<Vehicle[]>(initialVehicles);

  const [oemKnowledge, setOemKnowledge] = useState<
    Record<string, OemKnowledgeEntry>
  >({});
  const [plateMemory, setPlateMemory] = useState<
    Record<string, PlateVehicleInfo>
  >({});
  const [modelStatsMap, setModelStatsMap] = useState<
    Record<string, LearnedModelStat>
  >({});

  // Perfiles: particular y profesional (taller, concesionario, desguace)
  const [profiles, setProfiles] = useState<UserProfile[]>(INITIAL_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string>(
    INITIAL_PROFILES[0].id
  );
  const [profilesPageOpen, setProfilesPageOpen] = useState(false);

  const [draftRole, setDraftRole] = useState<ProfileRole>('particular');
  const [draftProSubtype, setDraftProSubtype] = useState<ProSubtype>('taller');
  const [draftDisplayName, setDraftDisplayName] = useState('');
  const [draftPassword, setDraftPassword] = useState('');
  const [showDraftPassword, setShowDraftPassword] = useState(false);
  const [draftTaxId, setDraftTaxId] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftAddressOrZone, setDraftAddressOrZone] = useState('');
  const [draftSpecialty, setDraftSpecialty] = useState('');
  const [draftBio, setDraftBio] = useState('');
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);

  // Pestaña y estado de mensajería estilo WhatsApp
  const [messagesPageOpen, setMessagesPageOpen] = useState(false);
  const [conversations, setConversations] = useState<ChatConversation[]>(
    INITIAL_CONVERSATIONS
  );
  const [activeConversationId, setActiveConversationId] = useState<string>(
    INITIAL_CONVERSATIONS[0].id
  );
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [chatDraft, setChatDraft] = useState('');

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

  const handleLoadProfileIntoForm = (profile: UserProfile) => {
    setDraftRole(profile.role);
    setDraftProSubtype(profile.proSubtype || 'taller');
    setDraftDisplayName(profile.displayName);
    setDraftPassword('');
    setShowDraftPassword(false);
    setDraftTaxId(profile.taxId || '');
    setDraftPhone(profile.phone || '');
    setDraftCity(profile.city || '');
    setDraftAddressOrZone(profile.addressOrZone || '');
    setDraftSpecialty(profile.specialty || '');
    setDraftBio(profile.bio || '');
  };

  const handleCreateOrSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = cleanDisplayText(draftDisplayName);
    if (!cleanName) {
      setProfileFeedback(
        draftRole === 'profesional'
          ? 'Indica el nombre comercial o razón social del perfil profesional.'
          : 'Indica tu nombre o apodo para el perfil particular.'
      );
      return;
    }

    if (draftPassword.length < 6) {
      setProfileFeedback(
        'Introduce una contraseña de al menos 6 caracteres para el perfil.'
      );
      return;
    }

    const newProfile: UserProfile = {
      id: `prof-${Date.now()}`,
      displayName: cleanName,
      role: draftRole,
      proSubtype: draftRole === 'profesional' ? draftProSubtype : undefined,
      passwordHash: encodePasswordDigest(draftPassword),
      hasPassword: true,
      taxId: draftRole === 'profesional' ? cleanDisplayText(draftTaxId) : '',
      phone: cleanDisplayText(draftPhone),
      city: cleanDisplayText(draftCity),
      addressOrZone:
        draftRole === 'profesional' ? cleanDisplayText(draftAddressOrZone) : '',
      specialty:
        draftRole === 'profesional' ? cleanDisplayText(draftSpecialty) : '',
      bio: cleanDisplayText(draftBio),
    };

    setProfiles((prev) => [newProfile, ...prev]);
    setActiveProfileId(newProfile.id);
    setDraftPassword('');
    setShowDraftPassword(false);
    setProfileFeedback(
      `Perfil "${newProfile.displayName}" (${formatProfileBadge(
        newProfile
      )}) creado con contraseña y activado.`
    );
  };

  const recordModelStatistic = (
    rawBrand?: string | null,
    rawModel?: string | null
  ) => {
    const cleanModel = cleanDisplayText(rawModel);
    if (!cleanModel || cleanModel.length < 2) return;
    const cleanBrand = cleanDisplayText(rawBrand);
    const key = `${cleanBrand.toLowerCase()}::${cleanModel.toLowerCase()}`;

    const existsInPublished = catalogVehicles.some(
      (v) => cleanDisplayText(v.model).toLowerCase() === cleanModel.toLowerCase()
    );

    setModelStatsMap((prev) => {
      const existing = prev[key];
      const nextCount = (existing?.count ?? 0) + 1;
      const nextStat: LearnedModelStat = {
        key,
        brand: cleanBrand,
        model: cleanModel,
        count: nextCount,
        isNewModel: existing?.isNewModel ?? !existsInPublished,
        highStat: nextCount >= HIGH_STAT_THRESHOLD,
        lastSeen: new Date().toISOString().slice(0, 10),
      };
      return { ...prev, [key]: nextStat };
    });
  };

  const learnOemEntry = (params: {
    oem?: string | null;
    partName?: string | null;
    category?: string | null;
    subtype?: string | null;
    brand?: string | null;
    model?: string | null;
    engine?: string | null;
    priceEur?: number | null;
  }) => {
    const cleanOem = normalizeOemCode(params.oem);
    const cleanName = cleanDisplayText(params.partName);
    if (!cleanOem && !cleanName) return;

    if (params.model) {
      recordModelStatistic(params.brand, params.model);
    }

    const key = cleanOem || `NAME:${cleanName.toUpperCase()}`;
    const prev = oemKnowledge[key];
    const resolved = resolveOemPart(
      cleanOem || cleanName,
      oemKnowledge,
      catalogVehicles,
      cleanName
    );

    const activeCategory =
      cleanDisplayText(params.category) || prev?.category || resolved.category;
    const activeSubtype =
      cleanDisplayText(params.subtype) ||
      prev?.subtype ||
      resolved.subtype ||
      getSubtypesForType(activeCategory)[0];

    const nextEntry: OemKnowledgeEntry = {
      oem: cleanOem || prev?.oem || '',
      partName: cleanName || prev?.partName || resolved.partName,
      category: activeCategory,
      subtype: activeSubtype,
      brand:
        cleanDisplayText(params.brand) || prev?.brand || resolved.suggestedBrand,
      model:
        cleanDisplayText(params.model) || prev?.model || resolved.suggestedModel,
      engine:
        cleanDisplayText(params.engine) ||
        prev?.engine ||
        resolved.suggestedEngine,
      avgPrice:
        typeof params.priceEur === 'number' && !Number.isNaN(params.priceEur)
          ? prev?.avgPrice
            ? Math.round((prev.avgPrice + params.priceEur) / 2)
            : params.priceEur
          : prev?.avgPrice ?? null,
      seenCount: (prev?.seenCount ?? 0) + 1,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    setOemKnowledge((prevMap) => ({
      ...prevMap,
      [key]: nextEntry,
    }));
  };

  // Pestañas y desplegables unificados
  const [carsTabOpen, setCarsTabOpen] = useState(false);
  const [carFilterPanelOpen, setCarFilterPanelOpen] = useState(false);
  const [homeFilterPanelOpen, setHomeFilterPanelOpen] = useState(false);
  const [classicFilterPanelOpen, setClassicFilterPanelOpen] = useState(false);
  const [partsFilterPanelOpen, setPartsFilterPanelOpen] = useState(false);

  const [aiPageOpen, setAiPageOpen] = useState(false);
  const [classicPageOpen, setClassicPageOpen] = useState(false);
  const [partsPageOpen, setPartsPageOpen] = useState(false);
  const [aiHasSearched, setAiHasSearched] = useState(false);

  // Cascada compartida de desplegables para vehículos (Inicio, Coches y Clásico)
  const [carSearchQuery, setCarSearchQuery] = useState('');
  const [carBrandFilter, setCarBrandFilter] = useState('');
  const [carModelFilter, setCarModelFilter] = useState('');
  const [carYearMinFilter, setCarYearMinFilter] = useState('');
  const [carFuelFilter, setCarFuelFilter] = useState<FuelFilter>('');
  const [carPowerMinFilter, setCarPowerMinFilter] = useState('');
  const [carTransmissionFilter, setCarTransmissionFilter] = useState('');
  const [carBodyTypeFilter, setCarBodyTypeFilter] = useState('');
  const [carColorFilter, setCarColorFilter] = useState('');
  const [carPriceMaxFilter, setCarPriceMaxFilter] = useState('');
  const [carMileageMaxFilter, setCarMileageMaxFilter] = useState('');

  const [classicSearchQuery, setClassicSearchQuery] = useState('');

  // Buscador, matrícula y cascada de desplegables para "Piezas y recambios"
  const [partsSearchQuery, setPartsSearchQuery] = useState('');
  const [partsTypeFilter, setPartsTypeFilter] = useState('');
  const [partsSubtypeFilter, setPartsSubtypeFilter] = useState('');
  const [partsBrandFilter, setPartsBrandFilter] = useState('');
  const [partsModelFilter, setPartsModelFilter] = useState('');
  const [partsTrimFilter, setPartsTrimFilter] = useState('');
  const [partsPriceMaxFilter, setPartsPriceMaxFilter] = useState('');

  // Búsqueda por matrícula en Piezas y recambios
  const [plateInput, setPlateInput] = useState('');
  const [plateLookup, setPlateLookup] = useState<PlateVehicleInfo | null>(null);
  const [plateFeedback, setPlateFeedback] = useState<string | null>(null);

  const [oemInput, setOemInput] = useState('');
  const [oemPartTypeInput, setOemPartTypeInput] = useState<string>(
    PART_TYPES[0]
  );
  const [oemPartSubtypeInput, setOemPartSubtypeInput] = useState<string>(
    PART_SUBTYPES_BY_TYPE[PART_TYPES[0]][0]
  );
  const [oemPartTitleInput, setOemPartTitleInput] = useState('');
  const [oemBrandInput, setOemBrandInput] = useState('');
  const [oemModelInput, setOemModelInput] = useState('');
  const [oemTrimInput, setOemTrimInput] = useState('');
  const [oemEngineInput, setOemEngineInput] = useState('');
  const [oemPriceInput, setOemPriceInput] = useState('');
  const [oemLookup, setOemLookup] = useState<OemLookupResult | null>(null);
  const [oemFeedback, setOemFeedback] = useState<string | null>(null);

  const [exploreFilters, setExploreFilters] = useState<ExploreState>({
    q: '',
    kind: '',
    country: '',
    brand: '',
    yearMin: '',
    priceMax: '',
    sort: 'recientes',
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | 'modern' | 'classic'
  >('all');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [powerFilterActive, setPowerFilterActive] = useState(false);
  const [selectedCv, setSelectedCv] = useState<number>(150);
  const [selectedFuel, setSelectedFuel] = useState<FuelFilter>('');
  const [selectedDisplacement, setSelectedDisplacement] = useState('');
  const [selectedEngine, setSelectedEngine] = useState('');
  const [selectedTrim, setSelectedTrim] = useState('');

  const [aiPrompt, setAiPrompt] = useState('');

  const [publishOpen, setPublishOpen] = useState(false);
  const [pubKind, setPubKind] = useState<'coche' | 'pieza'>('coche');
  const [pubPartType, setPubPartType] = useState<string>(PART_TYPES[0]);
  const [pubPartSubtype, setPubPartSubtype] = useState<string>(
    PART_SUBTYPES_BY_TYPE[PART_TYPES[0]][0]
  );
  const [pubOem, setPubOem] = useState('');
  const [pubLicensePlate, setPubLicensePlate] = useState('');
  const [pubPartTitle, setPubPartTitle] = useState('');
  const [pubBrand, setPubBrand] = useState('');
  const [pubBrandCustom, setPubBrandCustom] = useState(false);

  const [pubModel, setPubModel] = useState('');
  const [pubModelCustom, setPubModelCustom] = useState(false);

  const [pubYear, setPubYear] = useState('');
  const [pubYearCustom, setPubYearCustom] = useState(false);

  const [pubEngine, setPubEngine] = useState('');
  const [pubEngineCustom, setPubEngineCustom] = useState(false);

  const [pubCv, setPubCv] = useState('');
  const [pubTrim, setPubTrim] = useState('');
  const [pubTrimCustom, setPubTrimCustom] = useState(false);

  const [pubTransmission, setPubTransmission] = useState('');
  const [pubColor, setPubColor] = useState('');
  const [pubColorCustom, setPubColorCustom] = useState(false);

  const [pubBodyType, setPubBodyType] = useState('');
  const [pubBodyTypeCustom, setPubBodyTypeCustom] = useState(false);

  const [pubMileage, setPubMileage] = useState('');
  const [pubIsClassic, setPubIsClassic] = useState(false);
  const [pubPrice, setPubPrice] = useState('');
  const [pubNotes, setPubNotes] = useState('');
  const [pubDescription, setPubDescription] = useState('');
  const [pubPhotos, setPubPhotos] = useState<string[]>([]);
  const [pubPriceAdvice, setPubPriceAdvice] =
    useState<PriceMarketAdvice | null>(null);
  const [pubStatusMessage, setPubStatusMessage] = useState<string | null>(null);

  const totalUnreadMessages = useMemo(
    () => conversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    const q = chatSearchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const lastMsg = c.messages[c.messages.length - 1]?.text || '';
      return [c.contactName, c.roleLabel, c.listingLabel, lastMsg]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [conversations, chatSearchQuery]);

  const activeConversation = useMemo(
    () =>
      conversations.find((c) => c.id === activeConversationId) ||
      conversations[0] ||
      null,
    [conversations, activeConversationId]
  );

  const handleSelectConversation = (convId: string) => {
    setActiveConversationId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleOpenChatForVehicle = (vehicle: Vehicle) => {
    const cleanBrand = cleanDisplayText(vehicle.brand);
    const cleanModel = cleanDisplayText(vehicle.model);
    const cleanTitle = cleanDisplayText(vehicle.title);
    const cleanOem = cleanDisplayText(vehicle.oem_code);
    const cleanPlate = cleanDisplayText(vehicle.license_plate);
    const isPart = detectListingKind(vehicle) === 'pieza';
    const label = [
      cleanBrand,
      isPart ? cleanTitle || cleanModel : cleanModel,
      cleanOem ? `OEM ${cleanOem}` : '',
      cleanPlate ? formatPlateDisplay(normalizePlate(cleanPlate)) : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const existing = conversations.find((c) => c.listingLabel === label);
    if (existing) {
      setActiveConversationId(existing.id);
      setConversations((prev) =>
        prev.map((c) => (c.id === existing.id ? { ...c, unreadCount: 0 } : c))
      );
    } else {
      const newConvId = `conv-${Date.now()}`;
      const priceStr =
        typeof vehicle.price_eur === 'number' && !Number.isNaN(vehicle.price_eur)
          ? `${vehicle.price_eur.toLocaleString('es-ES')} €`
          : undefined;
      const newConv: ChatConversation = {
        id: newConvId,
        contactName:
          cleanDisplayText(vehicle.seller_profile?.displayName) ||
          (isPart ? 'Vendedor de recambios' : 'Vendedor del vehículo'),
        roleLabel:
          formatProfileBadge(vehicle.seller_profile) ||
          (isPart ? 'Piezas y recambios' : 'Anuncio del catálogo'),
        online: true,
        listingLabel: label || 'Anuncio V8piston',
        listingBadge: isPart ? 'Pieza' : 'Coche',
        priceLabel: priceStr,
        unreadCount: 0,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'them',
            text: `Hola, ¿qué necesitas saber sobre ${label || 'este anuncio'}?`,
            time: formatCurrentTime(),
            status: 'read',
          },
        ],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newConvId);
    }

    setCarsTabOpen(false);
    closeAllFilterPanels();
    setAiPageOpen(false);
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setProfilesPageOpen(false);
    setPublishOpen(false);
    setMessagesPageOpen(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatDraft.trim();
    if (!text || !activeConversation) return;

    const nowTime = formatCurrentTime();
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'me',
      text,
      time: nowTime,
      status: 'sent',
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, unreadCount: 0, messages: [...c.messages, newMsg] }
          : c
      )
    );
    setChatDraft('');
  };

  const carVehicles = useMemo(
    () => catalogVehicles.filter((v) => detectListingKind(v) === 'coche'),
    [catalogVehicles]
  );

  const classicVehicles = useMemo(
    () => carVehicles.filter((v) => isClassicVehicle(v)),
    [carVehicles]
  );

  const partsVehicles = useMemo(
    () => catalogVehicles.filter((v) => detectListingKind(v) === 'pieza'),
    [catalogVehicles]
  );

  const activeVehiclePool = useMemo(() => {
    if (classicPageOpen) return classicVehicles;
    if (carsTabOpen) return carVehicles;
    if (categoryFilter === 'classic') return classicVehicles;
    if (categoryFilter === 'modern') {
      return carVehicles.filter((v) => !isClassicVehicle(v));
    }
    return carVehicles;
  }, [classicPageOpen, carsTabOpen, categoryFilter, classicVehicles, carVehicles]);

  const oemFormSubtypes = useMemo(
    () => getSubtypesForType(oemPartTypeInput),
    [oemPartTypeInput]
  );

  const pubFormSubtypes = useMemo(
    () => getSubtypesForType(pubPartType),
    [pubPartType]
  );

  const allPreviousAndLearnedBrands = useMemo(() => {
    const unique = new Set<string>(PREVIOUS_CATALOG_BRANDS);
    for (const v of catalogVehicles) {
      const b = cleanDisplayText(v.brand);
      if (b) unique.add(b);
    }
    for (const stat of Object.values(modelStatsMap)) {
      if (stat.brand) unique.add(stat.brand);
    }
    for (const entry of Object.values(oemKnowledge)) {
      if (entry.brand) unique.add(entry.brand);
    }
    for (const pInfo of Object.values(plateMemory)) {
      if (pInfo.brand) unique.add(pInfo.brand);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [catalogVehicles, modelStatsMap, oemKnowledge, plateMemory]);

  // Cascada estricta compartida para vehículos (Inicio, Coches, Clásico)
  const carBrandOptions = useMemo<SelectOption[]>(
    () => allPreviousAndLearnedBrands.map((b) => ({ value: b, label: b })),
    [allPreviousAndLearnedBrands]
  );

  const carModelUnlocked = Boolean(carBrandFilter);
  const carModelOptions = useMemo<SelectOption[]>(() => {
    if (!carBrandFilter) return [];
    const unique = new Set(
      activeVehiclePool
        .filter(
          (v) =>
            cleanDisplayText(v.brand).toLowerCase() ===
            carBrandFilter.toLowerCase()
        )
        .map((v) => cleanDisplayText(v.model))
        .filter(Boolean)
    );
    for (const stat of Object.values(modelStatsMap)) {
      if (
        stat.model &&
        stat.brand.toLowerCase() === carBrandFilter.toLowerCase()
      ) {
        unique.add(stat.model);
      }
    }
    for (const pInfo of Object.values(plateMemory)) {
      if (
        pInfo.model &&
        pInfo.brand.toLowerCase() === carBrandFilter.toLowerCase()
      ) {
        unique.add(pInfo.model);
      }
    }
    return Array.from(unique)
      .sort((a, b) => a.localeCompare(b))
      .map((m) => ({ value: m, label: m }));
  }, [activeVehiclePool, carBrandFilter, modelStatsMap, plateMemory]);

  const afterCarModelVehicles = useMemo(
    () =>
      activeVehiclePool.filter((v) => {
        if (
          carBrandFilter &&
          cleanDisplayText(v.brand).toLowerCase() !==
            carBrandFilter.toLowerCase()
        ) {
          return false;
        }
        if (
          carModelFilter &&
          cleanDisplayText(v.model).toLowerCase() !==
            carModelFilter.toLowerCase()
        ) {
          return false;
        }
        return true;
      }),
    [activeVehiclePool, carBrandFilter, carModelFilter]
  );

  const carYearUnlocked = Boolean(carModelFilter);
  const carYearOptions = useMemo<SelectOption[]>(() => {
    if (!carModelFilter) return [];
    const unique = new Set<number>();
    for (const v of afterCarModelVehicles) {
      for (const y of expandManufacturingYears(v.manufacturing_years)) {
        unique.add(y);
      }
    }
    return Array.from(unique)
      .sort((a, b) => b - a)
      .map((y) => ({ value: String(y), label: `Desde ${y}` }));
  }, [afterCarModelVehicles, carModelFilter]);

  const afterCarYearVehicles = useMemo(() => {
    if (!carYearMinFilter) return afterCarModelVehicles;
    const minY = Number(carYearMinFilter);
    return afterCarModelVehicles.filter((v) => {
      const years = expandManufacturingYears(v.manufacturing_years);
      return years.length > 0 && Math.max(...years) >= minY;
    });
  }, [afterCarModelVehicles, carYearMinFilter]);

  const carFuelUnlocked = Boolean(carYearMinFilter);
  const carFuelOptions = useMemo<SelectOption[]>(() => {
    if (!carYearMinFilter) return [];
    const opts: SelectOption[] = [];
    if (afterCarYearVehicles.some((v) => matchesFuelFilter(v, 'diesel'))) {
      opts.push({ value: 'diesel', label: 'Diésel' });
    }
    if (afterCarYearVehicles.some((v) => matchesFuelFilter(v, 'gasolina'))) {
      opts.push({ value: 'gasolina', label: 'Gasolina' });
    }
    return opts;
  }, [afterCarYearVehicles, carYearMinFilter]);

  const afterCarFuelVehicles = useMemo(() => {
    if (!carFuelFilter) return afterCarYearVehicles;
    return afterCarYearVehicles.filter((v) =>
      matchesFuelFilter(v, carFuelFilter)
    );
  }, [afterCarYearVehicles, carFuelFilter]);

  const carPowerUnlocked = Boolean(carFuelFilter);
  const carPowerOptions = useMemo<SelectOption[]>(() => {
    if (!carFuelFilter) return [];
    const cvSet = new Set<number>();
    for (const v of afterCarFuelVehicles) {
      const p = getVehiclePowerInfo(v.engines);
      if (p) cvSet.add(p.max);
    }
    for (const preset of CAR_POWER_PRESETS) {
      cvSet.add(Number(preset));
    }
    return Array.from(cvSet)
      .sort((a, b) => a - b)
      .map((cv) => ({ value: String(cv), label: `Desde ${cv} CV` }));
  }, [afterCarFuelVehicles, carFuelFilter]);

  const afterCarPowerVehicles = useMemo(() => {
    if (!carPowerMinFilter) return afterCarFuelVehicles;
    const minCv = Number(carPowerMinFilter);
    return afterCarFuelVehicles.filter((v) => {
      const p = getVehiclePowerInfo(v.engines);
      return Boolean(p && p.max >= minCv);
    });
  }, [afterCarFuelVehicles, carPowerMinFilter]);

  const carTransmissionUnlocked = Boolean(carPowerMinFilter);
  const carTransmissionOptions = useMemo<SelectOption[]>(() => {
    if (!carPowerMinFilter) return [];
    const set = new Set<string>(MOBILE_DE_TRANSMISSIONS);
    for (const v of afterCarPowerVehicles) {
      const tr = detectTransmission(v);
      if (tr) set.add(tr);
    }
    return Array.from(set).map((tr) => ({ value: tr, label: tr }));
  }, [afterCarPowerVehicles, carPowerMinFilter]);

  const afterCarTransmissionVehicles = useMemo(() => {
    if (!carTransmissionFilter) return afterCarPowerVehicles;
    return afterCarPowerVehicles.filter(
      (v) =>
        detectTransmission(v).toLowerCase() ===
        carTransmissionFilter.toLowerCase()
    );
  }, [afterCarPowerVehicles, carTransmissionFilter]);

  const carBodyUnlocked = Boolean(carTransmissionFilter);
  const carBodyOptions = useMemo<SelectOption[]>(() => {
    if (!carTransmissionFilter) return [];
    const set = new Set<string>(MOBILE_DE_BODY_TYPES);
    for (const v of afterCarTransmissionVehicles) {
      const bt = cleanDisplayText(v.body_type);
      if (bt) set.add(bt);
    }
    return Array.from(set).map((bt) => ({ value: bt, label: bt }));
  }, [afterCarTransmissionVehicles, carTransmissionFilter]);

  const afterCarBodyVehicles = useMemo(() => {
    if (!carBodyTypeFilter) return afterCarTransmissionVehicles;
    return afterCarTransmissionVehicles.filter((v) => {
      const bt = cleanDisplayText(v.body_type).toLowerCase();
      return (
        bt === carBodyTypeFilter.toLowerCase() ||
        bt.includes(carBodyTypeFilter.toLowerCase())
      );
    });
  }, [afterCarTransmissionVehicles, carBodyTypeFilter]);

  const carColorUnlocked = Boolean(carBodyTypeFilter);
  const carColorOptions = useMemo<SelectOption[]>(() => {
    if (!carBodyTypeFilter) return [];
    const set = new Set<string>(MOBILE_DE_COLORS);
    for (const v of afterCarBodyVehicles) {
      const col = cleanDisplayText(v.color);
      if (col) set.add(col);
    }
    return Array.from(set).map((col) => ({ value: col, label: col }));
  }, [afterCarBodyVehicles, carBodyTypeFilter]);

  const afterCarColorVehicles = useMemo(() => {
    if (!carColorFilter) return afterCarBodyVehicles;
    return afterCarBodyVehicles.filter((v) => {
      const col = cleanDisplayText(v.color).toLowerCase();
      return (
        col === carColorFilter.toLowerCase() ||
        col.includes(carColorFilter.toLowerCase())
      );
    });
  }, [afterCarBodyVehicles, carColorFilter]);

  const carPriceUnlocked = Boolean(carColorFilter);
  const carPriceOptions = useMemo<SelectOption[]>(() => {
    if (!carColorFilter) return [];
    return CAR_PRICE_PRESETS.map((p) => ({
      value: p,
      label: `Hasta ${Number(p).toLocaleString('es-ES')} €`,
    }));
  }, [carColorFilter]);

  const afterCarPriceVehicles = useMemo(() => {
    if (!carPriceMaxFilter) return afterCarColorVehicles;
    const maxP = Number(carPriceMaxFilter);
    return afterCarColorVehicles.filter(
      (v) =>
        typeof v.price_eur === 'number' &&
        !Number.isNaN(v.price_eur) &&
        v.price_eur <= maxP
    );
  }, [afterCarColorVehicles, carPriceMaxFilter]);

  const carMileageUnlocked = Boolean(carPriceMaxFilter);
  const carMileageOptions = useMemo<SelectOption[]>(() => {
    if (!carPriceMaxFilter) return [];
    return CAR_MILEAGE_PRESETS.map((km) => ({
      value: km,
      label: `Hasta ${Number(km).toLocaleString('es-ES')} km`,
    }));
  }, [carPriceMaxFilter]);

  const activeCarCascadeCount = useMemo(
    () =>
      [
        carBrandFilter,
        carModelFilter,
        carYearMinFilter,
        carFuelFilter,
        carPowerMinFilter,
        carTransmissionFilter,
        carBodyTypeFilter,
        carColorFilter,
        carPriceMaxFilter,
        carMileageMaxFilter,
      ].filter(Boolean).length,
    [
      carBrandFilter,
      carModelFilter,
      carYearMinFilter,
      carFuelFilter,
      carPowerMinFilter,
      carTransmissionFilter,
      carBodyTypeFilter,
      carColorFilter,
      carPriceMaxFilter,
      carMileageMaxFilter,
    ]
  );

  // Cascada de desplegables para Piezas y recambios
  const partsTypeOptions = useMemo<SelectOption[]>(
    () => PART_TYPES.map((pt) => ({ value: pt, label: pt })),
    []
  );

  const partsSubtypeUnlocked = Boolean(partsTypeFilter);
  const partsSubtypeOptions = useMemo<SelectOption[]>(() => {
    if (!partsTypeFilter) return [];
    return getSubtypesForType(partsTypeFilter).map((sub) => ({
      value: sub,
      label: sub,
    }));
  }, [partsTypeFilter]);

  const partsBrandUnlocked = Boolean(partsSubtypeFilter);
  const partsBrandOptions = useMemo<SelectOption[]>(() => {
    if (!partsSubtypeFilter) return [];
    return allPreviousAndLearnedBrands.map((b) => ({ value: b, label: b }));
  }, [partsSubtypeFilter, allPreviousAndLearnedBrands]);

  const partsModelUnlocked = Boolean(partsBrandFilter);
  const partsModelOptions = useMemo<SelectOption[]>(() => {
    if (!partsBrandFilter) return [];
    const unique = new Set(
      catalogVehicles
        .filter(
          (v) =>
            cleanDisplayText(v.brand).toLowerCase() ===
            partsBrandFilter.toLowerCase()
        )
        .map((v) => cleanDisplayText(v.model))
        .filter(Boolean)
    );
    for (const stat of Object.values(modelStatsMap)) {
      if (
        stat.model &&
        stat.brand.toLowerCase() === partsBrandFilter.toLowerCase()
      ) {
        unique.add(stat.model);
      }
    }
    for (const pInfo of Object.values(plateMemory)) {
      if (
        pInfo.model &&
        pInfo.brand.toLowerCase() === partsBrandFilter.toLowerCase()
      ) {
        unique.add(pInfo.model);
      }
    }
    return Array.from(unique)
      .sort((a, b) => a.localeCompare(b))
      .map((m) => ({ value: m, label: m }));
  }, [partsBrandFilter, catalogVehicles, modelStatsMap, plateMemory]);

  const partsPriceUnlocked = Boolean(partsModelFilter);
  const partsPriceOptions = useMemo<SelectOption[]>(() => {
    if (!partsModelFilter) return [];
    return PART_PRICE_PRESETS.map((p) => ({
      value: p,
      label: `Hasta ${Number(p).toLocaleString('es-ES')} €`,
    }));
  }, [partsModelFilter]);

  const activePartsCascadeCount = useMemo(
    () =>
      [
        partsTypeFilter,
        partsSubtypeFilter,
        partsBrandFilter,
        partsModelFilter,
        partsTrimFilter,
        partsPriceMaxFilter,
      ].filter(Boolean).length,
    [
      partsTypeFilter,
      partsSubtypeFilter,
      partsBrandFilter,
      partsModelFilter,
      partsTrimFilter,
      partsPriceMaxFilter,
    ]
  );

  const resetCarCascadeFrom = (
    step:
      | 'brand'
      | 'model'
      | 'year'
      | 'fuel'
      | 'power'
      | 'transmission'
      | 'body'
      | 'color'
      | 'price'
  ) => {
    if (step === 'brand') {
      setCarModelFilter('');
      setCarYearMinFilter('');
      setCarFuelFilter('');
      setCarPowerMinFilter('');
      setCarTransmissionFilter('');
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'model') {
      setCarYearMinFilter('');
      setCarFuelFilter('');
      setCarPowerMinFilter('');
      setCarTransmissionFilter('');
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'year') {
      setCarFuelFilter('');
      setCarPowerMinFilter('');
      setCarTransmissionFilter('');
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'fuel') {
      setCarPowerMinFilter('');
      setCarTransmissionFilter('');
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'power') {
      setCarTransmissionFilter('');
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'transmission') {
      setCarBodyTypeFilter('');
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'body') {
      setCarColorFilter('');
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'color') {
      setCarPriceMaxFilter('');
      setCarMileageMaxFilter('');
      return;
    }
    if (step === 'price') {
      setCarMileageMaxFilter('');
    }
  };

  const resetPartsCascadeFrom = (
    step: 'type' | 'subtype' | 'brand' | 'model'
  ) => {
    if (step === 'type') {
      setPartsSubtypeFilter('');
      setPartsBrandFilter('');
      setPartsModelFilter('');
      setPartsTrimFilter('');
      setPartsPriceMaxFilter('');
      return;
    }
    if (step === 'subtype') {
      setPartsBrandFilter('');
      setPartsModelFilter('');
      setPartsTrimFilter('');
      setPartsPriceMaxFilter('');
      return;
    }
    if (step === 'brand') {
      setPartsModelFilter('');
      setPartsTrimFilter('');
      setPartsPriceMaxFilter('');
      return;
    }
    if (step === 'model') {
      setPartsPriceMaxFilter('');
    }
  };

  const learnedEntriesList = useMemo(
    () =>
      Object.values(oemKnowledge).sort((a, b) => b.seenCount - a.seenCount),
    [oemKnowledge]
  );

  const highStatModels = useMemo(
    () =>
      Object.values(modelStatsMap)
        .filter((m) => m.highStat)
        .sort((a, b) => b.count - a.count),
    [modelStatsMap]
  );

  const counts = useMemo(() => {
    const classicCount = classicVehicles.length;
    const partsCount = partsVehicles.length;
    const modernCount = Math.max(0, carVehicles.length - classicCount);
    return {
      all: carVehicles.length,
      modern: modernCount,
      classic: classicCount,
      parts: partsCount,
    };
  }, [carVehicles, classicVehicles, partsVehicles]);

  const publishAllBrands = useMemo(() => {
    const unique = new Set<string>(PREVIOUS_CATALOG_BRANDS);
    for (const v of catalogVehicles) {
      const b = cleanDisplayText(v.brand);
      if (b) unique.add(b);
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [catalogVehicles]);

  const publishFilteredPool = useMemo(() => {
    return catalogVehicles.filter((v) => {
      if (
        pubBrand &&
        cleanDisplayText(v.brand).toLowerCase() !==
          cleanDisplayText(pubBrand).toLowerCase()
      ) {
        return false;
      }
      if (
        pubModel &&
        cleanDisplayText(v.model).toLowerCase() !==
          cleanDisplayText(pubModel).toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [catalogVehicles, pubBrand, pubModel]);

  const publishModelsForBrand = useMemo(() => {
    const source = pubBrand
      ? catalogVehicles.filter(
          (v) =>
            cleanDisplayText(v.brand).toLowerCase() ===
            cleanDisplayText(pubBrand).toLowerCase()
        )
      : catalogVehicles;

    const unique = new Set(
      source.map((v) => cleanDisplayText(v.model)).filter(Boolean)
    );
    for (const stat of highStatModels) {
      if (
        !pubBrand ||
        stat.brand.toLowerCase() === pubBrand.toLowerCase()
      ) {
        unique.add(stat.model);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [catalogVehicles, pubBrand, highStatModels]);

  const publishYearOptions = useMemo(() => {
    const unique = new Set<number>();
    for (const v of publishFilteredPool) {
      for (const y of expandManufacturingYears(v.manufacturing_years)) {
        unique.add(y);
      }
    }
    return Array.from(unique).sort((a, b) => b - a);
  }, [publishFilteredPool]);

  const publishEngineOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const v of publishFilteredPool) {
      for (const token of parseTokens(v.engines)) {
        unique.add(token);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [publishFilteredPool]);

  const publishTrimOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const v of publishFilteredPool) {
      for (const token of parseTokens(v.trims)) {
        unique.add(token);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [publishFilteredPool]);

  const publishColorOptions = useMemo(() => {
    const unique = new Set(MOBILE_DE_COLORS);
    for (const v of publishFilteredPool) {
      const cleaned = cleanDisplayText(v.color);
      if (cleaned) {
        unique.add(cleaned);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [publishFilteredPool]);

  const publishBodyTypeOptions = useMemo(() => {
    const unique = new Set(MOBILE_DE_BODY_TYPES);
    for (const v of publishFilteredPool) {
      const cleaned = cleanDisplayText(v.body_type);
      if (cleaned) {
        unique.add(cleaned);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [publishFilteredPool]);

  const filteredVehicles = useMemo(() => {
    if (aiPageOpen && !aiHasSearched) {
      return [];
    }

    if (aiPageOpen) {
      const query = searchQuery.toLowerCase().trim();
      return activeVehiclePool.filter((vehicle) => {
        const cleanBrand = cleanDisplayText(vehicle.brand);
        const cleanModel = cleanDisplayText(vehicle.model);
        if (
          selectedBrand &&
          cleanBrand.toLowerCase() !== selectedBrand.toLowerCase()
        )
          return false;
        if (
          selectedModel &&
          cleanModel.toLowerCase() !== selectedModel.toLowerCase()
        )
          return false;
        const vehicleYears = expandManufacturingYears(
          vehicle.manufacturing_years
        );
        if (selectedYear && !vehicleYears.includes(Number(selectedYear))) {
          return false;
        }
        if (!matchesPowerSlider(vehicle, powerFilterActive, selectedCv)) {
          return false;
        }
        if (selectedFuel && !matchesFuelFilter(vehicle, selectedFuel)) {
          return false;
        }
        if (!query) return true;
        const searchableText = [
          cleanBrand,
          cleanModel,
          cleanDisplayText(vehicle.chassis_code),
          cleanDisplayText(vehicle.body_type),
          cleanDisplayText(vehicle.color),
          cleanDisplayText(vehicle.description),
          parseTokens(vehicle.engines).join(' '),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchableText.includes(query);
      });
    }

    if (partsPageOpen) {
      const qLower = partsSearchQuery.toLowerCase().trim();
      const oemNorm = normalizeOemCode(oemInput);
      const trimLower = cleanDisplayText(partsTrimFilter).toLowerCase();
      const maxPriceNum = partsPriceMaxFilter
        ? Number(partsPriceMaxFilter)
        : null;

      return partsVehicles.filter((item) => {
        if (
          partsTypeFilter &&
          detectPartCategory(item).toLowerCase() !==
            partsTypeFilter.toLowerCase()
        ) {
          return false;
        }
        if (
          partsSubtypeFilter &&
          detectPartSubtype(item).toLowerCase() !==
            partsSubtypeFilter.toLowerCase()
        ) {
          return false;
        }
        if (
          partsBrandFilter &&
          cleanDisplayText(item.brand).toLowerCase() !==
            partsBrandFilter.toLowerCase()
        ) {
          return false;
        }
        if (
          partsModelFilter &&
          cleanDisplayText(item.model).toLowerCase() !==
            partsModelFilter.toLowerCase()
        ) {
          return false;
        }
        if (trimLower) {
          const itemTrims = parseTokens(item.trims).join(' ').toLowerCase();
          const itemDesc = `${cleanDisplayText(item.title)} ${cleanDisplayText(
            item.description
          )}`.toLowerCase();
          if (!itemTrims.includes(trimLower) && !itemDesc.includes(trimLower)) {
            return false;
          }
        }
        if (maxPriceNum && !Number.isNaN(maxPriceNum) && maxPriceNum > 0) {
          if (
            typeof item.price_eur !== 'number' ||
            Number.isNaN(item.price_eur) ||
            item.price_eur > maxPriceNum
          ) {
            return false;
          }
        }
        const itemOem = normalizeOemCode(
          item.oem_code ||
            extractOemFromText(`${item.title || ''} ${item.description || ''}`)
        );
        if (oemNorm) {
          const matchesOem =
            itemOem.includes(oemNorm) ||
            `${cleanDisplayText(item.title)} ${cleanDisplayText(item.description)}`
              .toUpperCase()
              .includes(oemNorm);
          if (!matchesOem) return false;
        }
        if (!qLower) return true;
        const searchable = [
          cleanDisplayText(item.title),
          detectPartCategory(item),
          detectPartSubtype(item),
          cleanDisplayText(item.oem_code),
          cleanDisplayText(item.license_plate),
          cleanDisplayText(item.brand),
          cleanDisplayText(item.model),
          cleanDisplayText(item.chassis_code),
          cleanDisplayText(item.body_type),
          cleanDisplayText(item.color),
          cleanDisplayText(item.description),
          cleanDisplayText(item.manufacturing_years),
          parseTokens(item.engines).join(' '),
          parseTokens(item.trims).join(' '),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return searchable.includes(qLower);
      });
    }

    // Mismo motor de filtrado para Inicio, Coches y Clásico
    const activeQ = (
      classicPageOpen
        ? classicSearchQuery
        : carsTabOpen
        ? carSearchQuery
        : searchQuery
    )
      .trim()
      .toLowerCase();
    const maxMileageNum = carMileageMaxFilter
      ? Number(carMileageMaxFilter)
      : null;

    return afterCarPriceVehicles.filter((vehicle) => {
      if (maxMileageNum && !Number.isNaN(maxMileageNum) && maxMileageNum > 0) {
        if (
          typeof vehicle.mileage_km !== 'number' ||
          Number.isNaN(vehicle.mileage_km) ||
          vehicle.mileage_km > maxMileageNum
        ) {
          return false;
        }
      }
      if (!activeQ) return true;
      const searchable = [
        cleanDisplayText(vehicle.brand),
        cleanDisplayText(vehicle.model),
        cleanDisplayText(vehicle.title),
        cleanDisplayText(vehicle.chassis_code),
        cleanDisplayText(vehicle.body_type),
        cleanDisplayText(vehicle.color),
        cleanDisplayText(vehicle.description),
        cleanDisplayText(vehicle.manufacturing_years),
        detectTransmission(vehicle),
        parseTokens(vehicle.engines).join(' '),
        parseTokens(vehicle.trims).join(' '),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return searchable.includes(activeQ);
    });
  }, [
    aiPageOpen,
    aiHasSearched,
    activeVehiclePool,
    searchQuery,
    selectedBrand,
    selectedModel,
    selectedYear,
    powerFilterActive,
    selectedCv,
    selectedFuel,
    partsPageOpen,
    partsSearchQuery,
    partsTypeFilter,
    partsSubtypeFilter,
    partsBrandFilter,
    partsModelFilter,
    partsTrimFilter,
    partsPriceMaxFilter,
    partsVehicles,
    oemInput,
    classicPageOpen,
    classicSearchQuery,
    carsTabOpen,
    carSearchQuery,
    afterCarPriceVehicles,
    carMileageMaxFilter,
  ]);

  const handleLookupPlate = () => {
    const cleanPlate = normalizePlate(plateInput);
    if (!cleanPlate) {
      setPlateFeedback('Introduce una matrícula para consultar modelo y acabado.');
      return;
    }

    const resolved = resolvePlateLookup(
      cleanPlate,
      plateMemory,
      catalogVehicles
    );
    if (!resolved) return;

    const mergedBrand = cleanDisplayText(oemBrandInput) || resolved.brand;
    const mergedModel = cleanDisplayText(oemModelInput) || resolved.model;
    const mergedTrim = cleanDisplayText(oemTrimInput) || resolved.trim;
    const mergedEngine = cleanDisplayText(oemEngineInput) || resolved.engine;

    const finalInfo: PlateVehicleInfo = {
      ...resolved,
      brand: mergedBrand,
      model: mergedModel,
      trim: mergedTrim,
      engine: mergedEngine,
    };

    setPlateLookup(finalInfo);

    if (mergedBrand) {
      setPartsBrandFilter(mergedBrand);
      setOemBrandInput(mergedBrand);
    }
    if (mergedModel) {
      setPartsModelFilter(mergedModel);
      setOemModelInput(mergedModel);
      recordModelStatistic(mergedBrand, mergedModel);
    }
    if (mergedTrim) {
      setPartsTrimFilter(mergedTrim);
      setOemTrimInput(mergedTrim);
    }
    if (mergedEngine) {
      setOemEngineInput(mergedEngine);
    }

    if (mergedBrand || mergedModel || mergedTrim || mergedEngine) {
      setPlateMemory((prev) => ({
        ...prev,
        [cleanPlate]: { ...finalInfo, source: 'memory' },
      }));
      setPlateFeedback(
        `Matrícula ${formatPlateDisplay(cleanPlate)} vinculada: ${[
          mergedBrand,
          mergedModel,
          mergedTrim,
          mergedEngine,
        ]
          .filter(Boolean)
          .join(' · ')}.`
      );
    } else {
      setPlateFeedback(
        `Matrícula ${formatPlateDisplay(cleanPlate)}${
          resolved.yearRange ? ` (${resolved.yearRange})` : ''
        }: indica o selecciona marca, modelo y acabado para aplicarlo al filtro.`
      );
    }
  };

  const handleSavePlateVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlate = normalizePlate(plateInput);
    const cleanBrand = cleanDisplayText(oemBrandInput) || plateLookup?.brand || '';
    const cleanModel = cleanDisplayText(oemModelInput) || plateLookup?.model || '';
    const cleanTrim = cleanDisplayText(oemTrimInput) || plateLookup?.trim || '';
    const cleanEngine =
      cleanDisplayText(oemEngineInput) || plateLookup?.engine || '';

    if (!cleanPlate && !cleanBrand && !cleanModel && !cleanTrim) {
      setPlateFeedback(
        'Indica la matrícula o los datos de marca, modelo y acabado.'
      );
      return;
    }

    if (cleanPlate) {
      const savedEntry: PlateVehicleInfo = {
        plate: cleanPlate,
        brand: cleanBrand,
        model: cleanModel,
        trim: cleanTrim,
        engine: cleanEngine,
        yearRange:
          plateLookup?.yearRange || estimateYearRangeFromPlate(cleanPlate),
        source: 'memory',
      };
      setPlateMemory((prev) => ({ ...prev, [cleanPlate]: savedEntry }));
      setPlateLookup(savedEntry);
    }

    if (cleanBrand) setPartsBrandFilter(cleanBrand);
    if (cleanModel) {
      setPartsModelFilter(cleanModel);
      recordModelStatistic(cleanBrand, cleanModel);
    }
    if (cleanTrim) setPartsTrimFilter(cleanTrim);

    setPlateFeedback(
      `Datos aplicados a Piezas y recambios${
        cleanPlate ? ` para matrícula ${formatPlateDisplay(cleanPlate)}` : ''
      }.`
    );
  };

  const handleDecodeOem = () => {
    const raw =
      oemInput.trim() || oemPartTitleInput.trim() || oemPartSubtypeInput.trim();
    if (!raw) {
      setOemFeedback('Escribe una referencia OEM o el nombre de una pieza.');
      return;
    }

    const result = resolveOemPart(
      raw,
      oemKnowledge,
      catalogVehicles,
      `${oemPartTypeInput} ${oemPartSubtypeInput} ${oemPartTitleInput}`
    );
    setOemLookup(result);

    const activeCategory = oemPartTypeInput || result.category;
    const validSubtypes = getSubtypesForType(activeCategory);
    const activeSubtype = validSubtypes.includes(oemPartSubtypeInput)
      ? oemPartSubtypeInput
      : result.subtype && validSubtypes.includes(result.subtype)
      ? result.subtype
      : validSubtypes[0];
    const activeBrand = oemBrandInput || result.suggestedBrand;
    const activeModel = oemModelInput || result.suggestedModel;

    setOemPartTypeInput(activeCategory);
    setOemPartSubtypeInput(activeSubtype);
    if (!oemPartTitleInput && (result.partName || activeSubtype)) {
      setOemPartTitleInput(result.partName || activeSubtype);
    }
    if (!oemBrandInput && result.suggestedBrand) {
      setOemBrandInput(result.suggestedBrand);
    }
    if (!oemModelInput && result.suggestedModel) {
      setOemModelInput(result.suggestedModel);
    }
    if (!oemEngineInput && result.suggestedEngine) {
      setOemEngineInput(result.suggestedEngine);
    }

    if (result.normalizedOem || result.partName || activeSubtype) {
      learnOemEntry({
        oem: result.normalizedOem,
        partName: oemPartTitleInput || result.partName || activeSubtype,
        category: activeCategory,
        subtype: activeSubtype,
        brand: activeBrand,
        model: activeModel,
        engine: oemEngineInput || result.suggestedEngine,
        priceEur: oemPriceInput ? Number(oemPriceInput) : null,
      });
    }

    setOemFeedback(`OEM ${result.normalizedOem || raw} registrado en memoria.`);
  };

  const handleSaveAndPublishLearnedPart = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOem = normalizeOemCode(oemInput);
    const cleanPlate = normalizePlate(plateInput);
    const cleanType =
      cleanDisplayText(oemPartTypeInput) || oemLookup?.category || PART_TYPES[0];
    const validSubtypes = getSubtypesForType(cleanType);
    const cleanSubtype =
      (cleanDisplayText(oemPartSubtypeInput) &&
      validSubtypes.includes(cleanDisplayText(oemPartSubtypeInput))
        ? cleanDisplayText(oemPartSubtypeInput)
        : oemLookup?.subtype) || validSubtypes[0];
    const cleanTitle =
      cleanDisplayText(oemPartTitleInput) ||
      oemLookup?.partName ||
      cleanSubtype;
    const cleanBrand = cleanDisplayText(oemBrandInput);
    const cleanModel = cleanDisplayText(oemModelInput);
    const cleanTrim = cleanDisplayText(oemTrimInput);
    const cleanEngine = cleanDisplayText(oemEngineInput);
    const numPrice = oemPriceInput ? Number(oemPriceInput) : null;

    if (!cleanOem && !cleanTitle && !cleanSubtype) {
      setOemFeedback('Indica al menos una referencia OEM o el nombre de la pieza.');
      return;
    }

    learnOemEntry({
      oem: cleanOem,
      partName: cleanTitle,
      category: cleanType,
      subtype: cleanSubtype,
      brand: cleanBrand,
      model: cleanModel,
      engine: cleanEngine,
      priceEur: numPrice && !Number.isNaN(numPrice) ? numPrice : null,
    });

    if (cleanPlate && (cleanBrand || cleanModel || cleanTrim || cleanEngine)) {
      setPlateMemory((prev) => ({
        ...prev,
        [cleanPlate]: {
          plate: cleanPlate,
          brand: cleanBrand,
          model: cleanModel,
          trim: cleanTrim,
          engine: cleanEngine,
          yearRange:
            plateLookup?.yearRange || estimateYearRangeFromPlate(cleanPlate),
          source: 'memory',
        },
      }));
    }

    const newPartListing: Vehicle = {
      id: `part-${Date.now()}`,
      kind: 'pieza',
      part_type: cleanType,
      part_subtype: cleanSubtype,
      oem_code: cleanOem || null,
      license_plate: cleanPlate || null,
      title: cleanTitle,
      brand: cleanBrand,
      model: cleanModel,
      trims: cleanTrim ? [cleanTrim] : null,
      engines: cleanEngine ? [cleanEngine] : null,
      price_eur: numPrice && !Number.isNaN(numPrice) ? numPrice : null,
      description: [
        `${cleanType} · ${cleanSubtype}`,
        cleanOem ? `OEM ${cleanOem}` : '',
        cleanPlate ? `Matrícula ${formatPlateDisplay(cleanPlate)}` : '',
        cleanTrim ? `Acabado ${cleanTrim}` : '',
        cleanTitle,
      ]
        .filter(Boolean)
        .join(' · '),
      seller_profile: activeProfile
        ? {
            id: activeProfile.id,
            displayName: activeProfile.displayName,
            role: activeProfile.role,
            proSubtype: activeProfile.proSubtype,
            city: activeProfile.city,
          }
        : null,
    };

    setCatalogVehicles((prev) => [newPartListing, ...prev]);
    setOemFeedback(`Pieza "${cleanTitle}" publicada en el catálogo.`);
  };

  const closeAllFilterPanels = () => {
    setCarFilterPanelOpen(false);
    setHomeFilterPanelOpen(false);
    setClassicFilterPanelOpen(false);
    setPartsFilterPanelOpen(false);
  };

  const handleOpenCarsTab = () => {
    setCarsTabOpen(true);
    closeAllFilterPanels();
    setCarSearchQuery('');
    setCarBrandFilter('');
    resetCarCascadeFrom('brand');
    setExploreFilters({
      q: '',
      kind: 'coche',
      country: '',
      brand: '',
      yearMin: '',
      priceMax: '',
      sort: 'recientes',
    });
    setAiPageOpen(false);
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiHasSearched(false);
    setPublishOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenAiPage = () => {
    setAiPageOpen(true);
    setAiHasSearched(false);
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiPrompt('');
    setSearchQuery('');
    setCategoryFilter('all');
    setPublishOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenClassicPage = () => {
    setClassicPageOpen(true);
    setClassicSearchQuery('');
    setCarBrandFilter('');
    resetCarCascadeFrom('brand');
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setPartsPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiPageOpen(false);
    setAiHasSearched(false);
    setPublishOpen(false);
    setCategoryFilter('classic');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenPartsPage = () => {
    setPartsPageOpen(true);
    setPartsSearchQuery('');
    setPartsTypeFilter('');
    resetPartsCascadeFrom('type');
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setClassicPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiPageOpen(false);
    setAiHasSearched(false);
    setPublishOpen(false);
    setCategoryFilter('all');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenMessagesPage = () => {
    setMessagesPageOpen(true);
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setProfilesPageOpen(false);
    setAiPageOpen(false);
    setAiHasSearched(false);
    setPublishOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenProfilesPage = () => {
    setProfilesPageOpen(true);
    setMessagesPageOpen(false);
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setAiPageOpen(false);
    setAiHasSearched(false);
    setPublishOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const clearFilters = () => {
    setExploreFilters({
      q: '',
      kind: '',
      country: '',
      brand: '',
      yearMin: '',
      priceMax: '',
      sort: 'recientes',
    });
    setCarSearchQuery('');
    setCarBrandFilter('');
    resetCarCascadeFrom('brand');
    setClassicSearchQuery('');
    setPartsSearchQuery('');
    setPartsTypeFilter('');
    resetPartsCascadeFrom('type');
    setPlateInput('');
    setPlateLookup(null);
    setPlateFeedback(null);
    setOemTrimInput('');
    setOemInput('');
    setOemLookup(null);
    setOemFeedback(null);
    setSearchQuery('');
    setCategoryFilter(classicPageOpen ? 'classic' : 'all');
    setSelectedBrand('');
    setSelectedModel('');
    setSelectedYear('');
    setPowerFilterActive(false);
    setSelectedCv(150);
    setSelectedFuel('');
    setSelectedDisplacement('');
    setSelectedEngine('');
    setSelectedTrim('');
    setAiHasSearched(false);
  };

  const handleResetToHome = () => {
    setCarsTabOpen(false);
    closeAllFilterPanels();
    setAiPageOpen(false);
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiHasSearched(false);
    setCategoryFilter('all');
    clearFilters();
    setPublishOpen(false);
    setPubStatusMessage(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (carBrandFilter || carModelFilter) {
      recordModelStatistic(carBrandFilter, carModelFilter);
    }
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = aiPrompt.trim();
    if (!trimmed) return;

    setCarsTabOpen(false);
    closeAllFilterPanels();
    setClassicPageOpen(false);
    setPartsPageOpen(false);
    setMessagesPageOpen(false);
    setProfilesPageOpen(false);
    setAiPageOpen(true);
    setAiHasSearched(true);

    const parsed = interpretPrompt(trimmed, catalogVehicles);

    if (parsed.model) {
      recordModelStatistic(parsed.brand, parsed.model);
    }

    setCategoryFilter(parsed.category);
    setSelectedBrand(parsed.brand);
    setSelectedModel(parsed.model);
    setSelectedYear(parsed.year);
    setPowerFilterActive(parsed.powerActive);
    setSelectedCv(parsed.targetCv);
    setSelectedFuel(parsed.fuel);
    setSelectedDisplacement('');
    setSelectedEngine('');
    setSelectedTrim('');
    setSearchQuery(parsed.keyword);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPubPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRunListingAi = () => {
    const numericPrice = pubPrice ? Number(pubPrice) : null;

    const generatedDesc = buildAiDescription({
      brand: pubBrand,
      model: pubModel,
      year: pubYear,
      engine: pubEngine,
      cv: pubCv,
      trim: pubTrim,
      color: pubColor,
      bodyType: pubBodyType,
      mileageKm: pubMileage,
      transmission: pubTransmission,
      isClassic: pubIsClassic,
      notes: pubNotes,
    });

    const priceAdvice = buildAiPriceAdvice({
      vehicles: catalogVehicles,
      brand: pubBrand,
      model: pubModel,
      isClassic: pubIsClassic,
      askingPrice:
        numericPrice && !Number.isNaN(numericPrice) ? numericPrice : null,
    });

    setPubDescription(generatedDesc);
    setPubPriceAdvice(priceAdvice);
    if (!pubPrice && priceAdvice) {
      setPubPrice(String(priceAdvice.average));
    }
    setPubStatusMessage(
      priceAdvice
        ? 'Descripción y referencia de anuncios generadas.'
        : 'Descripción generada. Aún no hay anuncios previos para calcular media de precio.'
    );
  };

  const handlePublishListing = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBrand = cleanDisplayText(pubBrand);
    const finalModel = cleanDisplayText(pubModel);
    const cleanOem = normalizeOemCode(pubOem);
    const cleanPlate = normalizePlate(pubLicensePlate);
    const cleanPartTitle = cleanDisplayText(pubPartTitle);
    const cleanPartType = cleanDisplayText(pubPartType) || PART_TYPES[0];
    const validSubtypes = getSubtypesForType(cleanPartType);
    const cleanPartSubtype =
      cleanDisplayText(pubPartSubtype) &&
      validSubtypes.includes(cleanDisplayText(pubPartSubtype))
        ? cleanDisplayText(pubPartSubtype)
        : validSubtypes[0];

    if (!finalBrand || !finalModel) {
      setPubStatusMessage('Indica o selecciona al menos la marca y el modelo.');
      return;
    }

    recordModelStatistic(finalBrand, finalModel);

    const numericCv = Number(pubCv);
    const cleanEng = cleanDisplayText(pubEngine);
    const engineTokens: string[] = [];
    if (cleanEng) {
      engineTokens.push(
        numericCv > 0 && !/cv/i.test(cleanEng)
          ? `${cleanEng} ${numericCv} CV`
          : cleanEng
      );
    } else if (numericCv > 0) {
      engineTokens.push(`${numericCv} CV`);
    }

    const numericPrice = pubPrice ? Number(pubPrice) : null;
    const numericMileage = pubMileage ? Number(pubMileage) : null;

    const finalDescription =
      cleanDisplayText(pubDescription) ||
      buildAiDescription({
        brand: finalBrand,
        model: finalModel,
        year: pubYear,
        engine: cleanEng,
        cv: pubCv,
        trim: pubTrim,
        color: pubColor,
        bodyType: pubBodyType,
        mileageKm: pubMileage,
        transmission: pubTransmission,
        isClassic: pubIsClassic,
        notes: pubNotes,
      });

    if (cleanPlate) {
      setPlateMemory((prev) => ({
        ...prev,
        [cleanPlate]: {
          plate: cleanPlate,
          brand: finalBrand,
          model: finalModel,
          trim: cleanDisplayText(pubTrim),
          engine: cleanEng,
          yearRange:
            formatYearRange(pubYear) || estimateYearRangeFromPlate(cleanPlate),
          source: 'memory',
        },
      }));
    }

    if (pubKind === 'pieza' || cleanOem || cleanPartTitle) {
      learnOemEntry({
        oem: cleanOem,
        partName: cleanPartTitle || cleanPartSubtype || finalDescription,
        category: cleanPartType,
        subtype: cleanPartSubtype,
        brand: finalBrand,
        model: finalModel,
        engine: cleanEng,
        priceEur: numericPrice && !Number.isNaN(numericPrice) ? numericPrice : null,
      });
    }

    const newListing: Vehicle = {
      id: `listing-${Date.now()}`,
      kind: pubKind,
      part_type: pubKind === 'pieza' ? cleanPartType : null,
      part_subtype: pubKind === 'pieza' ? cleanPartSubtype : null,
      oem_code: cleanOem || null,
      license_plate: cleanPlate || null,
      title: cleanPartTitle || (pubKind === 'pieza' ? cleanPartSubtype : null),
      brand: finalBrand,
      model: finalModel,
      manufacturing_years: cleanDisplayText(pubYear) || null,
      engines: engineTokens.length > 0 ? engineTokens : null,
      trims: cleanDisplayText(pubTrim) ? [cleanDisplayText(pubTrim)] : null,
      transmission: cleanDisplayText(pubTransmission) || null,
      color: cleanDisplayText(pubColor) || null,
      body_type: cleanDisplayText(pubBodyType) || null,
      mileage_km:
        numericMileage && !Number.isNaN(numericMileage) ? numericMileage : null,
      is_classic: pubIsClassic,
      price_eur:
        numericPrice && !Number.isNaN(numericPrice) ? numericPrice : null,
      description: finalDescription,
      photos: pubPhotos,
      seller_profile: activeProfile
        ? {
            id: activeProfile.id,
            displayName: activeProfile.displayName,
            role: activeProfile.role,
            proSubtype: activeProfile.proSubtype,
            city: activeProfile.city,
          }
        : null,
    };

    setCatalogVehicles((prev) => [newListing, ...prev]);
    setPubStatusMessage(
      `Anuncio publicado como ${activeProfile?.displayName || 'Particular'} (${formatProfileBadge(activeProfile)}).`
    );
    setPublishOpen(false);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const formatList = (value?: string[] | string | null) => {
    const tokens = parseTokens(value);
    return tokens.length > 0 ? tokens.join(', ') : '';
  };

  const selectClass =
    'w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 shadow-2xs transition hover:border-neutral-300 focus:border-neutral-900 focus:outline-none disabled:cursor-not-allowed disabled:border-neutral-100 disabled:bg-neutral-100 disabled:text-neutral-400';

  const isAnyDedicatedViewOpen =
    carsTabOpen ||
    classicPageOpen ||
    partsPageOpen ||
    aiPageOpen ||
    messagesPageOpen ||
    profilesPageOpen;

  const showResultsSection =
    !messagesPageOpen && !profilesPageOpen && (!aiPageOpen || aiHasSearched);

  const renderVehicleCascadePanel = () => (
    <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
          Selección encadenada por desplegables
        </span>
        <button
          type="button"
          onClick={() => {
            setCarBrandFilter('');
            resetCarCascadeFrom('brand');
          }}
          className="text-xs font-semibold text-neutral-600 underline hover:text-neutral-950"
        >
          Reiniciar selecciones
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <CascadeSelect
          stepNumber={1}
          label="Marca"
          value={carBrandFilter}
          options={carBrandOptions}
          disabled={false}
          placeholder="Selecciona marca"
          onChange={(val) => {
            setCarBrandFilter(val);
            if (val) recordModelStatistic(val, '');
            resetCarCascadeFrom('brand');
          }}
        />

        <CascadeSelect
          stepNumber={2}
          label="Modelo"
          value={carModelFilter}
          options={carModelOptions}
          disabled={!carModelUnlocked}
          placeholder={
            carModelUnlocked ? 'Selecciona modelo' : 'Elige marca primero'
          }
          onChange={(val) => {
            setCarModelFilter(val);
            if (val) recordModelStatistic(carBrandFilter, val);
            resetCarCascadeFrom('model');
          }}
        />

        <CascadeSelect
          stepNumber={3}
          label="1ª matriculación / Año"
          value={carYearMinFilter}
          options={carYearOptions}
          disabled={!carYearUnlocked}
          placeholder={
            carYearUnlocked ? 'Selecciona año' : 'Elige modelo primero'
          }
          onChange={(val) => {
            setCarYearMinFilter(val);
            resetCarCascadeFrom('year');
          }}
        />

        <CascadeSelect
          stepNumber={4}
          label="Combustible"
          value={carFuelFilter}
          options={carFuelOptions}
          disabled={!carFuelUnlocked}
          placeholder={
            carFuelUnlocked ? 'Selecciona combustible' : 'Elige año primero'
          }
          onChange={(val) => {
            setCarFuelFilter(val as FuelFilter);
            resetCarCascadeFrom('fuel');
          }}
        />

        <CascadeSelect
          stepNumber={5}
          label="Potencia mín. (CV)"
          value={carPowerMinFilter}
          options={carPowerOptions}
          disabled={!carPowerUnlocked}
          placeholder={
            carPowerUnlocked
              ? 'Selecciona potencia'
              : 'Elige combustible primero'
          }
          onChange={(val) => {
            setCarPowerMinFilter(val);
            resetCarCascadeFrom('power');
          }}
        />

        <CascadeSelect
          stepNumber={6}
          label="Cambio"
          value={carTransmissionFilter}
          options={carTransmissionOptions}
          disabled={!carTransmissionUnlocked}
          placeholder={
            carTransmissionUnlocked
              ? 'Selecciona cambio'
              : 'Elige potencia primero'
          }
          onChange={(val) => {
            setCarTransmissionFilter(val);
            resetCarCascadeFrom('transmission');
          }}
        />

        <CascadeSelect
          stepNumber={7}
          label="Carrocería"
          value={carBodyTypeFilter}
          options={carBodyOptions}
          disabled={!carBodyUnlocked}
          placeholder={
            carBodyUnlocked
              ? 'Selecciona carrocería'
              : 'Elige cambio primero'
          }
          onChange={(val) => {
            setCarBodyTypeFilter(val);
            resetCarCascadeFrom('body');
          }}
        />

        <CascadeSelect
          stepNumber={8}
          label="Color exterior"
          value={carColorFilter}
          options={carColorOptions}
          disabled={!carColorUnlocked}
          placeholder={
            carColorUnlocked
              ? 'Selecciona color'
              : 'Elige carrocería primero'
          }
          onChange={(val) => {
            setCarColorFilter(val);
            resetCarCascadeFrom('color');
          }}
        />

        <CascadeSelect
          stepNumber={9}
          label="Precio máx. (€)"
          value={carPriceMaxFilter}
          options={carPriceOptions}
          disabled={!carPriceUnlocked}
          placeholder={
            carPriceUnlocked
              ? 'Selecciona precio máx.'
              : 'Elige color primero'
          }
          onChange={(val) => {
            setCarPriceMaxFilter(val);
            resetCarCascadeFrom('price');
          }}
        />

        <CascadeSelect
          stepNumber={10}
          label="Km máx."
          value={carMileageMaxFilter}
          options={carMileageOptions}
          disabled={!carMileageUnlocked}
          placeholder={
            carMileageUnlocked
              ? 'Selecciona km máx.'
              : 'Elige precio máx. primero'
          }
          onChange={(val) => {
            setCarMileageMaxFilter(val);
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-neutral-900 [background-image:linear-gradient(to_right,rgba(0,0,0,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.035)_1px,transparent_1px)] [background-size:28px_28px]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200/80 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleResetToHome}
              aria-label="V8piston - Ir al inicio"
              className="flex cursor-pointer items-center rounded-xl transition hover:opacity-80 focus:outline-none"
            >
              <BrandLogo badgeClassName="h-9 w-11" showWordmark={true} />
            </button>

            <nav className="ml-6 hidden items-center gap-6 text-sm font-medium text-neutral-600 md:flex">
              <button
                type="button"
                onClick={handleOpenCarsTab}
                className={joinClasses(
                  'transition hover:text-neutral-950',
                  carsTabOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                Coches
              </button>
              <button
                type="button"
                onClick={handleOpenAiPage}
                className={joinClasses(
                  'font-semibold text-neutral-900 transition hover:text-neutral-600',
                  aiPageOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                Asistente IA
              </button>
              <button
                type="button"
                onClick={handleOpenClassicPage}
                className={joinClasses(
                  'transition hover:text-neutral-950',
                  classicPageOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                Clásico
              </button>
              <button
                type="button"
                onClick={handleOpenPartsPage}
                className={joinClasses(
                  'transition hover:text-neutral-950',
                  partsPageOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                Piezas y recambios
              </button>
              <button
                type="button"
                onClick={handleOpenMessagesPage}
                className={joinClasses(
                  'inline-flex items-center gap-1.5 transition hover:text-neutral-950',
                  messagesPageOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                <span>Mensajes</span>
                {totalUnreadMessages > 0 && (
                  <span className="rounded-full bg-neutral-950 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
                    {totalUnreadMessages}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={handleOpenProfilesPage}
                className={joinClasses(
                  'inline-flex items-center gap-1.5 transition hover:text-neutral-950',
                  profilesPageOpen &&
                    'font-bold text-neutral-950 underline underline-offset-4'
                )}
              >
                <span>Perfiles</span>
                <span className="rounded-full border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-bold text-neutral-800">
                  {formatProfileBadge(activeProfile)}
                </span>
              </button>
            </nav>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenCarsTab}
              className={joinClasses(
                'rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition md:hidden',
                carsTabOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              Coches
            </button>
            <button
              type="button"
              onClick={handleOpenClassicPage}
              className={joinClasses(
                'rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition md:hidden',
                classicPageOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              Clásico
            </button>
            <button
              type="button"
              onClick={handleOpenPartsPage}
              className={joinClasses(
                'rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition md:hidden',
                partsPageOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              Piezas y recambios
            </button>
            <button
              type="button"
              onClick={handleOpenMessagesPage}
              className={joinClasses(
                'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition md:hidden',
                messagesPageOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              <span>Mensajes</span>
              {totalUnreadMessages > 0 && (
                <span className="rounded-full bg-neutral-950 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white">
                  {totalUnreadMessages}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={handleOpenProfilesPage}
              className={joinClasses(
                'rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition md:hidden',
                profilesPageOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              Perfiles
            </button>
            <button
              type="button"
              onClick={handleOpenAiPage}
              className={joinClasses(
                'rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-2xs transition',
                aiPageOpen
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
              )}
            >
              Asistente IA
            </button>
            <button
              type="button"
              onClick={() => {
                setCarsTabOpen(false);
                closeAllFilterPanels();
                setAiPageOpen(false);
                setClassicPageOpen(false);
                setPartsPageOpen(false);
                setMessagesPageOpen(false);
                setProfilesPageOpen(false);
                setAiHasSearched(false);
                setPublishOpen((prev) => !prev);
              }}
              className="rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-neutral-800"
            >
              {publishOpen ? 'Cerrar anuncio' : 'Publicar anuncio'}
            </button>
          </div>
        </header>

        {pubStatusMessage && !publishOpen && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <span>{pubStatusMessage}</span>
            <button
              type="button"
              onClick={() => setPubStatusMessage(null)}
              className="text-xs font-bold underline"
            >
              Ocultar
            </button>
          </div>
        )}

        {publishOpen && !isAnyDedicatedViewOpen && (
          <section className="rounded-3xl border border-neutral-300 bg-white p-6 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                  PUBLICAR ANUNCIO · {formatProfileBadge(activeProfile)}
                </p>
                <h2 className="mt-1 text-xl font-black text-neutral-950">
                  Introduce los datos del coche o pieza para publicarlo
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="text-xs font-semibold text-neutral-500 hover:text-neutral-950"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handlePublishListing} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Tipo de anuncio
                  </label>
                  <select
                    value={pubKind}
                    onChange={(e) =>
                      setPubKind(e.target.value as 'coche' | 'pieza')
                    }
                    className={selectClass}
                  >
                    <option value="coche">Coche / Vehículo</option>
                    <option value="pieza">Pieza / Recambio (OEM)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Tipo de pieza
                  </label>
                  <select
                    value={pubPartType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setPubPartType(nextType);
                      setPubPartSubtype(getSubtypesForType(nextType)[0]);
                    }}
                    disabled={pubKind !== 'pieza'}
                    className={selectClass}
                  >
                    {PART_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Subtipo de pieza
                  </label>
                  <select
                    value={pubPartSubtype}
                    onChange={(e) => setPubPartSubtype(e.target.value)}
                    disabled={pubKind !== 'pieza'}
                    className={selectClass}
                  >
                    {pubFormSubtypes.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Referencia OEM
                  </label>
                  <input
                    type="text"
                    value={pubOem}
                    onChange={(e) => setPubOem(e.target.value.toUpperCase())}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Matrícula asociada
                  </label>
                  <input
                    type="text"
                    value={pubLicensePlate}
                    onChange={(e) =>
                      setPubLicensePlate(e.target.value.toUpperCase())
                    }
                    placeholder="Ej. 1234ABC"
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Nombre de pieza
                  </label>
                  <input
                    type="text"
                    value={pubPartTitle}
                    onChange={(e) => setPubPartTitle(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Marca
                  </label>
                  {publishAllBrands.length > 0 ? (
                    <select
                      value={pubBrandCustom ? '__custom__' : pubBrand}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubBrandCustom(true);
                          setPubBrand('');
                        } else {
                          setPubBrandCustom(false);
                          setPubBrand(cleanDisplayText(e.target.value));
                          setPubModel('');
                          setPubYear('');
                          setPubEngine('');
                          setPubTrim('');
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona marca</option>
                      {publishAllBrands.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                      <option value="__custom__">Escribir marca</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubBrand}
                      onChange={(e) =>
                        setPubBrand(cleanDisplayText(e.target.value))
                      }
                      className={selectClass}
                    />
                  )}
                  {pubBrandCustom && (
                    <input
                      type="text"
                      value={pubBrand}
                      onChange={(e) =>
                        setPubBrand(cleanDisplayText(e.target.value))
                      }
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Modelo
                  </label>
                  {publishModelsForBrand.length > 0 ? (
                    <select
                      value={pubModelCustom ? '__custom__' : pubModel}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubModelCustom(true);
                          setPubModel('');
                        } else {
                          setPubModelCustom(false);
                          setPubModel(cleanDisplayText(e.target.value));
                          setPubYear('');
                          setPubEngine('');
                          setPubTrim('');
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona modelo</option>
                      {publishModelsForBrand.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                      <option value="__custom__">Escribir modelo</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubModel}
                      onChange={(e) =>
                        setPubModel(cleanDisplayText(e.target.value))
                      }
                      className={selectClass}
                    />
                  )}
                  {pubModelCustom && (
                    <input
                      type="text"
                      value={pubModel}
                      onChange={(e) =>
                        setPubModel(cleanDisplayText(e.target.value))
                      }
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Primera matriculación / Año
                  </label>
                  {publishYearOptions.length > 0 ? (
                    <select
                      value={pubYearCustom ? '__custom__' : pubYear}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubYearCustom(true);
                          setPubYear('');
                        } else {
                          setPubYearCustom(false);
                          setPubYear(e.target.value);
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona año</option>
                      {publishYearOptions.map((y) => (
                        <option key={y} value={String(y)}>
                          {y}
                        </option>
                      ))}
                      <option value="__custom__">Escribir año</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubYear}
                      onChange={(e) => setPubYear(e.target.value)}
                      className={selectClass}
                    />
                  )}
                  {pubYearCustom && (
                    <input
                      type="text"
                      value={pubYear}
                      onChange={(e) => setPubYear(e.target.value)}
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Motor
                  </label>
                  {publishEngineOptions.length > 0 ? (
                    <select
                      value={pubEngineCustom ? '__custom__' : pubEngine}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubEngineCustom(true);
                          setPubEngine('');
                        } else {
                          setPubEngineCustom(false);
                          setPubEngine(cleanDisplayText(e.target.value));
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona motor</option>
                      {publishEngineOptions.map((eng) => (
                        <option key={eng} value={eng}>
                          {eng}
                        </option>
                      ))}
                      <option value="__custom__">Escribir motor</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubEngine}
                      onChange={(e) => setPubEngine(e.target.value)}
                      className={selectClass}
                    />
                  )}
                  {pubEngineCustom && (
                    <input
                      type="text"
                      value={pubEngine}
                      onChange={(e) => setPubEngine(e.target.value)}
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Cambio
                  </label>
                  <select
                    value={pubTransmission}
                    onChange={(e) => setPubTransmission(e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Selecciona cambio</option>
                    {MOBILE_DE_TRANSMISSIONS.map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold text-neutral-700">
                    <span>Potencia CV</span>
                    <span className="rounded-md bg-neutral-950 px-2 py-0.5 font-mono text-white">
                      {pubCv ? `${pubCv} CV` : '—'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={MIN_CV}
                    max={MAX_CV}
                    step={1}
                    value={clampCv(Number(pubCv) || 150)}
                    onChange={(e) => setPubCv(e.target.value)}
                    className="h-2.5 w-full cursor-pointer accent-neutral-950"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Acabado
                  </label>
                  {publishTrimOptions.length > 0 ? (
                    <select
                      value={pubTrimCustom ? '__custom__' : pubTrim}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubTrimCustom(true);
                          setPubTrim('');
                        } else {
                          setPubTrimCustom(false);
                          setPubTrim(cleanDisplayText(e.target.value));
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona acabado</option>
                      {publishTrimOptions.map((tr) => (
                        <option key={tr} value={tr}>
                          {tr}
                        </option>
                      ))}
                      <option value="__custom__">Escribir acabado</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubTrim}
                      onChange={(e) => setPubTrim(e.target.value)}
                      className={selectClass}
                    />
                  )}
                  {pubTrimCustom && (
                    <input
                      type="text"
                      value={pubTrim}
                      onChange={(e) => setPubTrim(e.target.value)}
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Color
                  </label>
                  {publishColorOptions.length > 0 ? (
                    <select
                      value={pubColorCustom ? '__custom__' : pubColor}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubColorCustom(true);
                          setPubColor('');
                        } else {
                          setPubColorCustom(false);
                          setPubColor(e.target.value);
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona color</option>
                      {publishColorOptions.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                      <option value="__custom__">Escribir color</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubColor}
                      onChange={(e) => setPubColor(e.target.value)}
                      className={selectClass}
                    />
                  )}
                  {pubColorCustom && (
                    <input
                      type="text"
                      value={pubColor}
                      onChange={(e) => setPubColor(e.target.value)}
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Carrocería
                  </label>
                  {publishBodyTypeOptions.length > 0 ? (
                    <select
                      value={pubBodyTypeCustom ? '__custom__' : pubBodyType}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setPubBodyTypeCustom(true);
                          setPubBodyType('');
                        } else {
                          setPubBodyTypeCustom(false);
                          setPubBodyType(e.target.value);
                        }
                      }}
                      className={selectClass}
                    >
                      <option value="">Selecciona carrocería</option>
                      {publishBodyTypeOptions.map((bt) => (
                        <option key={bt} value={bt}>
                          {bt}
                        </option>
                      ))}
                      <option value="__custom__">Escribir carrocería</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={pubBodyType}
                      onChange={(e) => setPubBodyType(e.target.value)}
                      className={selectClass}
                    />
                  )}
                  {pubBodyTypeCustom && (
                    <input
                      type="text"
                      value={pubBodyType}
                      onChange={(e) => setPubBodyType(e.target.value)}
                      className={`${selectClass} mt-1.5`}
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Kilómetros
                  </label>
                  <input
                    type="number"
                    value={pubMileage}
                    onChange={(e) => setPubMileage(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Precio €
                  </label>
                  <input
                    type="number"
                    value={pubPrice}
                    onChange={(e) => setPubPrice(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-800">
                    <input
                      type="checkbox"
                      checked={pubIsClassic}
                      onChange={(e) => setPubIsClassic(e.target.checked)}
                      className="h-4 w-4 rounded border-neutral-300"
                    />
                    Clásico / histórico
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                  Fotos
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="block w-full text-xs text-neutral-600 file:mr-4 file:rounded-xl file:border-0 file:bg-neutral-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-neutral-900 hover:file:bg-neutral-200"
                />
                {pubPhotos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {pubPhotos.map((src, idx) => (
                      <div
                        key={`photo-preview-${idx}`}
                        className="relative h-20 w-28 overflow-hidden rounded-xl border border-neutral-200"
                      >
                        <img
                          src={src}
                          alt={`Foto ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPubPhotos((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="absolute right-1 top-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white"
                        >
                          X
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Notas / mantenimiento / extras
                </label>
                <input
                  type="text"
                  value={pubNotes}
                  onChange={(e) => setPubNotes(e.target.value)}
                  className={selectClass}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRunListingAi}
                  className="rounded-xl border border-neutral-900 bg-neutral-100 px-4 py-2.5 text-sm font-bold text-neutral-950 transition hover:bg-neutral-200"
                >
                  Generar descripción y referencia de anuncios
                </button>
              </div>

              {pubPriceAdvice && (
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-500">
                    REFERENCIA DE ANUNCIOS PUBLICADOS
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-emerald-200 bg-white p-3">
                      <p className="text-[11px] font-bold uppercase text-emerald-700">
                        Mínimo rango
                      </p>
                      <p className="mt-1 text-xl font-black text-neutral-950">
                        {pubPriceAdvice.low.toLocaleString('es-ES')} €
                      </p>
                    </div>
                    <div className="rounded-xl border border-neutral-900/20 bg-white p-3">
                      <p className="text-[11px] font-bold uppercase text-neutral-900">
                        Media anuncios
                      </p>
                      <p className="mt-1 text-xl font-black text-neutral-950">
                        {pubPriceAdvice.average.toLocaleString('es-ES')} €
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200 bg-white p-3">
                      <p className="text-[11px] font-bold uppercase text-amber-800">
                        Máximo rango
                      </p>
                      <p className="mt-1 text-xl font-black text-neutral-950">
                        {pubPriceAdvice.high.toLocaleString('es-ES')} €
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-neutral-900">
                    {pubPriceAdvice.positioning}
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    {pubPriceAdvice.recommendation}
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Descripción
                </label>
                <textarea
                  rows={6}
                  value={pubDescription}
                  onChange={(e) => setPubDescription(e.target.value)}
                  className={selectClass}
                />
              </div>

              {pubStatusMessage && (
                <p className="text-xs font-semibold text-neutral-700">
                  {pubStatusMessage}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPublishOpen(false)}
                  className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-neutral-950 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
                >
                  Publicar en el catálogo
                </button>
              </div>
            </form>
          </section>
        )}

        {profilesPageOpen ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  CUENTAS Y TIPOS DE PERFIL
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                  Perfiles ({profiles.length})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Formulario para crear perfil particular o profesional */}
              <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs lg:col-span-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                  CREAR PERFIL
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-neutral-950">
                  Configura un perfil particular o profesional
                </h2>

                <form
                  onSubmit={handleCreateOrSaveProfile}
                  className="mt-5 space-y-4"
                >
                  <div>
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                      1. Tipo de perfil
                    </span>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setDraftRole('particular')}
                        className={joinClasses(
                          'rounded-2xl border p-3.5 text-left transition',
                          draftRole === 'particular'
                            ? 'border-neutral-950 bg-neutral-950 text-white'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
                        )}
                      >
                        <p className="text-sm font-extrabold">
                          Perfil particular
                        </p>
                        <p
                          className={joinClasses(
                            'mt-0.5 text-xs',
                            draftRole === 'particular'
                              ? 'text-neutral-300'
                              : 'text-neutral-500'
                          )}
                        >
                          Compra y venta individual de coches o piezas.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDraftRole('profesional')}
                        className={joinClasses(
                          'rounded-2xl border p-3.5 text-left transition',
                          draftRole === 'profesional'
                            ? 'border-neutral-950 bg-neutral-950 text-white'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-900 hover:bg-neutral-100'
                        )}
                      >
                        <p className="text-sm font-extrabold">
                          Perfil profesional
                        </p>
                        <p
                          className={joinClasses(
                            'mt-0.5 text-xs',
                            draftRole === 'profesional'
                              ? 'text-neutral-300'
                              : 'text-neutral-500'
                          )}
                        >
                          Taller, concesionario o desguace.
                        </p>
                      </button>
                    </div>
                  </div>

                  {draftRole === 'profesional' && (
                    <div>
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-600">
                        2. Categoría profesional
                      </span>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(
                          [
                            {
                              id: 'taller',
                              title: 'Taller',
                              desc: 'Reparación, diagnosis y mecánica',
                            },
                            {
                              id: 'concesionario',
                              title: 'Concesionario',
                              desc: 'Venta de coches y ocasión',
                            },
                            {
                              id: 'desguace',
                              title: 'Desguace',
                              desc: 'Recambios OEM y despiece',
                            },
                          ] as const
                        ).map((sub) => {
                          const selected = draftProSubtype === sub.id;
                          return (
                            <button
                              key={sub.id}
                              type="button"
                              onClick={() => setDraftProSubtype(sub.id)}
                              className={joinClasses(
                                'rounded-xl border p-3 text-left transition',
                                selected
                                  ? 'border-neutral-950 bg-neutral-900 text-white'
                                  : 'border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-50'
                              )}
                            >
                              <p className="text-xs font-extrabold uppercase tracking-wider">
                                {sub.title}
                              </p>
                              <p
                                className={joinClasses(
                                  'mt-0.5 text-[11px]',
                                  selected
                                    ? 'text-neutral-300'
                                    : 'text-neutral-500'
                                )}
                              >
                                {sub.desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        {draftRole === 'profesional'
                          ? 'Nombre comercial / empresa'
                          : 'Nombre o apodo'}
                      </label>
                      <input
                        type="text"
                        value={draftDisplayName}
                        onChange={(e) => setDraftDisplayName(e.target.value)}
                        placeholder={
                          draftRole === 'profesional'
                            ? draftProSubtype === 'taller'
                              ? 'Ej. Taller Mecánico Sur'
                              : draftProSubtype === 'concesionario'
                              ? 'Ej. Automóviles Centro'
                              : 'Ej. Desguaces Recambios OEM'
                            : 'Ej. Javier Morales'
                        }
                        className={selectClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Contraseña (mín. 6 caracteres)
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type={showDraftPassword ? 'text' : 'password'}
                          aria-label="Contraseña del perfil"
                          value={draftPassword}
                          onChange={(e) => setDraftPassword(e.target.value)}
                          placeholder="••••••••"
                          className={selectClass}
                        />
                        <button
                          type="button"
                          onClick={() => setShowDraftPassword((prev) => !prev)}
                          className="shrink-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100"
                        >
                          {showDraftPassword ? 'Ocultar' : 'Ver'}
                        </button>
                      </div>
                    </div>

                    {draftRole === 'profesional' && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-neutral-700">
                          CIF / NIF fiscal
                        </label>
                        <input
                          type="text"
                          value={draftTaxId}
                          onChange={(e) =>
                            setDraftTaxId(e.target.value.toUpperCase())
                          }
                          placeholder="Ej. B12345678"
                          className={selectClass}
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Teléfono de contacto
                      </label>
                      <input
                        type="text"
                        value={draftPhone}
                        onChange={(e) => setDraftPhone(e.target.value)}
                        placeholder="Ej. +34 600 123 456"
                        className={selectClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Ciudad / provincia
                      </label>
                      <input
                        type="text"
                        value={draftCity}
                        onChange={(e) => setDraftCity(e.target.value)}
                        placeholder="Ej. Madrid / Toledo"
                        className={selectClass}
                      />
                    </div>

                    {draftRole === 'profesional' && (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-neutral-700">
                            Dirección o polígono
                          </label>
                          <input
                            type="text"
                            value={draftAddressOrZone}
                            onChange={(e) =>
                              setDraftAddressOrZone(e.target.value)
                            }
                            placeholder="Ej. Polígono Industrial / C. principal"
                            className={selectClass}
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-semibold text-neutral-700">
                            Especialidad o servicios
                          </label>
                          <input
                            type="text"
                            value={draftSpecialty}
                            onChange={(e) => setDraftSpecialty(e.target.value)}
                            placeholder={
                              draftProSubtype === 'taller'
                                ? 'Diagnosis, distribución, frenos...'
                                : draftProSubtype === 'concesionario'
                                ? 'Coches ocasión, financiación, garantía...'
                                : 'Piezas OEM, motores, centralitas...'
                            }
                            className={selectClass}
                          />
                        </div>
                      </>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Descripción / notas del perfil
                    </label>
                    <textarea
                      rows={3}
                      value={draftBio}
                      onChange={(e) => setDraftBio(e.target.value)}
                      placeholder="Información visible en tus anuncios o conversaciones..."
                      className={selectClass}
                    />
                  </div>

                  {profileFeedback && (
                    <p className="text-xs font-bold text-neutral-800">
                      {profileFeedback}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="rounded-xl bg-neutral-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
                    >
                      Crear y activar perfil
                    </button>
                  </div>
                </form>
              </div>

              {/* Lista de perfiles creados y selección del perfil activo */}
              <div className="space-y-3 lg:col-span-5">
                <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    PERFIL ACTIVO
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-black text-neutral-950">
                      {activeProfile?.displayName}
                    </span>
                    <span className="rounded-full bg-neutral-950 px-3 py-1 text-xs font-bold text-white">
                      {formatProfileBadge(activeProfile)}
                    </span>
                  </div>
                  {activeProfile?.city && (
                    <p className="mt-1 text-xs text-neutral-600">
                      {activeProfile.city}
                      {activeProfile.addressOrZone
                        ? ` · ${activeProfile.addressOrZone}`
                        : ''}
                    </p>
                  )}
                </div>

                {profiles.map((prof) => {
                  const isCurrent = prof.id === activeProfile?.id;
                  return (
                    <div
                      key={prof.id}
                      className={joinClasses(
                        'rounded-2xl border bg-white p-4 shadow-2xs transition',
                        isCurrent
                          ? 'border-neutral-950 ring-1 ring-neutral-950'
                          : 'border-neutral-200'
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="inline-block rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-800">
                            {formatProfileBadge(prof)}
                          </span>
                          <h3 className="mt-1.5 text-base font-extrabold text-neutral-950">
                            {prof.displayName}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleLoadProfileIntoForm(prof)}
                            className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-semibold text-neutral-700 hover:bg-neutral-100"
                          >
                            Copiar datos
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProfileId(prof.id);
                              setProfileFeedback(
                                `Perfil activo cambiado a "${prof.displayName}".`
                              );
                            }}
                            className={joinClasses(
                              'rounded-lg px-3 py-1 text-[11px] font-bold transition',
                              isCurrent
                                ? 'bg-emerald-600 text-white'
                                : 'bg-neutral-950 text-white hover:bg-neutral-800'
                            )}
                          >
                            {isCurrent ? 'Activo' : 'Activar'}
                          </button>
                        </div>
                      </div>

                      <div className="mt-2.5 space-y-1 text-xs text-neutral-600">
                        <p>
                          <span className="font-semibold text-neutral-800">
                            Contraseña:{' '}
                          </span>
                          {prof.hasPassword ? '••••••••' : 'No configurada'}
                        </p>
                        {(prof.city || prof.addressOrZone) && (
                          <p>
                            <span className="font-semibold text-neutral-800">
                              Ubicación:{' '}
                            </span>
                            {[prof.city, prof.addressOrZone]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                        {prof.taxId && (
                          <p>
                            <span className="font-semibold text-neutral-800">
                              CIF/NIF:{' '}
                            </span>
                            {prof.taxId}
                          </p>
                        )}
                        {prof.phone && (
                          <p>
                            <span className="font-semibold text-neutral-800">
                              Teléfono:{' '}
                            </span>
                            {prof.phone}
                          </p>
                        )}
                        {prof.specialty && (
                          <p>
                            <span className="font-semibold text-neutral-800">
                              Especialidad:{' '}
                            </span>
                            {prof.specialty}
                          </p>
                        )}
                        {prof.bio && (
                          <p className="pt-1 text-neutral-500">{prof.bio}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ) : messagesPageOpen ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  MENSAJERÍA DIRECTA · {formatProfileBadge(activeProfile)}
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                  Mensajes ({conversations.length})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xs lg:grid-cols-12">
              {/* Columna izquierda: lista de chats */}
              <aside className="flex flex-col border-b border-neutral-200 lg:col-span-4 lg:border-b-0 lg:border-r">
                <div className="border-b border-neutral-100 bg-neutral-50/70 p-3.5">
                  <input
                    type="text"
                    aria-label="Buscar en conversaciones"
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    placeholder="Buscar chat, coche, pieza o mensaje..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-950 focus:outline-none"
                  />
                </div>

                <div className="max-h-[520px] divide-y divide-neutral-100 overflow-y-auto">
                  {filteredConversations.length === 0 ? (
                    <div className="p-6 text-center text-xs font-medium text-neutral-500">
                      No hay conversaciones que coincidan.
                    </div>
                  ) : (
                    filteredConversations.map((conv) => {
                      const isSelected = activeConversation?.id === conv.id;
                      const lastMessage =
                        conv.messages[conv.messages.length - 1];
                      const initials = conv.contactName
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => handleSelectConversation(conv.id)}
                          className={joinClasses(
                            'flex w-full items-start gap-3 p-3.5 text-left transition',
                            isSelected
                              ? 'bg-neutral-100/90'
                              : 'bg-white hover:bg-neutral-50'
                          )}
                        >
                          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xs font-extrabold text-white">
                            <span>{initials}</span>
                            {conv.online && (
                              <span
                                aria-hidden="true"
                                className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-bold text-neutral-950">
                                {conv.contactName}
                              </span>
                              <span className="shrink-0 text-[11px] font-medium text-neutral-400">
                                {lastMessage?.time || ''}
                              </span>
                            </div>

                            <p className="mt-0.5 truncate text-[11px] font-semibold text-neutral-500">
                              {conv.listingLabel}
                            </p>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <p className="truncate text-xs text-neutral-600">
                                {lastMessage?.sender === 'me' ? 'Tú: ' : ''}
                                {lastMessage?.text || 'Sin mensajes'}
                              </p>
                              {conv.unreadCount > 0 && (
                                <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 px-1.5 font-mono text-[10px] font-bold text-white">
                                  {conv.unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Columna derecha: hilo estilo WhatsApp */}
              <div className="flex min-h-[500px] flex-col bg-[#F5F4F0] lg:col-span-8">
                {activeConversation ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-xs font-extrabold text-white">
                          {activeConversation.contactName
                            .split(' ')
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join('')
                            .toUpperCase()}
                        </div>
                        <div>
                          <h2 className="text-sm font-extrabold text-neutral-950">
                            {activeConversation.contactName}
                          </h2>
                          <p className="text-[11px] font-medium text-neutral-500">
                            {activeConversation.online
                              ? 'En línea · '
                              : 'Desconectado · '}
                            {activeConversation.roleLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-bold text-neutral-800">
                          {activeConversation.listingBadge}:{' '}
                          {activeConversation.listingLabel}
                        </span>
                        {activeConversation.priceLabel && (
                          <span className="rounded-full bg-neutral-950 px-2.5 py-1 text-[11px] font-bold text-white">
                            {activeConversation.priceLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 space-y-2.5 overflow-y-auto p-4 sm:p-5">
                      {activeConversation.messages.map((msg) => {
                        const isMine = msg.sender === 'me';
                        return (
                          <div
                            key={msg.id}
                            className={joinClasses(
                              'flex',
                              isMine ? 'justify-end' : 'justify-start'
                            )}
                          >
                            <div
                              className={joinClasses(
                                'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs sm:max-w-[70%]',
                                isMine
                                  ? 'rounded-tr-sm bg-neutral-950 text-white'
                                  : 'rounded-tl-sm border border-neutral-200/90 bg-white text-neutral-900'
                              )}
                            >
                              <p className="whitespace-pre-line leading-relaxed">
                                {msg.text}
                              </p>
                              <div
                                className={joinClasses(
                                  'mt-1 flex items-center justify-end gap-1 text-[10px]',
                                  isMine
                                    ? 'text-neutral-300'
                                    : 'text-neutral-400'
                                )}
                              >
                                <span>{msg.time}</span>
                                {isMine && (
                                  <span
                                    aria-label={
                                      msg.status === 'read'
                                        ? 'Leído'
                                        : 'Enviado'
                                    }
                                    className={
                                      msg.status === 'read'
                                        ? 'font-bold text-sky-400'
                                        : 'font-semibold text-neutral-300'
                                    }
                                  >
                                    {msg.status === 'read' ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <form
                      onSubmit={handleSendChatMessage}
                      className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
                    >
                      <input
                        type="text"
                        aria-label="Escribir mensaje"
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        placeholder={`Escribe como ${activeProfile?.displayName || 'Particular'}...`}
                        className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="shrink-0 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-neutral-800"
                      >
                        Enviar
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex flex-1 items-center justify-center p-8 text-sm text-neutral-500">
                    Selecciona una conversación para empezar a chatear.
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : carsTabOpen ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  COCHES
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                  Coches ({filteredVehicles.length})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <UnifiedSearchAndFilterBar
              query={carSearchQuery}
              onQueryChange={setCarSearchQuery}
              ariaLabel="Buscador de coches"
              placeholder="Buscar coche, marca, modelo, motor o chasis..."
              filterOpen={carFilterPanelOpen}
              onToggleFilter={() => setCarFilterPanelOpen((prev) => !prev)}
              activeFilterCount={activeCarCascadeCount}
            >
              {renderVehicleCascadePanel()}
            </UnifiedSearchAndFilterBar>
          </section>
        ) : classicPageOpen ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  CLÁSICO
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                  Clásico ({filteredVehicles.length})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <UnifiedSearchAndFilterBar
              query={classicSearchQuery}
              onQueryChange={setClassicSearchQuery}
              ariaLabel="Buscador de coches clásicos"
              placeholder="Buscar clásico, marca, modelo, año o chasis..."
              filterOpen={classicFilterPanelOpen}
              onToggleFilter={() =>
                setClassicFilterPanelOpen((prev) => !prev)
              }
              activeFilterCount={activeCarCascadeCount}
            >
              {renderVehicleCascadePanel()}
            </UnifiedSearchAndFilterBar>
          </section>
        ) : partsPageOpen ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                  BUSCADOR DE PIEZAS Y RECAMBIOS
                </p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                  Piezas y recambios ({filteredVehicles.length})
                </h1>
              </div>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <UnifiedSearchAndFilterBar
              query={partsSearchQuery}
              onQueryChange={setPartsSearchQuery}
              ariaLabel="Buscador de piezas y recambios"
              placeholder="Buscar pieza por nombre, subtipo, matrícula, OEM, marca, modelo o acabado..."
              filterOpen={partsFilterPanelOpen}
              onToggleFilter={() => setPartsFilterPanelOpen((prev) => !prev)}
              activeFilterCount={
                activePartsCascadeCount +
                (normalizeOemCode(oemInput) ? 1 : 0) +
                (normalizePlate(plateInput) ? 1 : 0)
              }
            >
              <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                    Selección encadenada de piezas por desplegables
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPartsTypeFilter('');
                      resetPartsCascadeFrom('type');
                      setOemInput('');
                      setPlateInput('');
                      setPlateLookup(null);
                    }}
                    className="text-xs font-semibold text-neutral-600 underline hover:text-neutral-950"
                  >
                    Reiniciar selecciones
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                  <CascadeSelect
                    stepNumber={1}
                    label="Tipo de pieza"
                    value={partsTypeFilter}
                    options={partsTypeOptions}
                    disabled={false}
                    placeholder="Selecciona tipo"
                    onChange={(val) => {
                      setPartsTypeFilter(val);
                      resetPartsCascadeFrom('type');
                    }}
                  />

                  <CascadeSelect
                    stepNumber={2}
                    label="Subtipo"
                    value={partsSubtypeFilter}
                    options={partsSubtypeOptions}
                    disabled={!partsSubtypeUnlocked}
                    placeholder={
                      partsSubtypeUnlocked
                        ? 'Selecciona subtipo'
                        : 'Elige tipo primero'
                    }
                    onChange={(val) => {
                      setPartsSubtypeFilter(val);
                      resetPartsCascadeFrom('subtype');
                    }}
                  />

                  <CascadeSelect
                    stepNumber={3}
                    label="Marca"
                    value={partsBrandFilter}
                    options={partsBrandOptions}
                    disabled={!partsBrandUnlocked}
                    placeholder={
                      partsBrandUnlocked
                        ? 'Selecciona marca'
                        : 'Elige subtipo primero'
                    }
                    onChange={(val) => {
                      setPartsBrandFilter(val);
                      resetPartsCascadeFrom('brand');
                    }}
                  />

                  <CascadeSelect
                    stepNumber={4}
                    label="Modelo"
                    value={partsModelFilter}
                    options={partsModelOptions}
                    disabled={!partsModelUnlocked}
                    placeholder={
                      partsModelUnlocked
                        ? 'Selecciona modelo'
                        : 'Elige marca primero'
                    }
                    onChange={(val) => {
                      setPartsModelFilter(val);
                      resetPartsCascadeFrom('model');
                    }}
                  />

                  <CascadeSelect
                    stepNumber={5}
                    label="Precio máx. (€)"
                    value={partsPriceMaxFilter}
                    options={partsPriceOptions}
                    disabled={!partsPriceUnlocked}
                    placeholder={
                      partsPriceUnlocked
                        ? 'Selecciona precio'
                        : 'Elige modelo primero'
                    }
                    onChange={(val) => {
                      setPartsPriceMaxFilter(val);
                    }}
                  />

                  <div>
                    <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-600">
                      6. Referencia OEM
                    </label>
                    <input
                      type="text"
                      aria-label="Filtrar por referencia OEM"
                      value={oemInput}
                      onChange={(e) =>
                        setOemInput(e.target.value.toUpperCase())
                      }
                      placeholder="Ej. 03G130073G"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-900 shadow-2xs transition hover:border-neutral-300 focus:border-neutral-950 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </UnifiedSearchAndFilterBar>

            {/* Consulta por matrícula: modelo y acabado del coche */}
            <div className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                    BÚSQUEDA POR MATRÍCULA
                  </p>
                  <h2 className="text-lg font-extrabold text-neutral-950">
                    Modelo y acabado del coche por matrícula
                  </h2>
                </div>
                {plateLookup && (
                  <span className="rounded-full bg-neutral-100 px-3 py-1 font-mono text-xs font-bold text-neutral-800">
                    {formatPlateDisplay(plateLookup.plate)}
                    {plateLookup.yearRange ? ` · ${plateLookup.yearRange}` : ''}
                  </span>
                )}
              </div>

              <form
                onSubmit={handleSavePlateVehicle}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6"
              >
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Matrícula
                  </label>
                  <input
                    type="text"
                    aria-label="Matrícula del coche"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value.toUpperCase())}
                    placeholder="Ej. 1234ABC"
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Marca
                  </label>
                  <input
                    type="text"
                    aria-label="Marca asociada a la matrícula"
                    value={oemBrandInput}
                    onChange={(e) => setOemBrandInput(e.target.value)}
                    placeholder="Ej. Volkswagen"
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Modelo
                  </label>
                  <input
                    type="text"
                    aria-label="Modelo asociado a la matrícula"
                    value={oemModelInput}
                    onChange={(e) => setOemModelInput(e.target.value)}
                    placeholder="Ej. Golf"
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Acabado
                  </label>
                  <input
                    type="text"
                    aria-label="Acabado asociado a la matrícula"
                    value={oemTrimInput}
                    onChange={(e) => {
                      setOemTrimInput(e.target.value);
                      setPartsTrimFilter(e.target.value);
                    }}
                    placeholder="Ej. Sport / GT / Advance"
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Motor
                  </label>
                  <input
                    type="text"
                    aria-label="Motor asociado a la matrícula"
                    value={oemEngineInput}
                    onChange={(e) => setOemEngineInput(e.target.value)}
                    placeholder="Ej. 2.0 TDI 150 CV"
                    className={selectClass}
                  />
                </div>

                <div className="flex flex-col justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={handleLookupPlate}
                    className="rounded-xl border border-neutral-900 bg-neutral-100 px-3 py-2.5 text-xs font-bold text-neutral-950 transition hover:bg-neutral-200"
                  >
                    Buscar matrícula
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSavePlateVehicle}
                  className="rounded-xl bg-neutral-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800"
                >
                  Aplicar modelo y acabado al filtro
                </button>
                {plateFeedback && (
                  <p className="text-xs font-semibold text-neutral-700">
                    {plateFeedback}
                  </p>
                )}
              </div>

              {plateLookup && (
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-extrabold text-neutral-950">
                      {formatPlateDisplay(plateLookup.plate)}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-neutral-700 ring-1 ring-neutral-200">
                      {plateLookup.source === 'catalog'
                        ? 'Catálogo'
                        : plateLookup.source === 'memory'
                        ? 'Memoria'
                        : plateLookup.yearRange
                        ? `Estimación período ${plateLookup.yearRange}`
                        : 'Sin datos previos'}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-neutral-400">
                        Marca y modelo
                      </span>
                      <p className="font-bold text-neutral-900">
                        {[plateLookup.brand, plateLookup.model]
                          .filter(Boolean)
                          .join(' ') || 'Pendiente de indicar'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-neutral-400">
                        Acabado
                      </span>
                      <p className="font-bold text-neutral-900">
                        {plateLookup.trim || 'Pendiente de indicar'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-neutral-400">
                        Motor
                      </span>
                      <p className="font-bold text-neutral-900">
                        {plateLookup.engine || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                    OEM Y MEMORIA
                  </p>
                  <h2 className="text-lg font-extrabold text-neutral-950">
                    Referencia OEM y registro de piezas publicadas
                  </h2>
                </div>
                <span className="rounded-full bg-neutral-100 px-3 py-1 font-mono text-xs font-semibold text-neutral-700">
                  {learnedEntriesList.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    OEM
                  </label>
                  <input
                    type="text"
                    value={oemInput}
                    onChange={(e) => setOemInput(e.target.value.toUpperCase())}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Tipo de pieza
                  </label>
                  <select
                    value={oemPartTypeInput}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setOemPartTypeInput(nextType);
                      setOemPartSubtypeInput(getSubtypesForType(nextType)[0]);
                    }}
                    className={selectClass}
                  >
                    {PART_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Subtipo de pieza
                  </label>
                  <select
                    value={oemPartSubtypeInput}
                    onChange={(e) => setOemPartSubtypeInput(e.target.value)}
                    className={selectClass}
                  >
                    {oemFormSubtypes.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Pieza
                  </label>
                  <input
                    type="text"
                    value={oemPartTitleInput}
                    onChange={(e) => setOemPartTitleInput(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Marca
                  </label>
                  <input
                    type="text"
                    value={oemBrandInput}
                    onChange={(e) => setOemBrandInput(e.target.value)}
                    className={selectClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Precio €
                  </label>
                  <input
                    type="number"
                    value={oemPriceInput}
                    onChange={(e) => setOemPriceInput(e.target.value)}
                    className={selectClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Modelo
                  </label>
                  <input
                    type="text"
                    value={oemModelInput}
                    onChange={(e) => setOemModelInput(e.target.value)}
                    className={selectClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Acabado
                  </label>
                  <input
                    type="text"
                    value={oemTrimInput}
                    onChange={(e) => setOemTrimInput(e.target.value)}
                    className={selectClass}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Motor
                  </label>
                  <input
                    type="text"
                    value={oemEngineInput}
                    onChange={(e) => setOemEngineInput(e.target.value)}
                    className={selectClass}
                  />
                </div>
              </div>

              <form
                onSubmit={handleSaveAndPublishLearnedPart}
                className="flex flex-wrap items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={handleDecodeOem}
                  className="rounded-xl border border-neutral-900 bg-neutral-100 px-4 py-2 text-xs font-bold text-neutral-950 transition hover:bg-neutral-200"
                >
                  Identificar y guardar en memoria
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-neutral-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800"
                >
                  Publicar pieza
                </button>
              </form>

              {oemLookup && (
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-neutral-950">
                      {oemLookup.normalizedOem || '—'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-neutral-700 ring-1 ring-neutral-200">
                        {oemPartTypeInput || oemLookup.category}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-neutral-700 ring-1 ring-neutral-200">
                        {oemPartSubtypeInput || oemLookup.subtype}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-sm font-extrabold text-neutral-950">
                    {oemLookup.partName}
                  </p>
                </div>
              )}

              {oemFeedback && (
                <p className="text-xs font-semibold text-emerald-800">
                  {oemFeedback}
                </p>
              )}

              {learnedEntriesList.length > 0 && (
                <div className="border-t border-neutral-100 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {learnedEntriesList.map((entry) => (
                      <button
                        key={`${entry.oem}-${entry.partName}`}
                        type="button"
                        onClick={() => {
                          const nextType = entry.category || PART_TYPES[0];
                          const validSubs = getSubtypesForType(nextType);
                          setOemInput(entry.oem);
                          setOemPartTypeInput(nextType);
                          setOemPartSubtypeInput(
                            entry.subtype && validSubs.includes(entry.subtype)
                              ? entry.subtype
                              : validSubs[0]
                          );
                          setOemPartTitleInput(entry.partName);
                          setOemBrandInput(entry.brand);
                          setOemModelInput(entry.model);
                          setOemEngineInput(entry.engine);
                          setOemPriceInput(
                            entry.avgPrice ? String(entry.avgPrice) : ''
                          );
                        }}
                        className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-800 hover:bg-neutral-100"
                      >
                        <span className="font-mono font-bold">
                          {entry.oem || 'PIEZA'}
                        </span>{' '}
                        · {entry.partName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {highStatModels.length > 0 && (
                <div className="border-t border-neutral-100 pt-3">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Estadística alta
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {highStatModels.map((stat) => (
                      <span
                        key={stat.key}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900"
                      >
                        <span>
                          {[stat.brand, stat.model]
                            .filter(Boolean)
                            .join(' ')}
                        </span>
                        <span className="rounded-full bg-amber-900 px-1.5 py-0.2 font-mono text-[10px] text-white">
                          Estadística alta · {stat.count}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        ) : aiPageOpen ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
                Asistente IA
              </h1>

              <button
                type="button"
                onClick={handleResetToHome}
                className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 shadow-2xs transition hover:bg-neutral-100"
              >
                ← Volver al inicio
              </button>
            </div>

            <form
              onSubmit={handleAiSubmit}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200 bg-white p-2.5 shadow-2xs"
            >
              <div className="flex min-w-[200px] flex-1 items-center gap-2 px-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-neutral-400"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  aria-label="Buscador del Asistente IA"
                  placeholder="Describe lo que buscas (ej. BMW diésel de 150 CV o clásico de los 90)..."
                  className="w-full bg-transparent py-1.5 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-neutral-950 px-5 py-2 text-xs font-bold text-white transition hover:bg-neutral-800"
              >
                Buscar
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                    V8PISTON
                  </p>
                  <h1 className="mt-1 text-3xl font-black leading-tight tracking-tight text-neutral-950 sm:text-5xl">
                    Coches y piezas
                    <span className="ml-2 font-extrabold text-neutral-400">
                      publicados por clientes.
                    </span>
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-neutral-200 bg-white p-1 shadow-2xs">
                  {[
                    { id: 'all', label: `Todo (${counts.all})` },
                    { id: 'modern', label: `Modernos (${counts.modern})` },
                    { id: 'classic', label: `Clásico (${counts.classic})` },
                  ].map((pill) => {
                    const active = categoryFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => {
                          setCategoryFilter(
                            pill.id as 'all' | 'modern' | 'classic'
                          );
                          setCarBrandFilter('');
                          resetCarCascadeFrom('brand');
                        }}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? 'bg-neutral-950 text-white'
                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <UnifiedSearchAndFilterBar
                query={searchQuery}
                onQueryChange={setSearchQuery}
                ariaLabel="Buscar en publicados"
                placeholder="Buscar por marca, modelo, motor, año o chasis..."
                filterOpen={homeFilterPanelOpen}
                onToggleFilter={() => setHomeFilterPanelOpen((prev) => !prev)}
                activeFilterCount={activeCarCascadeCount}
                onSubmit={handleSearchSubmit}
              >
                {renderVehicleCascadePanel()}
              </UnifiedSearchAndFilterBar>
            </section>

            <div ref={resultsRef} />
          </>
        )}

        {showResultsSection &&
          (filteredVehicles.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center shadow-xs">
              <p className="text-base font-semibold text-neutral-900">
                Sin publicaciones todavía.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCarsTabOpen(false);
                  closeAllFilterPanels();
                  setAiPageOpen(false);
                  setClassicPageOpen(false);
                  setPartsPageOpen(false);
                  setMessagesPageOpen(false);
                  setProfilesPageOpen(false);
                  setPublishOpen(true);
                }}
                className="mt-4 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                Publicar anuncio
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVehicles.map((vehicle, index) => {
                const cleanBrand = cleanDisplayText(vehicle.brand);
                const cleanModel = cleanDisplayText(vehicle.model);
                const cleanTitle = cleanDisplayText(vehicle.title);
                const cleanOem = cleanDisplayText(vehicle.oem_code);
                const cleanPlate = cleanDisplayText(vehicle.license_plate);
                const cleanChassis = cleanDisplayText(vehicle.chassis_code);
                const cleanColor = cleanDisplayText(vehicle.color);
                const cleanBodyType = cleanDisplayText(vehicle.body_type);
                const cleanTransmission = detectTransmission(vehicle);
                const cleanCondition =
                  cleanDisplayText(vehicle.condition) ||
                  (isClassicVehicle(vehicle) ? 'Clásico / Histórico' : 'Ocasión');
                const cleanDesc = cleanDisplayText(vehicle.description);
                const powerInfo = getVehiclePowerInfo(vehicle.engines);
                const isClassic = isClassicVehicle(vehicle);
                const isPart = detectListingKind(vehicle) === 'pieza';
                const partCategory = isPart ? detectPartCategory(vehicle) : '';
                const partSubtype = isPart ? detectPartSubtype(vehicle) : '';
                const headingText = isPart
                  ? cleanTitle || `${cleanBrand} ${cleanModel}`.trim()
                  : cleanModel;
                const mainPhoto =
                  vehicle.photos && vehicle.photos.length > 0
                    ? vehicle.photos[0]
                    : null;
                const enginesFormatted = formatList(vehicle.engines);
                const trimsFormatted = formatList(vehicle.trims);
                const yearFormatted = formatYearRange(
                  vehicle.manufacturing_years
                );
                const mileageFormatted =
                  typeof vehicle.mileage_km === 'number' &&
                  !Number.isNaN(vehicle.mileage_km)
                    ? `${vehicle.mileage_km.toLocaleString('es-ES')} km`
                    : '';

                return (
                  <article
                    key={vehicle.id ?? `${cleanBrand}-${cleanModel}-${index}`}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs transition duration-150 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md"
                  >
                    <div>
                      {mainPhoto && (
                        <div className="relative h-44 w-full overflow-hidden border-b border-neutral-100 bg-neutral-100">
                          <img
                            src={mainPhoto}
                            alt={`${cleanBrand} ${headingText}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-neutral-950">
                              {cleanBrand}
                            </span>
                            {isPart ? (
                              <>
                                <span className="rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-sky-800">
                                  Pieza
                                </span>
                                {partCategory && (
                                  <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold text-neutral-700">
                                    {partCategory}
                                  </span>
                                )}
                                {partSubtype && (
                                  <span className="rounded-full border border-neutral-200 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-neutral-800">
                                    {partSubtype}
                                  </span>
                                )}
                              </>
                            ) : (
                              isClassic && (
                                <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                  Clásico
                                </span>
                              )
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {typeof vehicle.price_eur === 'number' &&
                              !Number.isNaN(vehicle.price_eur) && (
                                <span className="rounded-full border border-neutral-900/15 bg-neutral-950 px-2.5 py-0.5 text-xs font-bold text-white">
                                  {vehicle.price_eur.toLocaleString('es-ES')} €
                                </span>
                              )}
                            {powerInfo && (
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPowerBadgeClass(
                                  powerInfo.max
                                )}`}
                              >
                                {powerInfo.label}
                              </span>
                            )}
                            {yearFormatted && (
                              <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                                {yearFormatted}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                          <h2 className="text-xl font-extrabold tracking-tight text-neutral-950">
                            {headingText}
                          </h2>
                          {cleanOem && (
                            <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-xs font-bold text-sky-900">
                              OEM {cleanOem}
                            </span>
                          )}
                          {cleanPlate && (
                            <span className="rounded-md border border-neutral-200 bg-neutral-100 px-2 py-0.5 font-mono text-xs font-bold text-neutral-800">
                              {formatPlateDisplay(cleanPlate)}
                            </span>
                          )}
                          {cleanChassis && (
                            <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 font-mono text-xs font-semibold text-neutral-700">
                              {cleanChassis}
                            </span>
                          )}
                        </div>

                        {vehicle.seller_profile && (
                          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-neutral-600">
                            <span className="rounded-md bg-neutral-100 px-2 py-0.5 font-bold text-neutral-800">
                              {formatProfileBadge(vehicle.seller_profile)}
                            </span>
                            <span>{vehicle.seller_profile.displayName}</span>
                            {vehicle.seller_profile.city && (
                              <span className="text-neutral-400">
                                · {vehicle.seller_profile.city}
                              </span>
                            )}
                          </div>
                        )}

                        {!isPart &&
                          (yearFormatted ||
                            mileageFormatted ||
                            powerInfo ||
                            cleanTransmission ||
                            cleanBodyType ||
                            cleanColor) && (
                            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl border border-neutral-100 bg-neutral-50/80 p-3 text-xs">
                              {yearFormatted && (
                                <div>
                                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                    1ª matriculación
                                  </dt>
                                  <dd className="font-semibold text-neutral-800">
                                    {yearFormatted}
                                  </dd>
                                </div>
                              )}
                              {mileageFormatted && (
                                <div>
                                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                    Kilometraje
                                  </dt>
                                  <dd className="font-semibold text-neutral-800">
                                    {mileageFormatted}
                                  </dd>
                                </div>
                              )}
                              {(powerInfo || cleanTransmission) && (
                                <div>
                                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                    Potencia / Cambio
                                  </dt>
                                  <dd className="font-semibold text-neutral-800">
                                    {[
                                      powerInfo?.label,
                                      cleanTransmission,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {(cleanBodyType || cleanColor) && (
                                <div>
                                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                    Carrocería / Color
                                  </dt>
                                  <dd className="font-semibold text-neutral-800">
                                    {[cleanBodyType, cleanColor]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </dd>
                                </div>
                              )}
                              {cleanCondition && (
                                <div className="col-span-2">
                                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                    Estado
                                  </dt>
                                  <dd className="font-semibold text-neutral-800">
                                    {cleanCondition}
                                  </dd>
                                </div>
                              )}
                            </dl>
                          )}

                        {cleanDesc && (
                          <p className="mt-3 whitespace-pre-line rounded-xl bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-700">
                            {cleanDesc}
                          </p>
                        )}

                        {(enginesFormatted || trimsFormatted) && (
                          <div className="mt-4 space-y-2 border-t border-neutral-100 pt-3.5 text-sm text-neutral-700">
                            {enginesFormatted && (
                              <div>
                                <span className="font-semibold text-neutral-500">
                                  Motor:{' '}
                                </span>
                                <span className="text-neutral-900">
                                  {enginesFormatted}
                                </span>
                              </div>
                            )}
                            {trimsFormatted && (
                              <div>
                                <span className="font-semibold text-neutral-500">
                                  Acabado:{' '}
                                </span>
                                <span className="text-neutral-900">
                                  {trimsFormatted}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="border-t border-neutral-100 px-5 py-3">
                      <button
                        type="button"
                        onClick={() => handleOpenChatForVehicle(vehicle)}
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-bold text-neutral-900 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
                      >
                        Chatear sobre el anuncio
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
      </div>
    </div>
  );
}