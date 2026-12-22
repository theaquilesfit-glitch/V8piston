import { NextResponse } from 'next/server';

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface CatalogSummary {
  category: 'servicio' | 'producto';
  title: string;
  price: number;
  duration_or_format?: string;
  detail: string;
}

function selectRelevantCatalog(
  queryText: string,
  catalog: CatalogSummary[]
): CatalogSummary[] {
  const q = queryText.toLowerCase();

  const zoneRules: Array<{ keywords: string[]; match: (i: CatalogSummary) => boolean }> = [
    {
      keywords: ['llanta', 'llantas', 'ferodo', 'freno', 'pinza', 'férrico', 'ferrico'],
      match: (i) =>
        /llanta|férrico|ferrico|freno|pinza|descontamin/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: ['asiento', 'tapic', 'tela', 'moqueta', 'mancha', 'cuero', 'interior'],
      match: (i) =>
        /tapic|interior|textil|cuero|moqueta|apc|kit interior/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: [
        'plástico',
        'plastico',
        'salpicadero',
        'goma',
        'moldura',
        'neumático',
        'neumatico',
      ],
      match: (i) =>
        /plástico|plastico|goma|moldura|acondicionador|mate/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: ['cristal', 'cristales', 'luna', 'lunas', 'vaho', 'parabrisas'],
      match: (i) => /cristal|luna|vaho|parabrisas/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: ['escurre', 'escurrir', 'secado', 'agua', 'silicona', 'labio'],
      match: (i) => /escurre|silicona|secado|toalla/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: ['ambientador', 'olor', 'perfume', 'árabe', 'arabe', 'oud', 'spray', 'guantera'],
      match: (i) =>
        /ambientador|perfume|árabe|arabe|oud|spray|pocket|olor/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: [
        'pulir',
        'pulido',
        'swirl',
        'arañazo',
        'aranazo',
        'cerám',
        'ceramico',
        'brillo',
        'barniz',
        'laca',
      ],
      match: (i) => /pulido|cerám|ceramico|sellante|sio2|pulidora/i.test(`${i.title} ${i.detail}`),
    },
    {
      keywords: ['lavar', 'lavado', 'champú', 'champu', 'espuma', 'exterior', 'sucio'],
      match: (i) => /lavado|champú|champu|exterior|kit/i.test(`${i.title} ${i.detail}`),
    },
  ];

  const matchedRule = zoneRules.find((rule) => rule.keywords.some((k) => q.includes(k)));
  if (!matchedRule) return catalog.slice(0, 12);

  const filtered = catalog.filter(matchedRule.match);
  return (filtered.length > 0 ? filtered : catalog).slice(0, 6);
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({ error: 'GEMINI_API_KEY no configurada' }, { status: 503 });
  }

  let body: { messages?: IncomingMessage[]; catalog?: CatalogSummary[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido' }, { status: 400 });
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : [];
  const cleanedMessages = rawMessages
    .map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      text: (m.text ?? '').trim(),
    }))
    .filter((m) => m.text.length > 0)
    .slice(-10);

  const firstUserIdx = cleanedMessages.findIndex((m) => m.role === 'user');
  const messages = firstUserIdx >= 0 ? cleanedMessages.slice(firstUserIdx) : [];

  if (messages.length === 0) {
    return NextResponse.json({ error: 'Mensaje vacío' }, { status: 400 });
  }

  const lastUserText = [...messages].reverse().find((m) => m.role === 'user')?.text ?? '';
  const relevantCatalog = selectRelevantCatalog(lastUserText, body.catalog ?? []);

  const catalogText = relevantCatalog
    .map(
      (i) =>
        `- [${i.category.toUpperCase()}] ${i.title} | ${i.price} €${
          i.duration_or_format ? ` | ${i.duration_or_format}` : ''
        } | ${i.detail.slice(0, 220)}`
    )
    .join('\n');

  const systemInstruction = `Eres el asesor comercial sénior de V8piston (Centro de Detailing y Tienda Oficial).
Tu objetivo es dar una atención comercial de 10: cercana, directa, técnicamente rigurosa, tranquilizadora y sin humo.

REGLAS ESTRICTAS:
1. Usa SOLO precios, formatos y servicios del catálogo proporcionado. Si un dato exacto no está (p. ej. coste exacto de envío por CP, garantía legal de un lote o disponibilidad en cabina en una fecha concreta), dilo con transparencia y ofrece confirmar por WhatsApp (+34 623 190 912).
2. Para preguntas complejas (p. ej. "pulido cerámico vs lavado", "coche con pintura quemada o cuero agrietado", "compatibilidad de productos"):
   - Diagnostica primero (qué depende del estado real).
   - Recomienda la opción más rentable y segura para el cliente (no empujes siempre lo más caro si no toca).
   - Explica precauciones clave (sombra, superficie fría, pH, microfibras).
   - Cierra con un siguiente paso claro (reservar cita, añadir al carrito o pasar a WhatsApp).
3. Responde en español, responde directamente a la última pregunta del usuario, breve y escaneable (máximo 2-3 párrafos cortos o viñetas). Nunca uses Markdown pesado innecesario.
4. Si el cliente pide limpiar o restaurar una parte concreta del coche, NO listes todo el catálogo: elige 1 opción principal (la más adecuada) y, solo si hay duda real, 1 alternativa breve. Explica por qué sirve para esa pieza y qué precaución tomar.

CATÁLOGO RELEVANTE:
${catalogText || 'Sin catálogo adicional.'}`;

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }));

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 900,
          },
        }),
      }
    );

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return NextResponse.json(
        {
          error: 'Error del proveedor IA',
          providerStatus: res.status,
          providerDetail: data?.error?.message ?? 'Sin detalle',
        },
        { status: 502 }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text ?? '')
        .join('')
        .trim() || '';

    if (!reply) {
      return NextResponse.json(
        { error: 'Respuesta vacía', finishReason: data?.candidates?.[0]?.finishReason },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: 'Fallo de red en chat IA' }, { status: 500 });
  }
}