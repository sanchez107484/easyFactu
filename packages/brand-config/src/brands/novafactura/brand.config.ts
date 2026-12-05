// ============================================================
// NOVAFACTURA — Configuración de marca
// Facturación para autónomos y PYMEs (España)
// ============================================================

export const novafacturaBrandConfig = {
  colors: {
    highlight: '#4F46E5',
    highlightBg: 'rgba(79, 70, 229, 0.1)',
    highlightBorder: '#6366F1',
  },
  app: {
    name: 'NovaFactura',
    shortName: 'NovaFactura',
    description: 'Facturación inteligente para autónomos y PYMEs, con hash y QR VeriFactu en cada factura',
    tagline: 'Factura sin complicaciones. Hash y QR VeriFactu.',
    url: 'https://www.novafactura.es',
    domain: 'www.novafactura.es',
    ogImage: '/brand/novafactura/og-image.png',
    supportEmail: 'info@novafactura.es',
    legalEntity: 'NovaFactura',
    nif: null,
    address: null,
    city: null,
    legalStatusNotice:
      'NovaFactura es un proyecto en fase de lanzamiento, en proceso de constitución legal.',
    sameAs: [
      'https://www.linkedin.com/company/novafactura',
      'https://www.instagram.com/nova.factura',
      'https://www.nafactura.es',
    ],
  },
  logos: {
    main: '/brand/novafactura/logo.webp', // 400px WebP for UI; logo.png kept as source
    icon: '/brand/novafactura/logo-icon-192.png', // 192px; logo-icon.png (535px+) kept for PWA
    white: '/brand/novafactura/logo-white.png',
    email: '/brand/novafactura/logo-email.png',
    favicon: '/brand/novafactura/favicon.ico',
    pwa: {
      icon192: '/brand/novafactura/logo-icon.png', // Fallback to logo-icon until PWA icons are created
      icon512: '/brand/novafactura/logo-icon.png', // Fallback to logo-icon until PWA icons are created
      maskable: '/brand/novafactura/logo-icon.png', // Fallback to logo-icon until PWA icons are created
    },
  },
  auth: {
    testimonial: {
      text: 'Llevaba meses preocupada por VeriFactu. Con NovaFactura me despreocupé en 10 minutos. Lo mejor es que es completamente gratis.',
      author: 'Laura García',
      role: 'Diseñadora freelance',
      rating: 5,
    },
    benefits: [
      {
        iconName: 'Shield' as const,
        title: 'Hash y QR VeriFactu',
        description: 'En cada factura, desde el primer día',
      },
      {
        iconName: 'Clock' as const,
        title: 'Gratis hasta el 30 de junio de 2027',
        description: 'Sin tarjeta de crédito requerida',
      },
      {
        iconName: 'Zap' as const,
        title: 'Facturas en 60 segundos',
        description: 'Sin conocimientos técnicos',
      },
      {
        iconName: 'Users' as const,
        title: 'Pensado para asesorías',
        description: 'Tu gestor ve tus facturas al día',
      },
    ],
    testimonialCardBg: 'rgba(255, 255, 255, 0.10)',
  },
};

export const novafacturaPlazasConfig = {
  total: 5000,
  ocupadas: 2562,
  get disponibles() {
    return this.total - this.ocupadas;
  },
  get porcentaje() {
    return Math.round((this.ocupadas / this.total) * 100);
  },
};

export const novafacturaPricing = {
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
  freePeriodSlots: 5000,
};
