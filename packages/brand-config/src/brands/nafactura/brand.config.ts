// ============================================================
// NAFACTURA — Configuración de marca
// Facturación para autónomos y PYMEs conectada a Hacienda Navarra
// ============================================================

export const nafacturaBrandConfig = {
  colors: {
    highlight: '#012641',
    highlightBg: 'rgba(1, 38, 65, 0.1)',
    highlightBorder: '#01375e',
  },
  app: {
    name: 'NaFactura',
    shortName: 'NaFactura',
    description:
      'Facturación inteligente para autónomos y PYMEs navarros con cumplimiento fiscal integrado',
    tagline: 'Factura sin complicaciones. Cumplimiento foral automático.',
    url: 'https://www.nafactura.es',
    domain: 'www.nafactura.es',
    ogImage: '/brand/nafactura/og-imagen.png',
    supportEmail: 'info@nafactura.es',
    legalEntity: 'NaFactura',
    nif: null,
    address: null,
    city: null,
    legalStatusNotice:
      'NaFactura es un proyecto en fase de lanzamiento, en proceso de constitución legal.',
    sameAs: ['https://www.linkedin.com/company/nafactura', 'https://www.instagram.com/na.factura'],
  },
  logos: {
    main: '/brand/nafactura/logo.webp', // 400px WebP for UI; logo.png kept as source
    icon: '/brand/nafactura/logo-icon-192.png', // 192px; logo-icon.png (535px+) kept for PWA
    white: '/brand/nafactura/logo-white.png',
    email: '/brand/nafactura/logo-email.png',
    favicon: '/brand/nafactura/favicon.ico',
    pwa: {
      icon192: '/brand/nafactura/pwa-192x192.png',
      icon512: '/brand/nafactura/pwa-512x512.png',
      maskable: '/brand/nafactura/pwa-maskable-512x512.png',
    },
  },
  auth: {
    testimonial: {
      text: 'Llevo un taller mecánico en Pamplona y nunca había conseguido facturar bien con Hacienda Navarra. Con NaFactura todo funciona solo y mis facturas cumplen el régimen foral sin que yo tenga que entender nada de leyes.',
      author: 'Mikel Iriarte',
      role: 'Mecánico autónomo, Pamplona',
      rating: 5,
    },
    benefits: [
      {
        iconName: 'Shield' as const,
        title: 'Cumplimiento foral automático',
        description: 'Conectado a Hacienda Navarra',
      },
      {
        iconName: 'Clock' as const,
        title: 'Gratis hasta el 30 de junio de 2027',
        description: 'Sin tarjeta de crédito',
      },
      {
        iconName: 'Zap' as const,
        title: 'Facturas en 60 segundos',
        description: 'Sin conocimientos técnicos',
      },
      {
        iconName: 'MapPin' as const,
        title: 'Hecho para Navarra',
        description: 'Régimen foral sin complicaciones',
      },
    ],
    testimonialCardBg: 'rgba(186, 230, 253, 0.12)',
  },
};

export const nafacturaPlazasConfig = {
  total: 1000,
  ocupadas: 237,
  get disponibles() {
    return this.total - this.ocupadas;
  },
  get porcentaje() {
    return Math.round((this.ocupadas / this.total) * 100);
  },
};

export const nafacturaPricing = {
  starter: {
    monthly: 8.9,
    annualMonthly: 7.42,
    annualTotal: 89,
    annualSaving: 17.8,
  },
  pro: {
    monthly: 12.9,
    annualMonthly: 10.75,
    annualTotal: 129,
    annualSaving: 25.8,
  },
  freePeriodSlots: 1000,
};
