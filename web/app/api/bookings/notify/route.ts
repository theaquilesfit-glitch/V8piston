import { NextResponse } from 'next/server';

interface NotifyPayload {
  service_title: string;
  price: number;
  booking_date: string;
  booking_time: string;
  customer_name?: string;
  customer_email?: string;
  vehicle: string;
  license_plate?: string;
  phone: string;
}

const DEFAULT_OWNER_EMAIL = 'vinilcar@outlook.es';
const DEFAULT_OWNER_PHONE = '34623190912';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as NotifyPayload;
    const ownerEmail = process.env.OWNER_NOTIFY_EMAIL || DEFAULT_OWNER_EMAIL;
    const ownerPhone = process.env.OWNER_NOTIFY_PHONE || DEFAULT_OWNER_PHONE;

    const summary = [
      `Nueva reserva V8piston: ${body.service_title} (${body.price} €)`,
      `Fecha/Hora: ${body.booking_date} ${body.booking_time}`,
      `Cliente: ${body.customer_name || 'No indicado'} (${body.customer_email || '-'})`,
      `Vehículo: ${body.vehicle} | Matrícula: ${body.license_plate || '-'}`,
      `Teléfono cliente: ${body.phone}`,
    ].join('\n');

    let emailSent = false;
    let mobileSent = false;

    if (process.env.RESEND_API_KEY && process.env.NOTIFY_FROM_EMAIL) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.NOTIFY_FROM_EMAIL,
          to: [ownerEmail],
          subject: `Nueva reserva: ${body.service_title} (${body.booking_date} ${body.booking_time})`,
          text: summary,
        }),
      });
      emailSent = emailRes.ok;
    }

    if (process.env.MOBILE_NOTIFY_WEBHOOK_URL) {
      const mobileRes = await fetch(process.env.MOBILE_NOTIFY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...body,
          owner_phone: ownerPhone,
          owner_email: ownerEmail,
          summary,
        }),
      });
      mobileSent = mobileRes.ok;
    }

    if (!emailSent && !mobileSent) {
      return NextResponse.json(
        { ok: false, error: 'Faltan variables de entorno de notificación en servidor.' },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, emailSent, mobileSent });
  } catch {
    return NextResponse.json({ ok: false, error: 'Error procesando notificación.' }, { status: 400 });
  }
}
