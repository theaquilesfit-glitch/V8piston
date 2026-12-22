'use client';

import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type OAuthProviderName = 'google' | 'facebook';
type MainTab = 'servicios' | 'tienda' | 'reservas' | 'pedidos';
type ItemCategory = 'servicio' | 'producto';
type ShopFilter = 'todos' | 'kit' | 'quimico' | 'herramienta';
type ProductSubcategory = Exclude<ShopFilter, 'todos'>;

interface CatalogItem {
  id: string;
  category: ItemCategory;
  title: string;
  price: number;
  detail: string;
  duration_or_format?: string;
  owner_id?: string;
  owner_name: string;
  image_url?: string | null;
  is_featured?: boolean;
}

interface CartItem {
  item: CatalogItem;
  quantity: number;
}

interface BookingRequest {
  id: string;
  service_title: string;
  price: number;
  booking_date: string;
  booking_time: string;
  customer_name?: string;
  customer_email?: string;
  vehicle: string;
  license_plate?: string;
  phone: string;
  status: string;
  is_guest?: boolean;
}

interface OrderLineItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
}

interface OrderRecord {
  id: string;
  created_at: string;
  total: number;
  status: string;
  items: OrderLineItem[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const LOGO_SRC = '/logo-v8piston.png';
const PUBLIC_WASH_IMG = '/detallado-exterior.jpg';
const PUBLIC_INTERIOR_IMG = '/ej8-interior.jpg';
const PUBLIC_CERAMIC_IMG = '/nissan-gtr-r35.jpg';

const PUBLIC_KIT_EXTERIOR_IMG = '/kit mantenimiento ext pro.jpeg';
const PUBLIC_KIT_INTERIOR_IMG = '/kitinterior proteccion total.jpeg';
const PUBLIC_KIT_LLANTAS_IMG = '/kit descontaminado llantas pro.jpeg';
const PUBLIC_KIT_PRO_IMG = '/kit mantenimiento pro.jpeg';
const PUBLIC_KIT_EXT_IMG = '/kit exterior.jpeg';
const PUBLIC_KIT_LAVADO_EXPRESS_IMG = '/kit lavado express.jpeg';
const PUBLIC_CERA_PASTA_IMG = '/cera en pasta.jpeg';
const PUBLIC_LLANTAS_IMG = '/limpiallantas.jpeg';
const PUBLIC_SELLANTE_IMG = '/hidrofobico.jpeg';
const PUBLIC_TAPICERIA_IMG = '/limpiatapiceriaytextil.jpeg';
const PUBLIC_PLASTICOS_IMG = '/acondicionador plastico y goma.jpeg';
const PUBLIC_CLAY_IMG = '/sellante ceramico.jpeg';
const PUBLIC_CHAMPU_IMG = '/champu ext.jpeg';
const PUBLIC_DESCONTAMINANTE_IMG = '/descontaminador ferrico&icecube.jpeg';
const PUBLIC_CRISTALES_IMG = '/limpiacristales.jpeg';
const PUBLIC_ESCURRE_AGUA_IMG = '/escurre agua.jpeg';
const PUBLIC_AMBIENTADOR_POKET_IMG = '/ambientador spray poket.jpeg';
const PUBLIC_AMBIENTADOR_OUD_IMG = '/ambientador oud arab.jpeg';

const WHATSAPP_NUMBER = '34623190912';
const FOOTER_YEAR = 2026;

const INITIAL_CATALOG: CatalogItem[] = [
  {
    id: 'srv-1',
    category: 'servicio',
    title: 'Lavado Detallado Exterior + Interior',
    price: 45,
    detail:
      'Prelavado con espuma activa que reblandece la suciedad sin frotar + lavado manual con guante de microfibra técnica + descontaminado de llantas y pasos de rueda + aspirado profundo de habitáculo y maletero + acondicionado de plásticos en acabado mate original (cero grasa ni brillos falsos).',
    duration_or_format: '1h 30min',
    owner_name: 'Centro Detailing',
    image_url: PUBLIC_WASH_IMG,
    is_featured: false,
  },
  {
    id: 'srv-2',
    category: 'servicio',
    title: 'Limpieza Integral de Tapicería',
    price: 110,
    detail:
      'Inyección-extracción en profundidad en asientos y moquetas + limpieza delicada de techo sin descolgar la tela + higienización antibacteriana de conductos y zonas de contacto + eliminación de olores de tabaco, mascota o humedad + limpieza e hidratación de cuero mate si aplica.',
    duration_or_format: '4h',
    owner_name: 'Centro Detailing',
    image_url: PUBLIC_INTERIOR_IMG,
    is_featured: true,
  },
  {
    id: 'srv-3',
    category: 'servicio',
    title: 'Pulido 1 Paso + Tratamiento Cerámico',
    price: 390,
    detail:
      'Descontaminado químico férrico y físico con clay bar + corrección de brillo en 1 paso (elimina hasta un 70% de microarañazos y swirls de lavados automáticos) + aplicación de coating cerámico hidrofóbico con protección UV + sellado de lunas y nutrición satinada de neumáticos.',
    duration_or_format: '1-2 días',
    owner_name: 'Centro Detailing',
    image_url: PUBLIC_CERAMIC_IMG,
    is_featured: true,
  },
  {
    id: 'prd-1',
    category: 'producto',
    title: 'Kit Interior y Protección Total',
    price: 69,
    detail:
      '[Kit] Pack completo con limpiador textil, acondicionador mate, sellante SiO2, microfibras y brocha.',
    duration_or_format: 'Pack',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_KIT_INTERIOR_IMG,
    is_featured: true,
  },
  {
    id: 'prd-2',
    category: 'producto',
    title: 'Limpiallantas Férrico Profesional',
    price: 16,
    detail:
      '[Químico] Fórmula profesional de pH neutro con efecto sangrante que disuelve químicamente el polvo de frenos quemado e incrustado + seguro para llantas lacadas, diamantadas, pinzas pintadas y tornillería.',
    duration_or_format: '500 ml',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_LLANTAS_IMG,
    is_featured: false,
  },
  {
    id: 'prd-3',
    category: 'producto',
    title: 'Pulidora Orbital (DA) 15mm Pro',
    price: 149,
    detail:
      '[Herramienta] Máquina rotorbital de doble acción con órbita de 15mm y motor de 900W con par constante + arranque progresivo para evitar salpicaduras + plato ventilado que protege la pintura frente a exceso de temperatura.',
    duration_or_format: 'Equipo',
    owner_name: 'Tienda Oficial',
    image_url: null,
    is_featured: false,
  },
  {
    id: 'prd-cristales-1',
    category: 'producto',
    title: 'Limpiacristales Antivaho Sin Cercos',
    price: 14,
    detail:
      '[Químico] Fórmula sin amoníaco que elimina grasa, nicotina, huellas y restos de insectos en lunas interiores y exteriores sin dejar velos ni reflejos nocturnos + apto para lunas tintadas.',
    duration_or_format: '500 ml',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_CRISTALES_IMG,
    is_featured: false,
  },
  {
    id: 'prd-escurre-1',
    category: 'producto',
    title: 'Escurre Agua de Silicona Flexible',
    price: 19,
    detail:
      '[Herramienta] Labio de silicona médica de alta flexibilidad para retirar el grueso del agua de capó, techo y lunas en segundos antes del secado con microfibra + mango ergonómico antideslizante.',
    duration_or_format: '30 cm',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_ESCURRE_AGUA_IMG,
    is_featured: false,
  },
  {
    id: 'prd-ambientador-1',
    category: 'producto',
    title: 'Ambientador Spray Pocket Neutro / Fresco',
    price: 12,
    detail:
      '[Químico] Formato spray compacto de bolsillo para guantera o portavasos + neutraliza olores sin saturar tejidos ni dejar manchas en tapicería o salpicadero.',
    duration_or_format: '100 ml',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_AMBIENTADOR_POKET_IMG,
    is_featured: false,
  },
  {
    id: 'prd-ambientador-arabe',
    category: 'producto',
    title: 'Ambientador Spray Pocket Oud Árabe',
    price: 15,
    detail:
      '[Químico] Formato spray compacto de bolsillo con perfil de perfumería árabe (oud, ámbar y notas especiadas suaves) de fijación equilibrada para habitáculo sin recargar.',
    duration_or_format: '100 ml',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_AMBIENTADOR_OUD_IMG,
    is_featured: false,
  },
  {
    id: 'prd-kit-lavado-express',
    category: 'producto',
    title: 'Kit Lavado Express (3 uds)',
    price: 29,
    detail:
      '[Kit] Pack de lavado rápido sin agua con spray limpiador/abrillantador y 2 toallas de microfibra de alto gramaje.',
    duration_or_format: '3 uds',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_KIT_LAVADO_EXPRESS_IMG,
    is_featured: false,
  },
  {
    id: 'prd-cera-carnauba',
    category: 'producto',
    title: 'Cera en Pasta Carnauba + Aplicador',
    price: 26,
    detail:
      '[Químico] Cera natural de carnauba en pasta (250 g) para un brillo profundo y protección cálida de la pintura + incluye aplicador de espuma.',
    duration_or_format: '250 g',
    owner_name: 'Tienda Oficial',
    image_url: PUBLIC_CERA_PASTA_IMG,
    is_featured: false,
  },
];

const SHOP_FILTER_LABELS: Record<ShopFilter, string> = {
  todos: 'Todos',
  kit: 'Kits',
  quimico: 'Químicos',
  herramienta: 'Herramientas',
};

function getServiceProfitTag(item: CatalogItem): string {
  if (item.price >= 300) return 'Mayor margen';
  if (item.price >= 95) return 'Alta demanda';
  return 'Puerta de entrada';
}

function getDefaultServiceImage(item: CatalogItem): string {
  const lower = item.title.toLowerCase();
  if (lower.includes('cerám') || lower.includes('pulido')) return PUBLIC_CERAMIC_IMG;
  if (lower.includes('lavado detallado exterior')) return PUBLIC_WASH_IMG;
  if (lower.includes('tapic') || (lower.includes('interior') && !lower.includes('exterior'))) {
    return PUBLIC_INTERIOR_IMG;
  }
  return PUBLIC_WASH_IMG;
}

function getMappedProductImage(item: CatalogItem): string | null {
  const lower = item.title.toLowerCase();

  if (lower.includes('cera en pasta') || lower.includes('carnauba')) {
    return PUBLIC_CERA_PASTA_IMG;
  }
  if (lower.includes('lavado express')) {
    return PUBLIC_KIT_LAVADO_EXPRESS_IMG;
  }
  if (lower.includes('limpiacristales') || lower.includes('cristal') || lower.includes('antivaho')) {
    return PUBLIC_CRISTALES_IMG;
  }
  if (lower.includes('escurre') || lower.includes('silicona')) {
    return PUBLIC_ESCURRE_AGUA_IMG;
  }
  if (lower.includes('oud') || lower.includes('árabe') || lower.includes('arabe')) {
    return PUBLIC_AMBIENTADOR_OUD_IMG;
  }
  if (
    lower.includes('ambientador') ||
    lower.includes('poket') ||
    lower.includes('pocket') ||
    lower.includes('neutro')
  ) {
    return PUBLIC_AMBIENTADOR_POKET_IMG;
  }

  if (lower.includes('kit interior') || lower.includes('protección total')) {
    return PUBLIC_KIT_INTERIOR_IMG;
  }
  if (lower.includes('kit descontaminado') || lower.includes('llantas pro')) {
    return PUBLIC_KIT_LLANTAS_IMG;
  }
  if (lower.includes('kit mantenimiento ext')) {
    return PUBLIC_KIT_EXTERIOR_IMG;
  }
  if (lower.includes('kit mantenimiento pro')) {
    return PUBLIC_KIT_PRO_IMG;
  }
  if (lower.includes('kit exterior')) {
    return PUBLIC_KIT_EXT_IMG;
  }

  if (lower.includes('clay lube') || lower.includes('descontaminante')) {
    return PUBLIC_DESCONTAMINANTE_IMG;
  }
  if (lower.includes('limpiallantas') || lower.includes('férrico') || lower.includes('ferrico')) {
    return PUBLIC_LLANTAS_IMG;
  }
  if (lower.includes('tapicería') || lower.includes('tapiceria') || lower.includes('textil')) {
    return PUBLIC_TAPICERIA_IMG;
  }
  if (lower.includes('cerámico') || lower.includes('ceramico') || lower.includes('sio2')) {
    return PUBLIC_CLAY_IMG;
  }
  if (
    lower.includes('hidrofób') ||
    lower.includes('hidrofob') ||
    lower.includes('rápido') ||
    lower.includes('rapido')
  ) {
    return PUBLIC_SELLANTE_IMG;
  }
  if (
    lower.includes('apc') ||
    lower.includes('plástico') ||
    lower.includes('plastico') ||
    lower.includes('goma') ||
    lower.includes('acondicionador')
  ) {
    return PUBLIC_PLASTICOS_IMG;
  }
  if (lower.includes('champú') || lower.includes('champu')) {
    return PUBLIC_CHAMPU_IMG;
  }

  return null;
}

function normalizeImageSrc(raw?: string | null): string | null {
  const url = raw?.trim();
  if (!url) return null;
  if (url.startsWith('https://') || url.startsWith('http://')) {
    return url;
  }
  if (url.startsWith('/')) {
    return url.includes('%') ? url : encodeURI(url);
  }
  return null;
}

function getCatalogImageUrl(item: CatalogItem, broken: boolean): string | null {
  if (item.category === 'servicio') {
    const mapped = getDefaultServiceImage(item);
    if (!broken) return mapped;
    return normalizeImageSrc(item.image_url);
  }

  const mappedProduct = getMappedProductImage(item);
  const normalizedRemote = normalizeImageSrc(item.image_url);

  if (!broken && mappedProduct) return mappedProduct;
  if (broken && normalizedRemote) return normalizedRemote;
  return normalizedRemote ?? mappedProduct;
}

function getBrandBackdropClass(item: CatalogItem): string {
  if (item.category === 'servicio') {
    const lower = item.title.toLowerCase();
    if (lower.includes('cerám') || lower.includes('pulido')) {
      return 'bg-gradient-to-br from-neutral-950 via-stone-900 to-amber-950/80';
    }
    if (lower.includes('tapic') || lower.includes('interior')) {
      return 'bg-gradient-to-br from-neutral-950 via-neutral-800 to-slate-900';
    }
    return 'bg-gradient-to-br from-neutral-950 via-zinc-900 to-neutral-800';
  }

  const sub = inferProductSubcategory(item);
  if (sub === 'kit') return 'bg-gradient-to-br from-neutral-950 via-stone-900 to-amber-900/70';
  if (sub === 'herramienta') return 'bg-gradient-to-br from-neutral-950 via-slate-900 to-sky-950/70';
  return 'bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800';
}

function inferProductSubcategory(item: CatalogItem): ProductSubcategory {
  const title = item.title.toLowerCase();
  const detail = (item.detail || '').toLowerCase();
  const full = `${title} ${detail}`;

  if (title.includes('cera en pasta') || title.includes('carnauba')) {
    return 'quimico';
  }

  if (detail.startsWith('[kit]') || full.includes('[kit]')) return 'kit';
  if (detail.startsWith('[herramienta]') || full.includes('[herramienta]')) return 'herramienta';
  if (
    detail.startsWith('[quimico]') ||
    detail.startsWith('[químico]') ||
    full.includes('[quimico]') ||
    full.includes('[químico]')
  ) {
    return 'quimico';
  }

  if (
    /\b(kit|kits|pack|packs|combo|combos|bundle|lote|lotes)\b/.test(full) ||
    full.includes('ahorra ') ||
    (full.includes('incluye ') && (full.includes('+') || full.includes(' uds')))
  ) {
    return 'kit';
  }

  if (
    /\b(pulidora|rotorbital|foam lance|lanza|pincel|pinceles|cepillo|cepillos|toalla|toallas|guante|guantes|bayeta|bayetas|aplicador|aplicadores|máquina|maquina|aspirador|rotativa|escurre|silicona)\b/.test(
      full
    )
  ) {
    return 'herramienta';
  }

  return 'quimico';
}

function cleanDetailText(detail: string): string {
  return detail.replace(/^\[(kit|químico|quimico|herramienta)\]\s*/i, '').trim();
}

function extractIncludedItems(detail: string): string[] {
  const cleaned = cleanDetailText(detail);
  const afterIncludes = cleaned.split(/incluye[:\s]+/i)[1] ?? cleaned;
  const parts = afterIncludes
    .split(/\s*\+\s*|\s*;\s*|\s*,\s*(?=[A-ZÁÉÍÓÚÑ0-9])/)
    .map((p) => p.replace(/\.$/, '').trim())
    .filter((p) => p.length > 2 && p.length < 130);

  return parts.length >= 2 ? parts : [];
}

function extractSavingsNote(detail: string): string | null {
  const match = detail.match(/ahorra\s+[^.]+/i);
  return match ? match[0].trim() : null;
}

interface EditorialPitch {
  badge: string;
  sectionLabel: string;
  headline: string;
  trustStatement: string;
  needHook: string;
  idealFor: string;
  resultNote: string;
  usageOrProtocolLabel: string;
  usageOrProtocol: string;
  guarantees: string[];
}

function buildEditorialPitch(item: CatalogItem): EditorialPitch {
  if (item.category === 'servicio') {
    const titleLower = item.title.toLowerCase();
    const isCeramic = titleLower.includes('cerám') || titleLower.includes('pulido');
    const isInterior = titleLower.includes('tapic') || titleLower.includes('interior');

    return {
      badge: 'Servicio de Centro',
      sectionLabel: 'Protocolo paso a paso en cabina',
      headline: isCeramic
        ? 'Recupera ese reflejo profundo de coche recién estrenado y blinda tu pintura frente al sol, la cal y la suciedad.'
        : isInterior
        ? 'Saca de raíz manchas, grasa acumulada y olores que el aspirado normal no toca. Vuelve a disfrutar al sentarte.'
        : 'Olvídate de los rodillos que rayan tu laca: limpieza técnica segura que devuelve vida al interior y al exterior.',
      trustStatement:
        'Trabajamos a puerta cerrada, sin prisas y revisando cada panel contigo. Usamos microfibras limpias por coche y químicos de pH equilibrado que cuidan gomas, molduras y cueros.',
      needHook: isCeramic
        ? 'Los swirls y la oxidación no se van lavando. Cuanto antes protejas el barniz con cerámico, más fácil será mantenerlo limpio y mayor será el valor del coche.'
        : isInterior
        ? 'La suciedad en asientos y moquetas se mete en la fibra y acaba resecando tejidos y generando olor a cerrado. Una extracción a tiempo ahorra desgaste irreversible.'
        : 'Un lavado convencional deja marcas circulares y cal incrustada. Hacerlo con técnica de detailing alarga el brillo y evita gastar el doble en correcciones futuras.',
      idealFor: isCeramic
        ? 'Coches con pintura apagada, marcas de lavado, recién comprados que quieres blindar o antes de venderlo.'
        : isInterior
        ? 'Asientos con cercos de agua/café, coches de segunda mano recién adquiridos, viajes con niños o mascotas.'
        : 'Mantenimiento mensual de calidad, dejarlo impecable para un evento o quitar suciedad de carretera sin riesgos.',
      resultNote: isCeramic
        ? 'Acabado espejo, tacto ultra-liso y agua que resbala en gotas nada más caer.'
        : isInterior
        ? 'Tejidos sueltos y recuperados, olor a limpio real (no ambientador cargante) y plásticos mates.'
        : 'Carrocería con brillo limpio, llantas despejadas de ferodo y habitáculo fresco y ordenado.',
      usageOrProtocolLabel: 'Tiempo estimado y entrega',
      usageOrProtocol: `${item.duration_or_format || 'Cita programada'} · Revisión final con luz de inspección antes de la entrega.`,
      guarantees: [
        'Inspección previa antes de empezar',
        'Productos seguros para lacas y cueros',
        'Trato directo y reserva en la web',
      ],
    };
  }

  const sub = inferProductSubcategory(item);
  if (sub === 'kit') {
    return {
      badge: 'Kits',
      sectionLabel: 'Todo lo que incluye este kit',
      headline:
        'El combo exacto que usamos para mantener el coche impecable en casa, sin comprar de más ni equivocarte de producto.',
      trustStatement:
        'Cada producto del pack está elegido para trabajar en equipo: el champú respeta el sellante y las toallas secan sin arrastrar microarañazos.',
      needHook:
        'Comprar botes sueltos suele salir más caro y deja pasos sin cubrir. Con el kit tienes la rutina cerrada desde el primer lavado.',
      idealFor:
        'Quien quiere cuidar su coche en casa con acabado profesional y ahorrar dinero frente a la compra individual.',
      resultNote:
        'Lavados mucho más rápidos, agua que escurre sola en la laca y secado en minutos sin marcas de cal.',
      usageOrProtocolLabel: 'Cómo sacarle partido',
      usageOrProtocol:
        'Lava siempre a la sombra con la carrocería fría, aplica el sellante sobre superficie limpia y seca con las microfibras incluidas.',
      guarantees: [
        'Ahorro directo en el pack',
        'Pasos 100% compatibles entre sí',
        'Te resolvemos dudas de uso por WhatsApp',
      ],
    };
  }

  if (sub === 'herramienta') {
    return {
      badge: 'Herramientas',
      sectionLabel: 'Características y equipo',
      headline:
        'Control de taller en tu mano: trabaja en menos tiempo, con resultados uniformes y cuidando cada curva de la carrocería.',
      trustStatement:
        'Material pensado para aguantar sesiones largas sin perder rendimiento ni castigar cantos, plásticos o barnices delicados.',
      needHook:
        'Con la herramienta adecuada el esfuerzo baja a la mitad y el acabado sube varios niveles desde la primera pasada.',
      idealFor:
        'Aficionados exigentes y profesionales que buscan precisión, comodidad y cero hologramas o marcas.',
      resultNote:
        'Acabado homogéneo, menor fatiga en brazos y muñecas y control total incluso en zonas estrechas.',
      usageOrProtocolLabel: 'Consejo de uso y cuidado',
      usageOrProtocol:
        'Trabaja sin apretar en exceso, limpia esponjas o fibras al terminar y guarda el equipo en lugar seco.',
      guarantees: [
        'Diseño ergonómico y estable',
        'Segura en pinturas delicadas',
        'Asesoramiento técnico directo',
      ],
    };
  }

  return {
    badge: 'Químicos',
    sectionLabel: 'Propiedades y aplicación',
    headline:
      'Química profesional concentrada que arranca la suciedad difícil sin resecar gomas, quemar plásticos ni dañar lacados.',
    trustStatement:
      'Fórmula de estudio equilibrada para actuar donde tiene que actuar y aclararse limpia, sin dejar velos ni residuos grasientos.',
    needHook:
      'El polvo de frenos, la resina y la suciedad de carretera se clavan en la superficie y oxidan el acabado si no se neutralizan a tiempo.',
    idealFor:
      'Coches de uso diario, llantas con ferodo negro persistente y mantenimiento seguro entre sesiones de detailing.',
    resultNote:
      'Limpieza profunda al primer paso, acabado natural de fábrica y superficies preparadas para proteger.',
    usageOrProtocolLabel: 'Modo de uso recomendado',
    usageOrProtocol:
      'Aplica con la pieza fría y a la sombra, deja actuar el tiempo indicado sin que se seque y aclara con agua a presión o retira con microfibra.',
    guarantees: [
      'Cunde muchísimo por aplicación',
      'Acabado limpio sin brillos artificiales',
      'Seguro para mantenimiento habitual',
    ],
  };
}

function buildAssistantReply(prompt: string, catalog: CatalogItem[]): string {
  const q = prompt.toLowerCase();
  const findItem = (re: RegExp) =>
    catalog.find((i) => i.category === 'producto' && re.test(`${i.title} ${i.detail}`));

  if (q.includes('cera') || q.includes('carnauba')) {
    const item = findItem(/cera en pasta|carnauba/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Cera en Pasta Carnauba + Aplicador (26 €)';
    return (
      `Para un brillo cálido y protección natural de la pintura, ve directo a ${name}. ` +
      `Aplica una capa fina con la esponja sobre la carrocería fría y limpia, deja curar unos minutos y retira con microfibra suave.`
    );
  }

  if (q.includes('lavado express') || q.includes('sin agua')) {
    const item = findItem(/lavado express/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Kit Lavado Express (3 uds) (29 €)';
    return (
      `Si necesitas dejar el coche limpio y brillante rápido sin manguera, te encaja ${name}. ` +
      `Úsalo siempre a la sombra y con suciedad ligera (polvo o marcas recientes), nunca sobre barro seco.`
    );
  }

  if (
    q.includes('cristal') ||
    q.includes('luna') ||
    q.includes('vaho') ||
    q.includes('parabrisas')
  ) {
    const item = findItem(/cristal|luna|vaho/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Limpiacristales Antivaho Sin Cercos (14 €)';
    return (
      `Para dejar las lunas sin cercos ni reflejos de noche, te encaja ${name}. ` +
      `No lleva amoníaco, así que es seguro incluso en lunas tintadas. Aplícalo a la sombra con dos microfibras (una para limpiar y otra seca para rematar).`
    );
  }

  if (q.includes('escurre') || q.includes('silicona') || q.includes('secado') || q.includes('agua')) {
    const item = findItem(/escurre|silicona/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Escurre Agua de Silicona Flexible (19 €)';
    return (
      `Para quitar el grueso del agua rápido antes de pasar la toalla, te recomiendo ${name}. ` +
      `Asegúrate de que el coche esté recién aclarado y sin arena para evitar cualquier marca.`
    );
  }

  if (
    q.includes('ambientador') ||
    q.includes('perfume') ||
    q.includes('árabe') ||
    q.includes('arabe') ||
    q.includes('oud') ||
    q.includes('spray') ||
    q.includes('guantera')
  ) {
    if (q.includes('árabe') || q.includes('arabe') || q.includes('oud') || q.includes('perfume')) {
      const item = findItem(/oud|árabe|arabe/i);
      const name = item
        ? `${item.title} (${item.price} €)`
        : 'Ambientador Spray Pocket Oud Árabe (15 €)';
      return (
        `Si buscas un aroma con carácter sin recargar la cabina, tienes el ${name}. ` +
        `Es formato bolsillo (100 ml) para llevar en la guantera y con perfil de oud, ámbar y especias suaves.`
      );
    }
    const item = findItem(/neutro|fresco|pocket/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Ambientador Spray Pocket Neutro / Fresco (12 €)';
    return (
      `En formato spray pequeño tienes ${name} (12 €) si prefieres olor limpio y discreto, o la versión Oud Árabe (15 €) si buscas perfume más marcado.`
    );
  }

  if (
    q.includes('plastic') ||
    q.includes('plástic') ||
    q.includes('goma') ||
    q.includes('salpicadero')
  ) {
    const item = findItem(/plástico|plastico|goma|acondicionador/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Acondicionador de Plásticos y Gomas (17 €)';
    return (
      `Para plásticos y gomas, yo te recomiendo ir directo a ${name}. ` +
      `Te deja un acabado mate/satinado limpio, sin ese brillo grasiento que atrae polvo.\n` +
      `Consejo: aplícalo con la pieza fría y a la sombra, y retira sobrante con microfibra. Si el plástico está blanqueado por el sol o agrietado, pásanos foto por WhatsApp.`
    );
  }

  if (q.includes('llanta') || q.includes('ferodo') || q.includes('freno') || q.includes('férrico')) {
    const item = findItem(/llanta|férrico|ferrico/i);
    const name = item ? `${item.title} (${item.price} €)` : 'Limpiallantas Férrico Profesional (16 €)';
    return (
      `Para ferodo incrustado, la compra más lógica es ${name}. ` +
      `Disuelve la contaminación metálica sin que tengas que castigar el aro frotando.\n` +
      `Úsalo a la sombra con llanta fría y aclara bien antes de que seque.`
    );
  }

  if (q.includes('asiento') || q.includes('tapic') || q.includes('mancha') || q.includes('olor')) {
    const item = findItem(/tapic|textil|interior/i);
    const name = item
      ? `${item.title} (${item.price} €)`
      : 'Limpiador de Tapicería y Textiles (18 €)';
    return (
      `Si es una mancha puntual, empieza por ${name}. ` +
      `Si hay olor a humedad, tabaco o cercos profundos en toda la cabina, te compensa más reservar cita de Limpieza Integral de Tapicería en el centro.`
    );
  }

  if (q.includes('envío') || q.includes('envio') || q.includes('recoger') || q.includes('tarda')) {
    return (
      `Los pedidos de tienda salen en 24-48 h laborables con embalaje antifugas, o puedes recoger en el centro. ` +
      `Si me dices tu código postal o urgencia, te lo confirmamos por WhatsApp.`
    );
  }

  return (
    `Para darte una recomendación exacta y no hacerte gastar de más, dime qué pieza exacta quieres tratar ` +
    `(cera, lavado express, cristales, escurre agua, ambientador, plásticos/gomas, llantas, tapicería o brillo de pintura).`
  );
}

function getUserDisplayName(user: User): string {
  const meta = user.user_metadata || {};
  return meta.full_name || meta.name || user.email?.split('@')[0] || 'Cliente';
}

function getUserInitials(user: User): string {
  const name = getUserDisplayName(user).trim();
  const parts = name.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || 'DT';
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [oauthLoading, setOauthLoading] = useState<OAuthProviderName | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  const [guestBookingAllowed, setGuestBookingAllowed] = useState(false);
  const [bookingGateService, setBookingGateService] = useState<CatalogItem | null>(null);
  const bookingGateServiceRef = useRef<CatalogItem | null>(null);
  bookingGateServiceRef.current = bookingGateService;

  const [logoError, setLogoError] = useState(false);
  const [activeTab, setActiveTab] = useState<MainTab>('servicios');
  const [shopFilter, setShopFilter] = useState<ShopFilter>('todos');
  const [searchInput, setSearchInput] = useState('');

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});
  const [fallbackImageIds, setFallbackImageIds] = useState<Record<string, boolean>>({});

  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [catalogNotice, setCatalogNotice] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderSaving, setOrderSaving] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const [bookingService, setBookingService] = useState<CatalogItem | null>(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:30');
  const [bookingName, setBookingName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingVehicle, setBookingVehicle] = useState('');
  const [bookingPlate, setBookingPlate] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingSaving, setBookingSaving] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hola, soy el asesor de V8piston. Puedo ayudarte a elegir servicio o producto, resolver compatibilidades, comparar opciones y aclarar envíos.',
    },
  ]);

  const openBookingFlow = (srv: CatalogItem) => {
    if (user || guestBookingAllowed) {
      setBookingService(srv);
      return;
    }
    setBookingGateService(srv);
  };

  const handleCatalogImgError = (item: CatalogItem) => {
    if (!brokenImageIds[item.id]) {
      setBrokenImageIds((prev) => ({ ...prev, [item.id]: true }));
      return;
    }
    setFallbackImageIds((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: true }));
  };

  const loadCatalog = async () => {
    const { data, error } = await supabase
      .from('listings')
      .select('id, category, title, price, detail, owner_id, owner_name, image_url, is_featured')
      .in('category', ['servicio', 'producto'])
      .order('created_at', { ascending: false });

    if (error) {
      setCatalogNotice(`Aviso al cargar catálogo: ${error.message}`);
      return;
    }

    if (data && data.length > 0) {
      const merged = (data as CatalogItem[]).map((item) => ({
        ...item,
        image_url:
          item.category === 'producto'
            ? getMappedProductImage(item) ?? item.image_url ?? null
            : getDefaultServiceImage(item),
      }));
      const deduped = Array.from(new Map(merged.map((item) => [item.id, item])).values());
      setCatalog(deduped);
      setBrokenImageIds({});
      setFallbackImageIds({});
    }
  };

  const loadBookings = async (currentUser: User | null) => {
    if (!currentUser) {
      setBookings((prev) => prev.filter((b) => b.is_guest));
      return;
    }
    const { data, error } = await supabase
      .from('bookings')
      .select(
        'id, service_title, price, booking_date, booking_time, customer_name, customer_email, vehicle, license_plate, phone, status'
      )
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookings(data as BookingRequest[]);
    }
  };

  const loadOrders = async (currentUser: User | null) => {
    if (!currentUser) {
      setOrders([]);
      return;
    }
    const { data, error } = await supabase
      .from('orders')
      .select('id, created_at, total, status, items')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as OrderRecord[]);
    }
  };

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        const currentUser = data.session?.user ?? null;
        setUser(currentUser);
        await Promise.allSettled([
          loadCatalog(),
          loadBookings(currentUser),
          loadOrders(currentUser),
        ]);
      } catch (err) {
        if (!active) return;
        setCatalogNotice(
          err instanceof Error
            ? `Error al iniciar sesión/datos: ${err.message}`
            : 'Error al iniciar datos.'
        );
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      setOauthLoading(null);

      if (currentUser) {
        setAuthModalOpen(false);
        setGuestBookingAllowed(false);
        const pendingService = bookingGateServiceRef.current;
        if (pendingService) {
          setBookingService(pendingService);
          setBookingGateService(null);
        }
        await Promise.allSettled([loadBookings(currentUser), loadOrders(currentUser)]);
      } else {
        setBookings((prev) => prev.filter((b) => b.is_guest));
        setOrders([]);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const query = searchInput.trim().toLowerCase();
  const matches = (item: CatalogItem) =>
    !query ||
    item.title.toLowerCase().includes(query) ||
    item.detail.toLowerCase().includes(query);

  const allServices = catalog.filter((item) => item.category === 'servicio');
  const services = allServices.filter(matches);
  const allProducts = catalog.filter((item) => item.category === 'producto' && matches(item));

  const profitableHeroServices = [...allServices]
    .sort((a, b) => {
      const featuredDiff = Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
      if (featuredDiff !== 0) return featuredDiff;
      return b.price - a.price;
    })
    .slice(0, 4);

  useEffect(() => {
    if (profitableHeroServices.length <= 1 || heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % profitableHeroServices.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [profitableHeroServices.length, heroPaused]);

  const safeHeroIndex =
    profitableHeroServices.length > 0 ? heroIndex % profitableHeroServices.length : 0;
  const activeHeroService = profitableHeroServices[safeHeroIndex] ?? null;

  const handleGoHome = () => {
    setActiveTab('servicios');
    setShopFilter('todos');
    setSearchInput('');
    setSelectedItem(null);
    setBookingService(null);
    setBookingGateService(null);
    setCartOpen(false);
    setAuthModalOpen(false);
    setAiOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickOAuth = async (provider: OAuthProviderName) => {
    setAuthError(null);
    setAuthNotice(null);
    setOauthLoading(provider);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/` },
    });

    if (error) {
      setOauthLoading(null);
      setAuthError(`Error con ${provider}: ${error.message}`);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);

    if (!email.trim() || !password) {
      setAuthError('Introduce correo y contraseña.');
      return;
    }

    setEmailLoading(true);
    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: fullName.trim() || email.split('@')[0] } },
      });
      setEmailLoading(false);
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (!data.session) {
        setAuthNotice('Cuenta creada. Revisa tu correo para confirmarla.');
      } else {
        setAuthModalOpen(false);
        setGuestBookingAllowed(false);
        if (bookingGateService) {
          setBookingService(bookingGateService);
          setBookingGateService(null);
        }
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setEmailLoading(false);
    if (error) {
      setAuthError(error.message);
      return;
    }
    setAuthModalOpen(false);
    setGuestBookingAllowed(false);
    if (bookingGateService) {
      setBookingService(bookingGateService);
      setBookingGateService(null);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setGuestBookingAllowed(false);
    setBookings((prev) => prev.filter((b) => b.is_guest));
    setOrders([]);
    setActiveTab('servicios');
  };

  const addToCart = (item: CatalogItem) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    setSelectedItem(null);
    setCartOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === id ? { ...entry, quantity: entry.quantity + delta } : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);
  const cartCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    if (!user) {
      setCartOpen(false);
      setAuthMode('login');
      setAuthModalOpen(true);
      setCatalogNotice('Inicia sesión o regístrate para guardar tu pedido en Mis pedidos.');
      return;
    }

    setOrderSaving(true);
    setCatalogNotice(null);

    const lineItems: OrderLineItem[] = cart.map((entry) => ({
      id: entry.item.id,
      title: entry.item.title,
      price: entry.item.price,
      quantity: entry.quantity,
    }));

    const { data, error } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total: cartTotal,
        status: 'Confirmado',
        items: lineItems,
      })
      .select('id, created_at, total, status, items')
      .single();

    setOrderSaving(false);

    if (!error && data) {
      setOrders((prev) => [data as OrderRecord, ...prev]);
      setCatalogNotice('Pedido registrado en Mis pedidos.');
    } else {
      const localOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        created_at: new Date().toISOString(),
        total: cartTotal,
        status: 'Confirmado',
        items: lineItems,
      };
      setOrders((prev) => [localOrder, ...prev]);
      setCatalogNotice(
        'Pedido guardado en tu sesión (revisa la tabla orders en Supabase para persistencia).'
      );
    }

    setCart([]);
    setCartOpen(false);
    setActiveTab('pedidos');
  };

  const handleConfirmCartWhatsApp = () => {
    const lines = cart.map(
      (entry) => `- ${entry.quantity}x ${entry.item.title} (${entry.item.price * entry.quantity} €)`
    );
    const text = `Hola V8piston, quiero consultar disponibilidad / pedir por contacto directo:\n${lines.join('\n')}\n\nTotal: ${cartTotal.toLocaleString('es-ES')} €`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleItemWhatsApp = (item: CatalogItem) => {
    const text =
      item.category === 'servicio'
        ? `Hola V8piston, tengo una pregunta sobre el servicio *${item.title}* (${item.price.toLocaleString('es-ES')} €) antes de reservar.`
        : `Hola V8piston, tengo una consulta sobre *${item.title}* (${item.price.toLocaleString('es-ES')} €).`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !bookingService ||
      !bookingDate ||
      !bookingName.trim() ||
      !bookingEmail.trim() ||
      !bookingVehicle.trim() ||
      !bookingPlate.trim()
    ) {
      return;
    }

    setBookingSaving(true);
    setCatalogNotice(null);

    const normalizedPlate = bookingPlate.trim().toUpperCase();
    const isGuest = !user;

    const payload = {
      user_id: user?.id ?? null,
      service_id: bookingService.id,
      service_title: bookingService.title,
      price: bookingService.price,
      booking_date: bookingDate,
      booking_time: bookingTime,
      customer_name: bookingName.trim(),
      customer_email: bookingEmail.trim(),
      vehicle: bookingVehicle.trim(),
      license_plate: normalizedPlate,
      phone: bookingPhone.trim() || 'No indicado',
      status: 'Pendiente',
    };

    const { data, error } = await supabase
      .from('bookings')
      .insert(payload)
      .select(
        'id, service_title, price, booking_date, booking_time, customer_name, customer_email, vehicle, license_plate, phone, status'
      )
      .single();

    const savedBooking: BookingRequest =
      !error && data
        ? { ...(data as BookingRequest), is_guest: isGuest }
        : { id: `local-${Date.now()}`, ...payload, is_guest: isGuest };

    let notifyOk = false;
    try {
      const res = await fetch('/api/bookings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...savedBooking, event: 'create' }),
      });
      notifyOk = res.ok;
    } catch {
      notifyOk = false;
    }

    setBookingSaving(false);

    setBookings((prev) => [savedBooking, ...prev]);

    if (!error && data) {
      setCatalogNotice(
        notifyOk
          ? 'Reserva registrada y notificación enviada a tu correo y móvil.'
          : 'Reserva registrada en la web. Revisa la configuración de /api/bookings/notify para correo/móvil.'
      );
    } else {
      setCatalogNotice(
        'Reserva anotada en tu sesión (revisa permisos o columnas de Supabase en bookings).'
      );
    }

    setBookingService(null);
    setBookingDate('');
    setBookingName('');
    setBookingEmail('');
    setBookingVehicle('');
    setBookingPlate('');
    setBookingPhone('');
    setActiveTab('reservas');
  };

  const handleCancelBooking = async (booking: BookingRequest) => {
    const confirmed = window.confirm(
      `¿Seguro que quieres cancelar y eliminar la reserva de "${booking.service_title}" del ${booking.booking_date} a las ${booking.booking_time}?`
    );
    if (!confirmed) return;

    setCancellingId(booking.id);
    setCatalogNotice(null);

    if (user && !booking.id.startsWith('local-')) {
      const { data, error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', booking.id)
        .eq('user_id', user.id)
        .select('id');

      if (error) {
        setCancellingId(null);
        setCatalogNotice(`No se pudo eliminar la reserva en Supabase: ${error.message}`);
        return;
      }

      if (!data || data.length === 0) {
        setCancellingId(null);
        setCatalogNotice(
          'Supabase no borró ninguna fila (revisa la política DELETE en RLS o si la reserva tiene user_id distinto).'
        );
        return;
      }
    }

    setBookings((prev) => prev.filter((item) => item.id !== booking.id));

    let notifyOk = false;
    try {
      const res = await fetch('/api/bookings/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...booking,
          status: 'Cancelada',
          event: 'cancel',
        }),
      });
      notifyOk = res.ok;
    } catch {
      notifyOk = false;
    }

    setCancellingId(null);
    setCatalogNotice(
      notifyOk
        ? 'Reserva cancelada, eliminada de tu lista y notificación enviada.'
        : 'Reserva cancelada y eliminada de tu lista.'
    );
  };

  const handleSendAiQuestion = async (textToSend?: string) => {
    const content = (textToSend ?? aiInput).trim();
    if (!content || aiLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };

    const nextHistory = [...aiMessages, userMsg];
    setAiMessages(nextHistory);
    if (!textToSend) setAiInput('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          catalog: catalog.map((i) => ({
            category: i.category,
            title: i.title,
            price: i.price,
            duration_or_format: i.duration_or_format,
            detail: cleanDetailText(i.detail),
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && typeof data?.reply === 'string' && data.reply.trim()) {
        setAiMessages((prev) => [
          ...prev,
          { id: `a-${Date.now() + 1}`, role: 'assistant', text: data.reply.trim() },
        ]);
        return;
      }

      const localReply = buildAssistantReply(content, catalog);
      const reason = data?.providerDetail || data?.error || `HTTP ${res.status}`;
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: `${localReply}\n\n(Modo asesor rápido · IA no disponible: ${reason})`,
        },
      ]);
    } catch {
      const localReply = buildAssistantReply(content, catalog);
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: 'assistant',
          text: `${localReply}\n\n(Modo asesor rápido · sin conexión con /api/chat)`,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const lastUserQuestion =
    [...aiMessages].reverse().find((m) => m.role === 'user')?.text ??
    'Hola V8piston, necesito asesoramiento comercial sobre un servicio o producto.';

  const shopCounts: Record<ShopFilter, number> = {
    todos: allProducts.length,
    kit: allProducts.filter((item) => inferProductSubcategory(item) === 'kit').length,
    quimico: allProducts.filter((item) => inferProductSubcategory(item) === 'quimico').length,
    herramienta: allProducts.filter((item) => inferProductSubcategory(item) === 'herramienta').length,
  };

  const products =
    shopFilter === 'todos'
      ? allProducts
      : allProducts.filter((item) => inferProductSubcategory(item) === shopFilter);

  const selectedPitch = selectedItem ? buildEditorialPitch(selectedItem) : null;
  const selectedIncluded = selectedItem ? extractIncludedItems(selectedItem.detail) : [];
  const selectedSavings = selectedItem ? extractSavingsNote(selectedItem.detail) : null;
  const activeHeroImageUrl = activeHeroService
    ? getCatalogImageUrl(activeHeroService, Boolean(brokenImageIds[activeHeroService.id]))
    : null;
  const showActiveHeroImage = Boolean(
    activeHeroService && activeHeroImageUrl && !fallbackImageIds[activeHeroService.id]
  );

  return (
    <div
      className="flex min-h-[100dvh] flex-col overflow-x-clip bg-[#fafafa] text-neutral-950"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.03) 1px, transparent 1px)',
        backgroundSize: '44px 44px',
      }}
    >
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3.5 py-2.5 sm:px-4 sm:py-3.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleGoHome}
              className="flex min-w-0 items-center gap-2 text-left active:opacity-80"
            >
              {!logoError && (
                <img
                  src={LOGO_SRC}
                  alt="Logo V8piston"
                  onError={() => setLogoError(true)}
                  className="h-8 w-auto shrink-0 object-contain sm:h-9"
                />
              )}
              <span className="truncate leading-tight">
                <span className="block text-base font-black tracking-tight text-neutral-950 sm:text-lg">
                  V8<span className="font-semibold text-neutral-500">piston</span>
                </span>
                <span className="hidden text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500 sm:block">
                  CENTRO DE DETAILING · TIENDA OFICIAL
                </span>
              </span>
            </button>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="min-h-[38px] rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 active:bg-neutral-100 hover:bg-neutral-50 sm:px-3.5"
              >
                Carrito ({cartCount})
              </button>

              {authLoading ? null : user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  title={`Salir (${getUserDisplayName(user)})`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-[11px] font-black text-neutral-900 active:bg-neutral-200"
                >
                  {getUserInitials(user)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="min-h-[38px] rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 active:bg-neutral-100 hover:bg-neutral-50 sm:px-3.5"
                >
                  Entrar
                </button>
              )}
            </div>
          </div>

          <nav
            aria-label="Secciones principales"
            className="-mx-3.5 mt-2.5 flex items-center gap-1.5 overflow-x-auto px-3.5 pb-0.5 sm:mx-0 sm:mt-3 sm:flex-wrap sm:px-0"
          >
            <button
              type="button"
              onClick={() => setActiveTab('servicios')}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] ${
                activeTab === 'servicios'
                  ? 'bg-neutral-950 text-white'
                  : 'border border-neutral-200/80 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 sm:border-transparent sm:bg-transparent'
              }`}
            >
              Servicios ({services.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tienda')}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] ${
                activeTab === 'tienda'
                  ? 'bg-neutral-950 text-white'
                  : 'border border-neutral-200/80 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 sm:border-transparent sm:bg-transparent'
              }`}
            >
              Tienda ({allProducts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reservas')}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] ${
                activeTab === 'reservas'
                  ? 'bg-neutral-950 text-white'
                  : 'border border-neutral-200/80 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 sm:border-transparent sm:bg-transparent'
              }`}
            >
              Reservas ({user ? bookings.length : 0})
            </button>
            {user && (
              <button
                type="button"
                onClick={() => setActiveTab('pedidos')}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-[0.98] ${
                  activeTab === 'pedidos'
                    ? 'bg-neutral-950 text-white'
                    : 'border border-neutral-200/80 bg-neutral-50 text-neutral-700 hover:bg-neutral-100 sm:border-transparent sm:bg-transparent'
              }`}
              >
                Pedidos ({orders.length})
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-3.5 py-6 pb-24 sm:px-4 sm:py-10 sm:pb-10">
        {catalogNotice && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs font-bold text-neutral-800 shadow-2xs">
            <span>{catalogNotice}</span>
            <button
              type="button"
              onClick={() => setCatalogNotice(null)}
              className="shrink-0 px-1 text-neutral-400 hover:text-neutral-900"
            >
              ✕
            </button>
          </div>
        )}

        {(activeTab === 'servicios' || activeTab === 'tienda') && (
          <section className="mb-10 grid grid-cols-1 items-center gap-6 sm:mb-12 sm:gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h1 className="text-3xl font-black leading-[1.08] tracking-tight text-neutral-950 sm:text-5xl">
                Detailing profesional{' '}
                <span className="font-extrabold text-neutral-400">
                  y productos para cuidarlo.
                </span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 sm:mt-4 sm:text-base">
                Reserva tu cita de lavado detallado, tapicería o pulido cerámico desde la web.
                Compra kits, químicos y herramientas profesionales.
              </p>

              <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-2 shadow-sm sm:mt-6 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Buscar servicio, kit, químico o herramienta..."
                  className="w-full flex-1 bg-transparent px-3 py-2.5 text-base focus:outline-none sm:py-2 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (activeHeroService) {
                      openBookingFlow(activeHeroService);
                    } else {
                      setActiveTab('servicios');
                    }
                  }}
                  className="min-h-[44px] w-full shrink-0 rounded-xl bg-neutral-950 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white active:bg-neutral-800 hover:bg-neutral-800 sm:min-h-0 sm:w-auto sm:py-2 sm:normal-case sm:tracking-normal"
                >
                  Reservar cita
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              {activeHeroService ? (
                <div
                  onMouseEnter={() => setHeroPaused(true)}
                  onMouseLeave={() => setHeroPaused(false)}
                  onClick={() => setSelectedItem(activeHeroService)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedItem(activeHeroService);
                    }
                  }}
                  className={`group relative flex h-64 w-full cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-neutral-200 shadow-lg transition hover:border-neutral-950/50 sm:h-80 ${getBrandBackdropClass(
                    activeHeroService
                  )}`}
                >
                  {showActiveHeroImage && activeHeroImageUrl ? (
                    <img
                      src={activeHeroImageUrl}
                      alt={activeHeroService.title}
                      onError={() => handleCatalogImgError(activeHeroService)}
                      className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-black uppercase tracking-[0.35em] text-white/15">
                        V8PISTON · DETAILING
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

                  <div
                    className="relative z-10 flex items-center justify-between gap-2 px-3.5 pt-3.5 sm:px-4 sm:pt-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-neutral-950 shadow-xs sm:px-3">
                      {getServiceProfitTag(activeHeroService)}
                    </span>

                    {profitableHeroServices.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Servicio destacado anterior"
                          onClick={() =>
                            setHeroIndex(
                              (prev) =>
                                (prev - 1 + profitableHeroServices.length) %
                                profitableHeroServices.length
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-xs font-bold text-white backdrop-blur-xs transition active:bg-black/90 hover:bg-black/85 sm:h-8 sm:w-8"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          aria-label="Siguiente servicio destacado"
                          onClick={() =>
                            setHeroIndex((prev) => (prev + 1) % profitableHeroServices.length)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-xs font-bold text-white backdrop-blur-xs transition active:bg-black/90 hover:bg-black/85 sm:h-8 sm:w-8"
                        >
                          →
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="relative z-10 px-4 pb-3.5 text-white sm:px-5 sm:pb-4">
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-300 sm:text-[11px]">
                          {activeHeroService.duration_or_format
                            ? `${activeHeroService.duration_or_format} · Pulsa para ver protocolo`
                            : 'Pulsa para ver protocolo'}
                        </p>
                        <p className="mt-0.5 truncate text-base font-black sm:mt-1 sm:text-xl">
                          {activeHeroService.title}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-xl bg-black/75 px-3 py-1.5 text-xs font-black backdrop-blur-xs sm:text-sm">
                          {activeHeroService.price.toLocaleString('es-ES')} €
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBookingFlow(activeHeroService);
                          }}
                          className="min-h-[36px] rounded-xl bg-white px-3.5 py-1.5 text-xs font-black text-neutral-950 transition active:bg-neutral-200 hover:bg-neutral-200"
                        >
                          Elegir
                        </button>
                      </div>
                    </div>

                    {profitableHeroServices.length > 1 && (
                      <div
                        className="mt-3 hidden flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 sm:flex"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          {profitableHeroServices.map((srv, idx) => {
                            const active = idx === safeHeroIndex;
                            return (
                              <button
                                key={srv.id}
                                type="button"
                                onClick={() => setHeroIndex(idx)}
                                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold transition ${
                                  active
                                    ? 'bg-white text-neutral-950'
                                    : 'bg-black/50 text-neutral-200 hover:bg-black/75'
                                }`}
                              >
                                {srv.price} € · {srv.title}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-1">
                          {profitableHeroServices.map((srv, idx) => (
                            <span
                              key={`dot-${srv.id}`}
                              className={`h-1.5 rounded-full transition-all ${
                                idx === safeHeroIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/40'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative flex h-64 w-full items-end overflow-hidden rounded-3xl border border-neutral-200 bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-800 p-6 text-white shadow-lg sm:h-80">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-300">
                      V8piston Detailing
                    </p>
                    <p className="mt-1 text-xl font-black">Cabina y tienda profesional</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === 'servicios' && (
          <section>
            <div className="mb-5 flex items-center justify-between border-b border-neutral-200 pb-3.5 sm:pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 sm:text-[11px]">
                  RESERVA DE CITAS · PULSA PARA VER PROTOCOLO
                </p>
                <h2 className="text-xl font-black text-neutral-950 sm:text-2xl">
                  Servicios de Detailing ({services.length})
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((srv) => {
                const serviceImageUrl = getCatalogImageUrl(srv, Boolean(brokenImageIds[srv.id]));
                const showServiceImage = Boolean(serviceImageUrl && !fallbackImageIds[srv.id]);

                return (
                  <article
                    key={srv.id}
                    onClick={() => setSelectedItem(srv)}
                    className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs transition active:scale-[0.99] hover:-translate-y-0.5 hover:border-neutral-950/40 hover:shadow-md"
                  >
                    <div>
                      <div
                        className={`relative flex h-44 w-full items-end overflow-hidden p-4 ${getBrandBackdropClass(
                          srv
                        )}`}
                      >
                        {showServiceImage && serviceImageUrl ? (
                          <img
                            src={serviceImageUrl}
                            alt={srv.title}
                            onError={() => handleCatalogImgError(srv)}
                            className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="relative z-10 rounded-md bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-200 backdrop-blur-xs">
                            {srv.duration_or_format || 'Servicio en centro'}
                          </span>
                        )}
                      </div>

                      <div className="p-4 pb-0 sm:p-5 sm:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase text-neutral-700">
                            Servicio
                          </span>
                          <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-900">
                            {srv.duration_or_format ? `${srv.duration_or_format} · ` : ''}Ver ficha →
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-base font-black text-neutral-950 sm:mt-3">
                          {srv.title}
                        </h3>
                        <p className="mt-1 text-xl font-extrabold text-neutral-900">
                          {srv.price.toLocaleString('es-ES')} €
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                          {cleanDetailText(srv.detail)}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-4 sm:p-5 sm:pt-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openBookingFlow(srv)}
                        className="min-h-[44px] w-full rounded-xl bg-neutral-950 py-2.5 text-xs font-bold uppercase tracking-wider text-white active:bg-neutral-800 hover:bg-neutral-800"
                      >
                        Reservar cita
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === 'tienda' && (
          <section>
            <div className="mb-5 flex flex-col gap-3.5 border-b border-neutral-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 sm:text-[11px]">
                  KITS, QUÍMICOS Y HERRAMIENTAS · PULSA PARA VER DETALLE
                </p>
                <h2 className="text-xl font-black text-neutral-950 sm:text-2xl">
                  Tienda de Detailing ({products.length})
                </h2>
              </div>

              <div
                className="-mx-3.5 flex items-center gap-1.5 overflow-x-auto px-3.5 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0"
                role="group"
                aria-label="Filtrar tienda"
              >
                {(['todos', 'kit', 'quimico', 'herramienta'] as ShopFilter[]).map((filterKey) => {
                  const active = shopFilter === filterKey;
                  return (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setShopFilter(filterKey)}
                      className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl border px-3.5 py-1.5 text-xs font-bold transition active:scale-[0.98] ${
                        active
                          ? 'border-neutral-950 bg-neutral-950 text-white'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {SHOP_FILTER_LABELS[filterKey]} ({shopCounts[filterKey]})
                    </button>
                  );
                })}
              </div>
            </div>

            {products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
                No hay artículos en {SHOP_FILTER_LABELS[shopFilter].toLowerCase()} con ese filtro.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((prd) => {
                  const sub = inferProductSubcategory(prd);
                  const savings = extractSavingsNote(prd.detail);
                  const productImageUrl = getCatalogImageUrl(prd, Boolean(brokenImageIds[prd.id]));
                  const showProductImage = Boolean(productImageUrl && !fallbackImageIds[prd.id]);
                  const badgeClass =
                    sub === 'kit'
                      ? 'bg-amber-100 text-amber-900'
                      : sub === 'herramienta'
                      ? 'bg-sky-100 text-sky-900'
                      : 'bg-neutral-100 text-neutral-800';

                  return (
                    <article
                      key={prd.id}
                      onClick={() => setSelectedItem(prd)}
                      className="group flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs transition active:scale-[0.99] hover:-translate-y-0.5 hover:border-neutral-950/40 hover:shadow-md"
                    >
                      <div>
                        <div
                          className={`relative flex h-44 w-full items-end overflow-hidden p-4 ${getBrandBackdropClass(
                            prd
                          )}`}
                        >
                          {showProductImage && productImageUrl ? (
                            <img
                              src={productImageUrl}
                              alt={prd.title}
                              onError={() => handleCatalogImgError(prd)}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <span className="relative z-10 rounded-md bg-black/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-200 backdrop-blur-xs">
                              {prd.duration_or_format || SHOP_FILTER_LABELS[sub]}
                            </span>
                          )}
                        </div>
                        <div className="p-4 pb-0 sm:p-5 sm:pb-0">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${badgeClass}`}
                              >
                                {SHOP_FILTER_LABELS[sub]}
                              </span>
                              {savings && (
                                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                                  {savings}
                                </span>
                              )}
                            </div>
                            <span className="shrink-0 text-[11px] font-semibold text-neutral-400 group-hover:text-neutral-900">
                              Ver ficha →
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-base font-black text-neutral-950 sm:mt-3">
                            {prd.title}
                          </h3>
                          <p className="mt-1 text-xl font-extrabold text-neutral-900">
                            {prd.price.toLocaleString('es-ES')} €
                          </p>
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-600">
                            {cleanDetailText(prd.detail)}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 pt-4 sm:p-5 sm:pt-4" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => addToCart(prd)}
                          className="min-h-[44px] w-full rounded-xl border border-neutral-950 bg-white py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-950 transition active:bg-neutral-950 active:text-white hover:bg-neutral-950 hover:text-white"
                        >
                          Añadir al carrito
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeTab === 'reservas' && (
          <section className="space-y-4">
            <h2 className="text-xl font-black text-neutral-950 sm:text-2xl">
              Mis reservas ({user ? bookings.length : 0})
            </h2>

            {!user ? (
              <div className="space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 text-center shadow-2xs sm:p-8">
                <p className="text-base font-black text-neutral-950">
                  Inicia sesión para ver y gestionar tus reservas
                </p>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-neutral-600">
                  Si reservaste como invitado en esta sesión, tu cita queda registrada en el centro,
                  pero para consultar el historial de reservas y tus pedidos necesitas entrar en tu
                  cuenta.
                </p>
                <div className="flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthModalOpen(true);
                    }}
                    className="min-h-[44px] rounded-xl bg-neutral-950 px-5 py-2.5 text-xs font-bold uppercase text-white active:bg-neutral-800 hover:bg-neutral-800"
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthModalOpen(true);
                    }}
                    className="min-h-[44px] rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold uppercase text-neutral-900 active:bg-neutral-100 hover:bg-neutral-50"
                  >
                    Crear cuenta
                  </button>
                </div>
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
                Aún no tienes reservas registradas. Ve a la pestaña Servicios para reservar tu turno.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                        {b.status}
                      </span>
                      <span className="text-sm font-black text-neutral-950">{b.price} €</span>
                    </div>
                    <h3 className="mt-2 text-base font-black">{b.service_title}</h3>
                    <p className="mt-1 text-xs text-neutral-600">
                      Fecha: <strong>{b.booking_date}</strong> a las <strong>{b.booking_time}</strong>
                    </p>
                    {b.customer_name && (
                      <p className="mt-0.5 text-xs text-neutral-600">Cliente: {b.customer_name}</p>
                    )}
                    {b.customer_email && (
                      <p className="mt-0.5 text-xs text-neutral-600">Correo: {b.customer_email}</p>
                    )}
                    <p className="mt-0.5 text-xs text-neutral-600">
                      Tipo/tamaño: {b.vehicle}
                      {b.license_plate ? ` · Matrícula: ${b.license_plate}` : ''}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-600">Teléfono: {b.phone}</p>

                    <div className="mt-4 border-t border-neutral-100 pt-3">
                      <button
                        type="button"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancelBooking(b)}
                        className="min-h-[42px] w-full rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-bold uppercase tracking-wider text-red-700 transition active:bg-red-100 hover:bg-red-100 disabled:opacity-60"
                      >
                        {cancellingId === b.id ? 'Cancelando...' : 'Cancelar reserva'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'pedidos' && user && (
          <section className="space-y-4">
            <h2 className="text-xl font-black text-neutral-950 sm:text-2xl">
              Mis pedidos ({orders.length})
            </h2>
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
                Aún no has realizado pedidos de productos. Ve a la pestaña Tienda para añadir artículos
                al carrito.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-900">
                        {ord.status}
                      </span>
                      <span className="text-sm font-black text-neutral-950">
                        {ord.total.toLocaleString('es-ES')} €
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] text-neutral-500">
                      Pedido #{ord.id.slice(0, 8)} ·{' '}
                      {new Date(ord.created_at).toLocaleDateString('es-ES')}
                    </p>
                    <ul className="mt-3 space-y-1.5 border-t border-neutral-100 pt-3">
                      {ord.items.map((line) => (
                        <li
                          key={`${ord.id}-${line.id}`}
                          className="flex items-center justify-between text-xs text-neutral-700"
                        >
                          <span>
                            {line.quantity}x {line.title}
                          </span>
                          <span className="font-bold text-neutral-950">
                            {(line.price * line.quantity).toLocaleString('es-ES')} €
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-10 border-t border-neutral-200/80 bg-white/80 backdrop-blur-xs sm:mt-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 pb-24 sm:flex-row sm:pb-8">
          <div className="text-center sm:text-left">
            <button
              type="button"
              onClick={handleGoHome}
              className="text-sm font-black tracking-tight text-neutral-950"
            >
              V8<span className="font-semibold text-neutral-500">piston</span>
            </button>
            <p className="mt-0.5 text-xs text-neutral-500">
              © {FOOTER_YEAR} V8piston · Todos los derechos reservados
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-neutral-600">
            <a href="/privacidad" className="transition hover:text-neutral-950">
              Política de Privacidad
            </a>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hola V8piston, tengo una pregunta o quiero contacto directo.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-neutral-300 bg-white px-3.5 py-2 text-neutral-900 transition hover:bg-neutral-50"
            >
              Consultas / WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5 sm:gap-3">
        {aiOpen && (
          <div className="w-[min(23rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-neutral-950 px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                {!logoError && (
                  <img
                    src={LOGO_SRC}
                    alt="Logo V8piston"
                    onError={() => setLogoError(true)}
                    className="h-7 w-7 rounded-full bg-white p-0.5 object-contain"
                  />
                )}
                <div>
                  <p className="text-xs font-black uppercase tracking-wider">
                    Chat atención al cliente
                  </p>
                  <p className="text-[11px] text-neutral-300">
                    Asesoría comercial · Compatibilidad · Envíos
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar chat atención al cliente"
                onClick={() => setAiOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-bold active:bg-white/25 hover:bg-white/20"
              >
                ✕
              </button>
            </div>

            <div className="max-h-64 space-y-2.5 overflow-y-auto bg-neutral-50 p-3.5 sm:max-h-72">
              {aiMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-8 bg-neutral-950 text-white'
                      : 'mr-6 border border-neutral-200 bg-white text-neutral-800'
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {aiLoading && (
                <div className="mr-6 rounded-2xl border border-neutral-200 bg-white px-3.5 py-2 text-xs text-neutral-500">
                  Revisando catálogo y protocolo…
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-neutral-200 bg-white px-3 py-2">
              {['Cerámico vs lavado', 'Compatibilidad', 'Forma de envío'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleSendAiQuestion(chip)}
                  className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[10px] font-bold text-neutral-700 active:bg-neutral-200 hover:bg-neutral-100 disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Hola V8piston, vengo del chat de atención al cliente. Mi consulta: ${lastUserQuestion}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25D366]/15 px-2.5 py-1.5 text-[10px] font-bold text-emerald-900 hover:bg-[#25D366]/25"
              >
                Pasar a WhatsApp
              </a>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAiQuestion();
              }}
              className="flex items-center gap-2 border-t border-neutral-200 bg-white p-2.5"
            >
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Pregunta por tu coche, producto o cita..."
                className="flex-1 rounded-xl border border-neutral-300 px-3 py-2 text-base focus:outline-none sm:text-xs"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="min-h-[38px] shrink-0 rounded-xl bg-neutral-950 px-3.5 py-2 text-xs font-bold text-white active:bg-neutral-800 hover:bg-neutral-800 disabled:opacity-60"
              >
                Enviar
              </button>
            </form>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAiOpen((prev) => !prev)}
            aria-label="Abrir chat atención al cliente"
            title="Chat atención al cliente · Asesoría comercial, productos y envíos"
            className="flex h-12 items-center gap-2 rounded-full border border-neutral-300 bg-white px-3.5 text-xs font-black text-neutral-950 shadow-lg transition active:scale-95 hover:-translate-y-0.5 hover:bg-neutral-50 sm:px-4"
          >
            {!logoError ? (
              <img
                src={LOGO_SRC}
                alt="Logo V8piston"
                onError={() => setLogoError(true)}
                className="h-6 w-6 rounded-full object-contain"
              />
            ) : (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-950 text-[10px] font-black text-white">
                V8
              </span>
            )}
            <span className="hidden sm:inline">Chat atención al cliente</span>
          </button>

          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              'Hola V8piston, quiero consultar por WhatsApp.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir WhatsApp de V8piston"
            title="WhatsApp directo"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition active:scale-95 hover:-translate-y-0.5 hover:bg-[#1ebe5d]"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
              <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.32-1.66a11.85 11.85 0 0 0 5.74 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.46-8.42ZM12.07 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.66-.23-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.45-4.43 9.89-9.86 9.89Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
            </svg>
          </a>
        </div>
      </div>

      {bookingGateService && (
        <div
          onClick={() => setBookingGateService(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-neutral-950">Antes de reservar</h3>
              <button
                type="button"
                onClick={() => setBookingGateService(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-600"
              >
                ✕
              </button>
            </div>
            <p className="text-xs leading-relaxed text-neutral-600">
              Vas a reservar <strong>{bookingGateService.title}</strong> ({bookingGateService.price}{' '}
              €). Elige cómo quieres continuar:
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthModalOpen(true);
                }}
                className="min-h-[44px] w-full rounded-xl bg-neutral-950 py-3 text-xs font-bold uppercase text-white active:bg-neutral-800 hover:bg-neutral-800"
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthModalOpen(true);
                }}
                className="min-h-[44px] w-full rounded-xl border border-neutral-950 bg-white py-3 text-xs font-bold uppercase text-neutral-950 active:bg-neutral-100 hover:bg-neutral-50"
              >
                Registrarse
              </button>
              <button
                type="button"
                onClick={() => {
                  const srv = bookingGateService;
                  setGuestBookingAllowed(true);
                  setBookingGateService(null);
                  setBookingService(srv);
                }}
                className="min-h-[44px] w-full rounded-xl border border-neutral-300 bg-neutral-50 py-3 text-xs font-bold uppercase text-neutral-700 active:bg-neutral-200 hover:bg-neutral-100"
              >
                Continuar como invitado
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedItem && selectedPitch && (
        <div
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-neutral-200 bg-white shadow-2xl sm:rounded-3xl"
          >
            <div className={`relative h-52 w-full sm:h-64 ${getBrandBackdropClass(selectedItem)}`}>
              {getCatalogImageUrl(selectedItem, Boolean(brokenImageIds[selectedItem.id])) &&
              !fallbackImageIds[selectedItem.id] ? (
                <img
                  src={getCatalogImageUrl(selectedItem, Boolean(brokenImageIds[selectedItem.id]))!}
                  alt={selectedItem.title}
                  onError={() => handleCatalogImgError(selectedItem)}
                  className="h-full w-full object-cover opacity-90"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center px-6 text-center">
                  <span className="text-xs font-bold uppercase tracking-[0.25em] text-neutral-300">
                    V8piston · {selectedPitch.badge}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Cerrar ficha"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-xs font-bold text-white backdrop-blur-xs active:bg-black/90 hover:bg-black/80"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 text-white sm:bottom-5 sm:left-6 sm:right-6">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-white/95 px-2.5 py-0.5 text-[10px] font-black uppercase text-neutral-950">
                      {selectedPitch.badge}
                    </span>
                    {selectedSavings && (
                      <span className="rounded-md bg-emerald-400/95 px-2.5 py-0.5 text-[10px] font-black uppercase text-neutral-950">
                        {selectedSavings}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-xl font-black tracking-tight sm:mt-2 sm:text-3xl">
                    {selectedItem.title}
                  </h3>
                </div>
                <div className="rounded-2xl bg-black/70 px-3.5 py-1.5 text-right backdrop-blur-xs sm:px-4 sm:py-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-300">
                    {selectedItem.category === 'servicio' ? 'Tarifa' : 'Precio'}
                  </p>
                  <p className="text-xl font-black sm:text-2xl">
                    {selectedItem.price.toLocaleString('es-ES')} €
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 p-4 pb-8 sm:space-y-5 sm:p-7">
              <div className="space-y-2">
                <p className="text-sm font-bold leading-snug text-neutral-950 sm:text-base">
                  {selectedPitch.headline}
                </p>
                <p className="text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {cleanDetailText(selectedItem.detail)}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
                    Confianza de centro
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
                    {selectedPitch.trustStatement}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-amber-900">
                    Por qué hacerlo ahora
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-800">
                    {selectedPitch.needHook}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
                    Ideal si...
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
                    {selectedPitch.idealFor}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-900">
                    Qué vas a notar
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-800">
                    {selectedPitch.resultNote}
                  </p>
                </div>
              </div>

              {selectedItem.category === 'servicio' && (
                <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4">
                  <p className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
                    Cuándo elegir Lavado Detallado frente a Pulido Cerámico
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-neutral-200 bg-white p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-black text-neutral-950">Lavado Detallado</p>
                        <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-700">
                          ~1h 30min
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                        Elige esta opción si buscas mantenimiento periódico, quitar polvo, insectos o
                        suciedad interior sin corregir defectos profundos del barniz.
                      </p>
                    </div>
                    <div className="rounded-xl border border-neutral-900/15 bg-white p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-black text-neutral-950">Pulido Cerámico</p>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                          1-2 días
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                        Elige esta opción si notas swirls, velos, pérdida de brillo o quieres
                        repelencia duradera frente a sol, lluvia ácida y suciedad.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {selectedIncluded.length > 0 && (
                <div className="rounded-2xl border border-neutral-200 bg-white p-4">
                  <p className="text-[11px] font-black uppercase tracking-wider text-neutral-500">
                    {selectedPitch.sectionLabel}
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {selectedIncluded.map((part, idx) => (
                      <li
                        key={`${idx}-${part}`}
                        className="flex items-start gap-2 rounded-xl border border-neutral-100 bg-neutral-50 px-3 py-2 text-xs font-semibold text-neutral-800"
                      >
                        <span className="mt-0.5 text-neutral-950">✓</span>
                        <span>{part}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-neutral-200/80 bg-white px-4 py-3 text-xs text-neutral-600">
                <span>
                  <strong className="text-neutral-950">{selectedPitch.usageOrProtocolLabel}:</strong>{' '}
                  {selectedPitch.usageOrProtocol}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedPitch.guarantees.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold text-neutral-700"
                  >
                    · {g}
                  </span>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                {selectedItem.category === 'servicio' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const srv = selectedItem;
                      setSelectedItem(null);
                      openBookingFlow(srv);
                    }}
                    className="min-h-[46px] flex-1 rounded-xl bg-neutral-950 py-3 text-xs font-bold uppercase tracking-wider text-white transition active:bg-neutral-800 hover:bg-neutral-800"
                  >
                    Reservar cita · {selectedItem.price.toLocaleString('es-ES')} €
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(selectedItem)}
                    className="min-h-[46px] flex-1 rounded-xl bg-neutral-950 py-3 text-xs font-bold uppercase tracking-wider text-white transition active:bg-neutral-800 hover:bg-neutral-800"
                  >
                    Añadir al carrito · {selectedItem.price.toLocaleString('es-ES')} €
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleItemWhatsApp(selectedItem)}
                  className="min-h-[46px] rounded-xl border border-neutral-300 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-neutral-900 transition active:bg-neutral-100 hover:bg-neutral-50"
                >
                  Consultar por WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {bookingService && (
        <div
          onClick={() => setBookingService(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3.5 backdrop-blur-xs sm:p-4"
        >
          <form
            onSubmit={handleBookingSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-black">{bookingService.title}</h3>
              <button
                type="button"
                onClick={() => setBookingService(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-600"
              >
                ✕
              </button>
            </div>
            <p className="text-sm font-extrabold text-neutral-900">
              {bookingService.price.toLocaleString('es-ES')} €
              {!user && (
                <span className="ml-2 rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase text-neutral-700">
                  Modo invitado
                </span>
              )}
            </p>
            <input
              type="text"
              required
              value={bookingName}
              onChange={(e) => setBookingName(e.target.value)}
              placeholder="Nombre y apellidos"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
            />
            <input
              type="email"
              required
              value={bookingEmail}
              onChange={(e) => setBookingEmail(e.target.value)}
              placeholder="Correo electrónico"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-base sm:text-sm"
              />
              <select
                value={bookingTime}
                onChange={(e) => setBookingTime(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-base sm:text-sm"
              >
                <option value="09:00">09:00</option>
                <option value="10:30">10:30</option>
                <option value="12:00">12:00</option>
                <option value="16:00">16:00</option>
                <option value="18:00">18:00</option>
              </select>
            </div>
            <select
              required
              value={bookingVehicle}
              onChange={(e) => setBookingVehicle(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
            >
              <option value="">Selecciona tamaño de vehículo...</option>
              <option value="Compacto / Utilitario">Compacto / Utilitario</option>
              <option value="Berlina / Familiar">Berlina / Familiar</option>
              <option value="SUV / Todoterreno">SUV / Todoterreno</option>
              <option value="Furgoneta">Furgoneta</option>
            </select>
            <input
              type="text"
              required
              value={bookingPlate}
              onChange={(e) => setBookingPlate(e.target.value.toUpperCase())}
              placeholder="Matrícula (ej: 1234ABC)"
              maxLength={12}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base uppercase sm:text-sm"
            />
            <input
              type="tel"
              value={bookingPhone}
              onChange={(e) => setBookingPhone(e.target.value)}
              placeholder="Tu teléfono / WhatsApp"
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
            />
            <button
              type="submit"
              disabled={bookingSaving}
              className="min-h-[46px] w-full rounded-xl bg-neutral-950 py-3 text-xs font-bold uppercase text-white active:bg-neutral-800"
            >
              {bookingSaving ? 'Guardando reserva...' : 'Confirmar reserva en la web'}
            </button>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hola V8piston, tengo una pregunta o quiero contacto directo para reservar ${bookingService.title}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block pt-1 text-center text-xs font-semibold text-neutral-600 underline hover:text-neutral-950"
            >
              ¿Preguntas o contacto directo por WhatsApp?
            </a>
          </form>
        </div>
      )}

      {cartOpen && (
        <div
          onClick={() => setCartOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-[100dvh] w-full max-w-sm flex-col justify-between bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h3 className="text-lg font-black">Tu carrito ({cartCount})</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-600"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="mt-6 text-sm text-neutral-500">El carrito está vacío.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {cart.map((entry) => (
                    <div
                      key={entry.item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-black">{entry.item.title}</p>
                        <p className="text-xs text-neutral-600">
                          {entry.item.price} € x {entry.quantity}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.item.id, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-300 text-sm font-bold active:bg-neutral-100"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.item.id, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-300 text-sm font-bold active:bg-neutral-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="space-y-2 border-t border-neutral-200 pt-4">
                <div className="flex justify-between text-sm font-black">
                  <span>Total</span>
                  <span>{cartTotal.toLocaleString('es-ES')} €</span>
                </div>
                <button
                  type="button"
                  disabled={orderSaving}
                  onClick={handlePlaceOrder}
                  className="min-h-[46px] w-full rounded-xl bg-neutral-950 py-3 text-xs font-bold uppercase text-white active:bg-neutral-800 disabled:opacity-60"
                >
                  {orderSaving
                    ? 'Guardando pedido...'
                    : user
                    ? 'Confirmar pedido en la web'
                    : 'Entrar para pedir en la web'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCartWhatsApp}
                  className="min-h-[42px] w-full rounded-xl border border-neutral-300 bg-white py-2.5 text-xs font-bold uppercase text-neutral-900 active:bg-neutral-100 hover:bg-neutral-50"
                >
                  Consultar por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {authModalOpen && (
        <div
          onClick={() => setAuthModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3.5 backdrop-blur-xs sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border border-neutral-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black">
                {authMode === 'signup' ? 'Crear cuenta' : 'Acceso'}
              </h2>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-100 p-1">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`min-h-[38px] rounded-lg py-1.5 text-xs font-bold ${
                    authMode === 'login' ? 'bg-white shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('signup')}
                  className={`min-h-[38px] rounded-lg py-1.5 text-xs font-bold ${
                    authMode === 'signup' ? 'bg-white shadow-2xs' : 'text-neutral-600'
                  }`}
                >
                  Registrarse
                </button>
              </div>

              {authMode === 'signup' && (
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
                />
              )}

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-base sm:text-sm"
              />
              <button
                type="submit"
                disabled={emailLoading}
                className="min-h-[44px] w-full rounded-xl bg-neutral-950 py-2.5 text-xs font-bold uppercase text-white active:bg-neutral-800"
              >
                {emailLoading ? 'Procesando...' : authMode === 'signup' ? 'Registrarme' : 'Entrar'}
              </button>
            </form>

            <div className="space-y-2 border-t border-neutral-200 pt-3">
              <button
                type="button"
                disabled={oauthLoading !== null}
                onClick={() => handleQuickOAuth('google')}
                className="min-h-[42px] w-full rounded-xl border border-neutral-300 py-2 text-xs font-bold active:bg-neutral-100"
              >
                {oauthLoading === 'google' ? 'Conectando...' : 'Continuar con Google'}
              </button>
              <button
                type="button"
                disabled={oauthLoading !== null}
                onClick={() => handleQuickOAuth('facebook')}
                className="min-h-[42px] w-full rounded-xl border border-neutral-300 py-2 text-xs font-bold active:bg-neutral-100"
              >
                {oauthLoading === 'facebook' ? 'Conectando...' : 'Continuar con Facebook'}
              </button>
            </div>

            {authNotice && <p className="text-xs font-semibold text-emerald-700">{authNotice}</p>}
            {authError && <p className="text-xs font-semibold text-red-600">{authError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}