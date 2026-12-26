import type { GlassId, MetalId, PatternId, PriceLine, Sides, SizeId } from '@fanous/core';

export const LANGUAGES = ['ar', 'en', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<Language, string> = { ar: 'العربية', en: 'English', de: 'Deutsch' };

export const directionOf = (language: Language): 'rtl' | 'ltr' => (language === 'ar' ? 'rtl' : 'ltr');

export interface Texts {
  readonly brand: string;
  readonly intro: string;
  readonly groups: { sides: string; pattern: string; metal: string; glass: string; size: string };
  readonly sides: Record<Sides, string>;
  readonly patterns: Record<PatternId, string>;
  readonly metals: Record<MetalId, string>;
  readonly glass: Record<GlassId, string>;
  readonly sizes: Record<SizeId, string>;
  readonly drawing: string;
  readonly download: string;
  readonly openings: string;
  readonly cutLength: string;
  readonly metres: string;
  readonly millimetres: string;
  readonly lines: Record<PriceLine, string>;
  readonly total: string;
  readonly order: string;
  readonly lightOn: string;
  readonly lightOff: string;
  readonly views: { lantern: string; wall: string; detail: string };
  readonly viewsLabel: string;
  readonly language: string;
  readonly stage: string;
  readonly noWebgl: string;
  readonly form: {
    title: string;
    name: string;
    city: string;
    quantity: string;
    send: string;
    sending: string;
    close: string;
    demo: string;
    doneTitle: string;
    doneDemo: string;
    doneLive: string;
    failed: string;
    tooMany: string;
  };
}

export const TEXTS: Record<Language, Texts> = {
  ar: {
    brand: 'فانوس',
    intro: 'صمّم فانوسك، وشاهد ضوءه على الجدار.',
    groups: { sides: 'الشكل', pattern: 'النقش', metal: 'المعدن', glass: 'الزجاج', size: 'الارتفاع' },
    sides: { 6: 'سداسي', 8: 'ثماني' },
    patterns: { khatam: 'خاتم', shams: 'شمس', thurayya: 'ثريا' },
    metals: { brass: 'نحاس أصفر', copper: 'نحاس أحمر', steel: 'فولاذ أسود' },
    glass: { amber: 'عنبري', emerald: 'زمردي', cobalt: 'أزرق', clear: 'شفاف' },
    sizes: { small: '35 سم', medium: '50 سم', large: '70 سم' },
    drawing: 'رسم القص للوح واحد',
    download: 'تنزيل ملف القص SVG',
    openings: 'عدد الفتحات',
    cutLength: 'طول القص',
    metres: 'م',
    millimetres: 'مم',
    lines: { metal: 'المعدن', cutting: 'القص', glass: 'الزجاج', assembly: 'التجميع' },
    total: 'المجموع',
    order: 'اطلب هذا الفانوس',
    lightOn: 'أشعل الضوء',
    lightOff: 'أطفئ الضوء',
    views: { lantern: 'الفانوس', wall: 'الجدار', detail: 'النقش' },
    viewsLabel: 'زاوية النظر',
    language: 'اللغة',
    stage: 'فانوس ثلاثي الأبعاد. اسحب لتديره.',
    noWebgl: 'متصفحك لا يعرض الرسوم ثلاثية الأبعاد. ما زال بإمكانك اختيار الفانوس ورؤية رسم القص.',
    form: {
      title: 'طلب الفانوس',
      name: 'الاسم',
      city: 'المدينة',
      quantity: 'العدد',
      send: 'أرسل الطلب',
      sending: 'جارٍ الإرسال',
      close: 'إغلاق',
      demo: 'هذه نسخة عرض. لا يُرسل الطلب ولا تُحفظ بياناتك.',
      doneTitle: 'رقم طلبك',
      doneDemo: 'هكذا يظهر التأكيد للزبون. لم يُرسل شيء.',
      doneLive: 'وصل طلبك وسنبدأ بالقص.',
      failed: 'لم يصل الطلب. تحقق من الاتصال ثم أرسله مرة أخرى.',
      tooMany: 'أرسلت عدة طلبات بسرعة. انتظر دقيقة ثم حاول مرة أخرى.',
    },
  },
  en: {
    brand: 'Fanous',
    intro: 'Design your lantern and see its light on the wall.',
    groups: { sides: 'Shape', pattern: 'Pattern', metal: 'Metal', glass: 'Glass', size: 'Height' },
    sides: { 6: 'Six sides', 8: 'Eight sides' },
    patterns: { khatam: 'Khatam', shams: 'Shams', thurayya: 'Thurayya' },
    metals: { brass: 'Brass', copper: 'Copper', steel: 'Black steel' },
    glass: { amber: 'Amber', emerald: 'Emerald', cobalt: 'Cobalt', clear: 'Clear' },
    sizes: { small: '35 cm', medium: '50 cm', large: '70 cm' },
    drawing: 'Cutting drawing for one side',
    download: 'Download cutting file (SVG)',
    openings: 'Openings',
    cutLength: 'Cut length',
    metres: 'm',
    millimetres: 'mm',
    lines: { metal: 'Metal', cutting: 'Cutting', glass: 'Glass', assembly: 'Assembly' },
    total: 'Total',
    order: 'Order this lantern',
    lightOn: 'Light on',
    lightOff: 'Light off',
    views: { lantern: 'Lantern', wall: 'Wall', detail: 'Pattern' },
    viewsLabel: 'View',
    language: 'Language',
    stage: '3D lantern. Drag to turn it.',
    noWebgl: 'Your browser cannot show 3D graphics. You can still choose a lantern and see its cutting drawing.',
    form: {
      title: 'Order your lantern',
      name: 'Name',
      city: 'City',
      quantity: 'Quantity',
      send: 'Send order',
      sending: 'Sending',
      close: 'Close',
      demo: 'This is a demo. No order is sent and nothing you type is stored.',
      doneTitle: 'Your order number',
      doneDemo: 'This is what a customer sees. Nothing was sent.',
      doneLive: 'Your order has arrived and we will start cutting.',
      failed: 'The order did not arrive. Check your connection and send it again.',
      tooMany: 'You sent several orders quickly. Wait a minute and try again.',
    },
  },
  de: {
    brand: 'Fanous',
    intro: 'Gestalte deine Laterne und sieh ihr Licht an der Wand.',
    groups: { sides: 'Form', pattern: 'Muster', metal: 'Metall', glass: 'Glas', size: 'Höhe' },
    sides: { 6: 'Sechs Seiten', 8: 'Acht Seiten' },
    patterns: { khatam: 'Khatam', shams: 'Schams', thurayya: 'Thurayya' },
    metals: { brass: 'Messing', copper: 'Kupfer', steel: 'Schwarzstahl' },
    glass: { amber: 'Bernstein', emerald: 'Smaragd', cobalt: 'Kobalt', clear: 'Klar' },
    sizes: { small: '35 cm', medium: '50 cm', large: '70 cm' },
    drawing: 'Schnittzeichnung für eine Seite',
    download: 'Schnittdatei laden (SVG)',
    openings: 'Öffnungen',
    cutLength: 'Schnittlänge',
    metres: 'm',
    millimetres: 'mm',
    lines: { metal: 'Metall', cutting: 'Zuschnitt', glass: 'Glas', assembly: 'Montage' },
    total: 'Summe',
    order: 'Diese Laterne bestellen',
    lightOn: 'Licht an',
    lightOff: 'Licht aus',
    views: { lantern: 'Laterne', wall: 'Wand', detail: 'Muster' },
    viewsLabel: 'Ansicht',
    language: 'Sprache',
    stage: '3D-Laterne. Ziehen, um sie zu drehen.',
    noWebgl: 'Dein Browser zeigt keine 3D-Grafik. Du kannst trotzdem eine Laterne wählen und die Schnittzeichnung sehen.',
    form: {
      title: 'Laterne bestellen',
      name: 'Name',
      city: 'Stadt',
      quantity: 'Anzahl',
      send: 'Bestellung senden',
      sending: 'Wird gesendet',
      close: 'Schließen',
      demo: 'Das ist eine Demo. Es wird nichts gesendet und nichts gespeichert.',
      doneTitle: 'Deine Bestellnummer',
      doneDemo: 'So sieht die Bestätigung aus. Es wurde nichts gesendet.',
      doneLive: 'Deine Bestellung ist da, wir beginnen mit dem Zuschnitt.',
      failed: 'Die Bestellung kam nicht an. Prüfe die Verbindung und sende sie noch einmal.',
      tooMany: 'Das waren viele Bestellungen in kurzer Zeit. Warte eine Minute und versuche es erneut.',
    },
  },
};

/** Latin digits in every language, so prices read the same everywhere. */
const LOCALE: Record<Language, string> = { ar: 'ar-u-nu-latn', en: 'en-GB', de: 'de-DE' };

export const formatPrice = (cents: number, language: Language): string =>
  new Intl.NumberFormat(LOCALE[language], { style: 'currency', currency: 'EUR' }).format(cents / 100);

export const formatNumber = (value: number, language: Language): string =>
  new Intl.NumberFormat(LOCALE[language], { maximumFractionDigits: 1 }).format(value);
