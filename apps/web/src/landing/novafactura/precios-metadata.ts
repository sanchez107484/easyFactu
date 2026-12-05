import type { Metadata } from 'next';
import { brandConfig, PRICING, formatPrice } from '@easyfactura/brand-config';

export const novafacturaPreciosMetadata: Metadata = {
  title: `Precio del programa de facturación: 0 € hasta junio 2027 | ${brandConfig.app.name}`,
  description: `¿Cuánto cuesta ${brandConfig.app.name}? Gratis hasta el 30 de junio de 2027, sin tarjeta, y después desde ${formatPrice(PRICING.starter.annualMonthly)}€/mes. Facturas ilimitadas en un minuto, IVA e IRPF calculados y VeriFactu incluido.`,
  alternates: { canonical: `${brandConfig.app.url}/precios` },
  openGraph: {
    title: `Precio del programa de facturación: 0 € hasta junio 2027 | ${brandConfig.app.name}`,
    description: `Gratis hasta el 30 de junio de 2027. Plan Básico desde ${formatPrice(PRICING.starter.annualMonthly)}€/mes y Plan PRO desde ${formatPrice(PRICING.pro.annualMonthly)}€/mes, los dos con facturas ilimitadas y VeriFactu incluido. Sin tarjeta y sin permanencia.`,

    url: `${brandConfig.app.url}/precios`,
    type: 'website',
    siteName: brandConfig.app.name,
    locale: 'es_ES',
    images: [{ url: `${brandConfig.app.url}${brandConfig.app.ogImage}`, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Precios | ${brandConfig.app.name}`,
    description: `Programa de facturación gratis hasta el 30 de junio de 2027, sin tarjeta. Después, desde ${formatPrice(PRICING.starter.annualMonthly)}€/mes.`,
    images: [`${brandConfig.app.url}${brandConfig.app.ogImage}`],
  },
  robots: { index: true, follow: true },
};
