// Default data, color palettes, and typography options for Eliotte MUA Bridal Brochure 2027/2028

export const BROCHURE_PALETTES = [
  {
    id: 'eliotte_stone',
    name: 'Eliotte Piedra & Carbón (Marca)',
    subtitle: 'Escala de grises cálidos y carbón editorial fiel a Eliotte MUA',
    canvasBg: '#d6d5d0',
    canvasBgRgb: '214, 213, 208',
    accentBar: '#525558',
    darkBand: 'rgba(38, 40, 42, 0.88)',
    inkPrimary: '#1c1d1e',
    inkSecondary: '#46484b',
    inkPrice: '#2b2d2f',
    ruleColor: '#8d8b84',
    dotColor: '#46484b',
  },
  {
    id: 'classic_olive',
    name: 'Editorial Oliva Clásico (Referencia)',
    subtitle: 'Tonos arena, piedra cálida y oliva profundo del diseño de referencia',
    canvasBg: '#d0d0c8',
    canvasBgRgb: '208, 208, 200',
    accentBar: '#71745d',
    darkBand: 'rgba(59, 61, 40, 0.86)',
    inkPrimary: '#1a1a16',
    inkSecondary: '#4a483c',
    inkPrice: '#5a503f',
    ruleColor: '#9f9681',
    dotColor: '#655948',
  },
  {
    id: 'pearl_noir',
    name: 'Perla & Negro Alta Costura',
    subtitle: 'Contraste blanco perla minimalista con negro editorial puro',
    canvasBg: '#e4e3df',
    canvasBgRgb: '228, 227, 223',
    accentBar: '#2c2c2c',
    darkBand: 'rgba(20, 20, 20, 0.88)',
    inkPrimary: '#111111',
    inkSecondary: '#404040',
    inkPrice: '#181818',
    ruleColor: '#9c9a95',
    dotColor: '#2c2c2c',
  },
];

export const BROCHURE_TITLE_FONTS = [
  { id: 'cormorant', name: 'Cormorant Garamond (Editorial Clásico)', family: "'Cormorant Garamond', serif" },
  { id: 'bodoni', name: 'Bodoni Moda (Vogue Alta Costura)', family: "'Bodoni Moda', serif" },
  { id: 'playfair', name: 'Playfair Display (Gala)', family: "'Playfair Display', serif" },
  { id: 'cinzel', name: 'Cinzel Imperial (Romano)', family: "'Cinzel', serif" },
  { id: 'italiana', name: 'Italiana (Pasarela Milán)', family: "'Italiana', serif" },
  { id: 'prata', name: 'Prata (Cosmética París)', family: "'Prata', serif" },
];

export const DEFAULT_PHOTO_ADJUSTMENTS = {
  page1Bg: { posX: 50, posY: 10, zoom: 1, bw: false, edgeFade: 0 },
  page1Inset: { posX: 50, posY: 12, zoom: 1, bw: false, edgeFade: 0 },
  page2Bg: { posX: 55, posY: 20, zoom: 1, bw: false, edgeFade: 0 },
  page2Inset: { posX: 50, posY: 14, zoom: 1, bw: false, edgeFade: 0 },
  page3Bg: { posX: 50, posY: 20, zoom: 1, bw: false, edgeFade: 0 },
  page3Inset: { posX: 50, posY: 15, zoom: 1, bw: false, edgeFade: 0 },
  page4Bg: { posX: 50, posY: 22, zoom: 1, bw: false, edgeFade: 0 },
};

export const DEFAULT_BRIDAL_BROCHURE = {
  brandName: 'ELIOTTE MUA',
  collectionYear: 'BRIDAL COLLECTION · 2027/2028',
  heroTagline: 'THE ART OF BRIDAL MAKEUP',
  paletteId: 'eliotte_stone',
  titleFontId: 'cormorant',
  showSignatureLogo: true,
  page2EditorialBw: false,
  contactPhone: '(849) 220-9464',
  contactEmail: 'eliottecasimiro129@gmail.com',
  contactInstagram: '@ELIOTTEMUA',

  images: {
    page1Bg: './assets/brochure/page1-bg.jpg?v=2',
    page1Inset: './assets/brochure/page1-inset.jpg?v=2',
    page2Bg: './assets/brochure/page2-bg.jpg?v=2',
    page2Inset: './assets/brochure/page2-inset.jpg?v=2',
    page3Bg: './assets/brochure/page3-bg.jpg?v=2',
    page3Inset: './assets/brochure/page3-inset.jpg?v=2',
    page4Bg: './assets/brochure/page4-bg.jpg?v=2',
  },

  photoAdjustments: { ...DEFAULT_PHOTO_ADJUSTMENTS },

  collections: [
    {
      id: 'col_1',
      kicker: 'COLLECTION I · THE BRIDAL EDIT',
      title: 'THE SIGNATURE BRIDE',
      subtitle: 'Novia + 2 acompañantes · Experiencia íntima',
      items: [
        'Sesión de prueba de maquillaje nupcial y diseño de piel en Santo Domingo.',
        'Maquillaje profesional para tu sesión fotográfica preboda.',
        'Maquillaje de novia de larga duración (técnica Airbrush/HD) el día de la boda.',
        'Maquillaje editorial para la madre de la novia y la madre del novio.',
        'Acompañamiento personalizado y retoques de maquillaje hasta el primer baile.',
        'Refrescamiento de piel, retoque de labios y acabado post-ceremonia.',
        'Reserva exclusiva de la fecha y planificación previa del cronograma de belleza.',
      ],
      prices: [
        { id: 'c1_p1', label: 'SANTO DOMINGO:', value: 'USD $1,950' },
        { id: 'c1_p2', label: 'FUERA DE SANTO DOMINGO:', value: 'USD $2,250' },
      ],
      footnote:
        'Los gastos de traslado y viáticos fuera de la ciudad se cotizan de manera independiente. La sesión preboda no contempla asistencia continua.',
    },
    {
      id: 'col_2',
      kicker: 'COLLECTION II · CLASSIC BRIDAL EXPERIENCE',
      title: 'THE GRAND BRIDAL',
      subtitle: 'Novia + 6 acompañantes · Cortejo completo',
      items: [
        'Prueba previa de maquillaje de novia y preparación de piel en Santo Domingo.',
        'Maquillaje completo de novia el día del evento con acabado fotográfico HD.',
        '6 maquillajes profesionales para damas de honor, madres o invitadas especiales.',
        'Acompañamiento y retoques exclusivos para la novia hasta el primer baile.',
        'Retoque de luminosidad, ojos y labios tras la ceremonia para la recepción.',
        'Exclusividad total de la fecha y coordinación anticipada con tu equipo de boda.',
      ],
      prices: [
        { id: 'c2_p1', label: 'Santo Domingo:', value: 'USD $1,750' },
        { id: 'c2_p2', label: 'Fuera de Santo Domingo:', value: 'USD $2,150' },
      ],
      footnote: '',
    },
    {
      id: 'col_3',
      kicker: 'COLLECTION III · WORLDWIDE EXPERIENCE',
      title: 'THE DESTINATION BRIDE',
      subtitle: 'Bodas Internacionales · Welcome party + Día de boda',
      items: [
        'Consultoría virtual personalizada de maquillaje, cuidado de piel y paleta nupcial.',
        'Welcome party: Maquillaje de novia + las mismas 2 acompañantes.',
        'Día de boda: Maquillaje de novia de alta duración + las mismas 2 acompañantes.',
        'Asistencia continua y retoques de maquillaje para la novia hasta el primer baile.',
        'Un cambio de look de maquillaje para la novia, diseñado previamente.',
        'Organización y sincronización del horario de belleza junto a la Wedding Planner.',
      ],
      prices: [
        { id: 'c3_p1', label: 'Desde:', value: 'USD $3,000' },
      ],
      footnote:
        'No incluye boletos aéreos, alojamiento, alimentación, equipaje profesional ni traslados locales.',
    },
  ],

  individualRatesTitle: 'TARIFAS INDIVIDUALES & SERVICIOS ADICIONALES',
  individualRates: [
    { id: 'ir_1', label: 'Maquillaje de Acompañante - Santo Domingo', price: 'USD $150' },
    { id: 'ir_2', label: 'Maquillaje de Acompañante - Fuera de Santo Domingo', price: 'USD $175' },
    { id: 'ir_3', label: 'Maquillaje Sesión Preboda - Santo Domingo', price: 'USD $550' },
    { id: 'ir_4', label: 'Maquillaje Sesión Preboda - Fuera de Santo Domingo', price: 'USD $650' },
  ],

  travelRatesTitle: 'VIÁTICOS ORIENTATIVOS POR DESTINO',
  travelRates: [
    { id: 'tr_1', destination: 'Casa de Campo / La Romana', price: 'USD $200' },
    { id: 'tr_2', destination: 'Punta Cana / Cap Cana', price: 'USD $250' },
    { id: 'tr_3', destination: 'Samaná / Las Terrenas', price: 'USD $300' },
    { id: 'tr_4', destination: 'Río San Juan / Amanera', price: 'USD $300' },
  ],
  travelRatesNote: 'Otros destinos: Sujeto a cotización personalizada.',

  conditionsTitle: 'CONDICIONES DE CONTRATACIÓN',
  conditions: [
    'Reserva de fecha: Se confirma con el 50% de anticipo; el balance restante se liquida antes del inicio del evento, conforme al contrato.',
    'Exclusividad de una boda por fecha. El valor de los paquetes no se reduce en caso de disminuir el número de participantes.',
    'Retoques de maquillaje para la novia hasta el primer baile; horas adicionales o servicios no contemplados se facturan aparte.',
    'Pruebas de maquillaje y sesiones preboda sujetas a disponibilidad de agenda. En bodas de destino, vuelos, hospedaje y alimentación corren por cuenta del cliente.',
  ],
};
