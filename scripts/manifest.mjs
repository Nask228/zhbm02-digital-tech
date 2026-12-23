// «ЖБМ 02» сайтының құрылымы.
// Жол префикстері: «ЖБМ 02» — L (лекция), P (презентация), V (ии видео);
// «Графика» — GL (лекция), GP (презентация), GV (видео).
// Материал папкасына емес, мазмұнына қарай орналастырылады. Бірдей файлдардың біреуі ғана алынады.
// PDF-дәріс: pdf — мәтінге айналдыру баптаулары (scripts/pdf-lecture.mjs).
// textIn — мәтіні бетте сол атаумен тұрған PDF: көрсетілмейді, тек жүктеледі.

export const COURSE = {
  code: 'ЖБМ 02',
  name: 'Цифрлық технологиялар',
  title: 'ЖБМ 02. Цифрлық технологиялар',
  subtitle:
    'Ақпараттық-коммуникациялық технологиялар, офистік бағдарламалар, электрондық үкімет, цифрландыру, жасанды интеллект және IT стартап бойынша дәрістер, бейнесабақтар мен презентациялар.',
};

export const SECTIONS = [
  { id: 'akt', title: 'АКТ негіздері', icon: '💻', desc: 'Компьютердің аппараттық және бағдарламалық жабдықтамасы, ақпаратты құқықтық қорғау.' },
  { id: 'office', title: 'Офистік бағдарламалар', icon: '📄', desc: 'MS Word, Excel, Access және PowerPoint бағдарламаларымен жұмыс.' },
  { id: 'egov', title: 'Электрондық үкімет және бұлт', icon: '🏛️', desc: 'eGov порталы, ЭЦҚ, сертификаттар және Google Drive бұлттық сервисі.' },
  { id: 'digital', title: 'Цифрландыру', icon: '🌐', desc: 'Қазақстандағы және әлемдегі цифрландыру үрдістері, Smart City, әлеуметтік желілер.' },
  { id: 'ai', title: 'Жасанды интеллект', icon: '🤖', desc: 'Жасанды интеллектпен жұмыс, нейрондық желілер және олардың жіктелуі.' },
  { id: 'startup', title: 'IT Startup', icon: '🚀', desc: 'IT стартапты іске қосу, өнімді жылжыту және маркетингтік жарнама.' },
];

export const TOPICS = [
  // ── АКТ негіздері
  {
    slug: 'akt-hardware-software', section: 'akt',
    title: 'АК-технологиялардың аппараттық және бағдарламалық жабдықтамасы',
    items: [
      { type: 'lecture', src: 'L/«АК-технологиялардың аппараттық және бағдарламалық жабдықтамасы қолданады».docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/AK_tehnologiyalardyng_apparattykh_zhaene_baghdarlamalykh_zhabdykhtamasy.pptx', title: 'Презентация' },
      { type: 'video', src: 'V/АК-технологиялардың аппараттық және бағдарламалық жабдықтамасы қолданады.mp4', title: 'Бейнесабақ: компьютердің құрылысы' },
    ],
  },
  {
    slug: 'legal-protection', section: 'akt',
    title: 'Ақпаратты құқықтық қорғау',
    items: [
      { type: 'lecture', src: 'L/АҚПАРАТТЫ ҚҰҚЫҚТЫҚ ҚОРҒАУДЫ ПАЙДАЛАНАДЫ.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/Ақпаратты құқықтық қорғау.pptx', title: 'Презентация' },
      { type: 'video', src: 'V/Ақпаратты құқықтық қорғауды пайдаланады.mp4', title: 'Бейнесабақ: ақпараттық қауіпсіздік' },
    ],
  },

  // ── Офистік бағдарламалар
  {
    slug: 'word-documents', section: 'office',
    title: 'MS Word: мәтіндік құжаттарды дайындау технологиясы',
    items: [
      { type: 'lecture', src: 'L/«MS Word мәтіндік құжаттарды дайындау технологиясы, құжат мәтінін теру, құжатты экранда көрсетуді біледі.».docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/MS-Word-maetindik-khuzhattardy-dajyndau-tehnologiyasy.pptx', title: 'Презентация' },
      { type: 'video', src: 'V/MS Word мәтіндік құжаттарды дайындау технологиясы, құжат мәтінін теру, құжатты экранда көрсетуді біледі.mp4', title: 'Бейнесабақ: Word құжатын жасау' },
    ],
  },
  {
    slug: 'word-tables', section: 'office',
    title: 'Microsoft Word-та кестелерді сызу және форматтау',
    items: [
      { type: 'lecture', src: 'L/Microsoft Word бағдарламасында кестелерді сызу және форматтау. Кесте сызу тәсілдері. Кестелерді форматтау тәсілдерін пайдалану..docx', title: 'Дәріс' },
      { type: 'video', src: 'V/Microsoft Word бағдарламасында кестелерді сызу және форматтау. Кесте сызу тәсілдері. Кестелерді форматтау тәсілдерін пайдалану..mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/Word-та кестелермен жұмыс 3.pptx', title: 'Презентация' },
    ],
  },
  {
    slug: 'excel-formulas', section: 'office',
    title: 'Excel: экономикалық ақпаратты өңдеу, формулалар және адресация',
    items: [
      { type: 'lecture', src: 'L/ЛЕКЦИЯ 10 такырып.docx', title: 'Дәріс №10' },
      { type: 'lecture', src: 'L/Excel. Экономикалық ақпаратты өңдеу. Формулалар енгізу. Ұяшықтардың абсолютті және салыстырмалы адресациясын пайдалану.docx', title: 'Дәріс (қысқа нұсқа)' },
      { type: 'video', src: 'V/Excel. Экономикалық ақпаратты өңдеу. Формулалар енгізу. Ұяшықтардың абсолютті және салыстырмалы адресациясын пайдалану.mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/Excel_presentation.pptx', title: 'Презентация' },
    ],
  },
  {
    slug: 'excel-ai', section: 'office',
    title: 'Excel және жасанды интеллект (реферат)',
    items: [
      { type: 'lecture', src: 'L/Реферат_Excel_және_ЖИ_жақсартылған.docx', title: 'Реферат' },
      { type: 'pdf', src: 'P/Реферат_Excel_және_ЖИ_жақсартылған.pdf', title: 'Реферат (PDF нұсқасы)', textIn: 'Реферат' },
      { type: 'pdf', src: 'P/Презентация_Excel_және_ЖИ.pdf', title: 'Презентация (PDF)' },
      { type: 'video', src: 'V/WhatsApp Video 2026-12-09 at 15.51.47.mp4', title: 'Бейнесабақ: Excel + жасанды интеллект', name: 'Excel және жасанды интеллект.mp4' },
      { type: 'video', src: 'V/WhatsApp Video 2026-12-09 at 15.51.27.mp4', title: 'Бейнесабақ (телефон форматы)', name: 'Excel және жасанды интеллект (вертикаль).mp4' },
    ],
  },
  {
    slug: 'access-automation', section: 'office',
    title: 'MS Access: деректер базасында ақпаратты өңдеуді автоматтандыру',
    items: [
      { type: 'lecture', src: 'L/MS Access. Деректер базасын басқару жүйесінде ақпаратты өңдеуді автоматтандыру.docx', title: 'Дәріс' },
      { type: 'pdf', src: 'P/MS Access ақпаратты өңдеуді автоматтандыру.pdf', title: 'Презентация (PDF)' },
      { type: 'video', src: 'V/7.MS Access. Деректер базасын басқару жүйесінде ақпаратты өңдеуді автоматтандыру қолданады.mp4', title: 'Бейнесабақ 1: деректер қорын құру' },
      { type: 'video', src: 'V/MS Access ДББЖ жұмысының негізі мәліметтер кестелерін біледі.mp4', title: 'Бейнесабақ 2: мәліметтер кестелері' },
    ],
  },
  {
    slug: 'access-forms', section: 'office',
    title: 'MS Access: формалар (Forms)',
    items: [
      { type: 'lecture', src: 'L/MS Access Формалар (Forms).pdf', title: 'Дәріс', pdf: { table: 9.5, rowGap: 17, bareNumbers: true } },
      { type: 'video', src: 'V/MS Access Формалар (Forms).mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/Access_forms_presentation.pptx', title: 'Презентация' },
    ],
  },
  {
    slug: 'powerpoint', section: 'office',
    title: 'MS PowerPoint-та компьютерлік презентация дайындау',
    items: [
      { type: 'lecture', src: 'L/MS PowerPoint-та компьютерлік презентация дайындау және презентация ұйымдастыруд.pdf', title: 'Дәріс', pdf: { table: 11.3, rowGap: 20, plainList: { x: 68, gap: 19.5, tag: 'ul' } } },
      { type: 'video', src: 'V/MS PowerPoint-та компьютерлік.mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/PowerPoint_presentation (1).pptx', title: 'Презентация' },
    ],
  },

  // ── Электрондық үкімет және бұлт
  {
    slug: 'egov-references', section: 'egov',
    title: 'eGov электрондық үкіметіндегі анықтама түрлері және онлайн сұрау',
    items: [
      { type: 'lecture', src: 'L/eGov электронды үкіметіндегі анықтама түрлері және онлайн сұрау.docx', title: 'Дәріс' },
      { type: 'video', src: 'V/eGov электронды үкіметіндегі анықтама түрлері және онлайн сұрау.mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/19 Алишер eGov анықтама түрлері және онлайн сұрау.pptx', title: 'Презентация', name: 'eGov анықтама түрлері және онлайн сұрау.pptx' },
    ],
  },
  {
    slug: 'egov-eds-remote', section: 'egov',
    title: 'eGov электрондық үкіметі. ЭЦҚ-ны қашықтан алу',
    items: [
      { type: 'lecture', src: 'L/Egov электрондық үкіметі. ЭЦҚ-ны қашықтан алу.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/ЭЦҚ-ны қашықтан алу.pptx', title: 'Презентация' },
      { type: 'video', src: 'GV/ЭЦҚ-ны қашықтан алу.mp4', title: 'Бейнесабақ' },
    ],
  },
  {
    slug: 'eds-certificate', section: 'egov',
    title: 'Электрондық цифрлық қолтаңба және сертификатты қолдану',
    items: [
      { type: 'lecture', src: 'L/Электрондық цифрлық қолтаңба және сертификатты қолдану.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/ЭЦҚ және сертификат eGov-та қолдану.pptx', title: 'Презентация' },
      { type: 'video', src: 'GV/Электрондық сандық қолтаңба және сертификаттың қолданылуы.mp4', title: 'Бейнесабақ' },
    ],
  },
  {
    slug: 'google-drive', section: 'egov',
    title: 'Google Drive бұлттық сервисін қолдану',
    items: [
      { type: 'lecture', src: 'L/Google Drive бұлттық сервисін қолдану.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/23 Алишер Google Drive бұлттық сервисін қолдану.pptx', title: 'Презентация', name: 'Google Drive бұлттық сервисін қолдану.pptx' },
      { type: 'video', src: 'GV/Google Диск бұлттық сервисін қолдану біледі.mp4', title: 'Бейнесабақ 1 (қысқа)' },
      { type: 'video', src: 'GV/Google Диск бұлттық сервисін қолдану біледі (2).mp4', title: 'Бейнесабақ 2: экрандағы жұмыс' },
    ],
  },

  // ── Цифрландыру
  {
    slug: 'kz-digital-modern', section: 'digital',
    title: 'Қазақстандағы цифрландыру процесінің заманауи үрдістері',
    items: [
      { type: 'lecture', src: 'L/Қазақстандағы цифрландыру процесінің заманауи үрдістері.docx', title: 'Дәріс' },
      { type: 'video', src: 'V/Қазақстандағы цифрландыру процесінің заманауи үрдістері.mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/Kazakhstan_digitalization.pptx', title: 'Презентация' },
      { type: 'pptx', src: 'P/Презентация1.pptx', title: 'Презентация «Цифрлық Қазақстан · 2026»', name: 'Цифрлық Қазақстан 2026.pptx' },
    ],
  },
  {
    slug: 'kz-digital-current', section: 'digital',
    title: 'Қазақстанда цифрландыру процесінің ағымдағы үрдістерін зерттеу',
    items: [
      { type: 'lecture', src: 'L/Қазақстанда цифрландыру процесінің ағымдағы үрдістерін зерттеу.docx', title: 'Дәріс' },
      { type: 'video', src: 'V/Қазақстанда цифрландыру процесінің ағымдағы үрдістерін зерттеу.mp4', title: 'Бейнесабақ: зерттеу' },
      { type: 'video', src: 'V/Қазақстанда цифрландыру процесінің ағымдағы үрдістерін біледі.mp4', title: 'Бейнесабақ: ағымдағы үрдістерді біледі' },
      { type: 'pptx', src: 'P/Презентация2.pptx', title: 'Зерттеу презентациясы', name: 'Цифрландырудың ағымдағы үрдістері.pptx' },
    ],
  },
  {
    slug: 'global-trends', section: 'digital',
    title: 'Цифрландырудың жаһандық трендтері және халықаралық тәжірибе',
    items: [
      { type: 'lecture', src: 'L/11_Цифрландырудың жаһандық трендтері және халықаралық тәжірибе дәріс.docx', title: 'Толық дәріс' },
      { type: 'lecture', src: 'L/Цифрландырудың жаһандық трендтері және халықаралық тәжірибе.docx', title: 'Қысқа дәріс' },
      { type: 'video', src: 'V/Цифрландырудың жаһандық трендтері және халықаралық тәжірибе.mp4', title: 'Бейнесабақ 1' },
      { type: 'video', src: 'V/Цифрландырудың жаһандық трендтері және халықаралық тәжірибе (2).mp4', title: 'Бейнесабақ 2' },
      { type: 'pptx', src: 'P/Цифрландырудың жаһандық трендтері және халықаралық тәжірибе.pptx', title: 'Презентация' },
      { type: 'pdf', src: 'P/11_global-digitalisation-trends.pdf', title: 'Презентация (PDF)' },
    ],
  },
  {
    slug: 'smart-city', section: 'digital',
    title: '«Ақылды» қала (Smart City) жобасы',
    items: [
      { type: 'lecture', src: 'L/«Ақылды» қала (Smart City) жобасы.docx', title: 'Дәріс, сұрақтар, тест' },
      { type: 'pdf', src: 'P/13_smart-city-lecture.pdf', title: 'Презентация (PDF)' },
      { type: 'video', src: 'V/13-smart-city-kz.mp4', title: 'Бейнесабақ', name: '«Ақылды» қала (Smart City).mp4' },
    ],
  },
  {
    slug: 'social-content', section: 'digital',
    title: 'Әлеуметтік желілердегі контент түрлері',
    items: [
      { type: 'lecture', src: 'L/Әлеуметтік желілердегі контент түрлері.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/Әлеуметтік желілердегі контент түрлері (1).pptx', title: 'Презентация', name: 'Әлеуметтік желілердегі контент түрлері.pptx' },
      { type: 'video', src: 'GV/Әлеуметтік желілерде контент түрлерін салыстырады.mp4', title: 'Бейнесабақ: контент түрлерін салыстыру' },
    ],
  },

  // ── Жасанды интеллект
  {
    slug: 'ai-basics', section: 'ai',
    title: 'Жасанды интеллектпен жұмыс істеуді үйрену',
    items: [
      { type: 'lecture', src: 'L/ЖАСАНДЫ ИНТЕЛЛЕКТПЕН ЖҰМЫС ІСТЕУДІ  ҮЙРЕНЕДІ.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/Жасанды интеллектпен жұмыс істеуді үйрену.pptx', title: 'Презентация' },
      { type: 'video', src: 'V/Жасанды интеллектпен жұмыс істеуді  үйренеді (2).mp4', title: 'Бейнесабақ' },
    ],
  },
  {
    slug: 'neural-networks', section: 'ai',
    title: 'Жасанды нейрондық желілер',
    items: [
      { type: 'lecture', src: 'L/ЖАСАНДЫ НЕЙРОНДЫҚ ЖЕЛІЛЕР.docx', title: 'Дәріс' },
      { type: 'video', src: 'V/ЖАСАНДЫ НЕЙРОНДЫҚ ЖЕЛІЛЕР.mp4', title: 'Бейнесабақ' },
      { type: 'pptx', src: 'P/Жасанды нейрондық желілер.pptx', title: 'Презентация' },
    ],
  },
  {
    slug: 'nn-classification', section: 'ai',
    title: 'Нейрондық желілерді жіктеу',
    items: [
      { type: 'lecture', src: 'L/НЕЙРОНДЫҚ ЖЕЛІЛЕРДІ ЖІКТЕУ.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/Нейрондық желілердің жіктелуі.pptx', title: 'Презентация' },
      { type: 'video', src: 'V/Нейрондық желілерді жіктейді.mp4', title: 'Бейнесабақ' },
    ],
  },

  // ── IT Startup
  {
    slug: 'it-startup-launch', section: 'startup',
    title: 'IT стартапты іске қосу. Қазақстандағы IT Startup',
    items: [
      { type: 'lecture', src: 'L/прп.docx', title: 'Дәріс 1', name: 'IT стартапты іске қосу (дәріс 1).docx' },
      { type: 'lecture', src: 'L/прп2.docx', title: 'Дәріс 2', name: 'IT стартапты іске қосу (дәріс 2).docx' },
      { type: 'pdf', src: 'L/IT стартапты іске қосу. Қазақстандағы IT Startup.pdf', title: 'Дәріс 2 (PDF нұсқасы)', textIn: 'Дәріс 2' },
      { type: 'pdf', src: 'L/IT іске қосу. Қазақстандағы IT Startup үйренеді.pdf', title: 'Дәріс 1 (PDF нұсқасы)', textIn: 'Дәріс 1' },
      { type: 'video', src: 'V/IT стартапты іске қосу. Қазақстандағы IT Startup.mp4', title: 'Бейнесабақ: стартапты іске қосу' },
      { type: 'video', src: 'V/IT іске қосу. Қазақстандағы IT Startup үйренеді.mp4', title: 'Бейнесабақ: IT Startup үйренеміз' },
      { type: 'pptx', src: 'P/IT_startup_Kazakhstan_presentation.pptx', title: 'Презентация' },
    ],
  },
  {
    slug: 'it-startup-ads', section: 'startup',
    title: 'IT Startup және жарнама. Өнімді жылжыту және маркетингтік жарнама',
    items: [
      { type: 'lecture', src: 'L/IT Startup және жарнама. Өнімді жылжыту және жүзеге асыру жолдары. Маркетингтік жарнама жасауды үйрен.docx', title: 'Дәріс' },
      { type: 'pptx', src: 'P/IT Startup және жарнама 22.pptx', title: 'Презентация', name: 'IT Startup және жарнама.pptx' },
      { type: 'pptx', src: 'P/IT_Startup_zhane_zharnama_creative_style.pptx', title: 'Презентация (креатив стиль)' },
      { type: 'video', src: 'GV/IT Startup және жарнама. Өнімді жылжыту және жүзеге асыру жолдары, маркетингтік жарнама жасауды  үйренеді.mp4', title: 'Бейнесабақ 1' },
      { type: 'video', src: 'GV/IT стартап және жарнама 22 тақырып.mp4', title: 'Бейнесабақ 2 (телефон форматы)' },
    ],
  },
];

// Жаңа нұсқасымен ауыстырылған ескі бейнелер (сайтқа шығарылмайды)
export const REPLACED = [
  'V/«АК-технологиялардың аппараттық және бағдарламалық жабдықтамасы қолданады».mp4',
  'V/legal_protection_information_30s.mp4',
  'V/«MS Word мәтіндік құжаттарды дайындау технологиясы, құжат мәтінін теру, құжатты экранда көрсетуді біледі.».mp4',
  'V/MS Access. Деректер базасын басқару жүйесінде ақпаратты өңдеуді автоматтандыру.mp4',
  'V/Egov электрондық үкіметі. ЭЦҚ-ны қашықтан алу.mp4',
  'V/Электрондық цифрлық қолтаңба және сертификатты қолдану.mp4',
  'V/Google Drive бұлттық сервисін қолдану.mp4',
  'V/«Ақылды» қала (Smart City) жобасы.mp4',
  'V/Әлеуметтік желілердегі контент түрлері.mp4',
  'V/ЖАСАНДЫ ИНТЕЛЛЕКТПЕН ЖҰМЫС ІСТЕУДІ  ҮЙРЕНЕДІ.mp4',
  'V/neural_networks_classification_30s.mp4',
  'V/IT Startup және жарнама. Өнімді жылжыту және жүзеге асыру жолдары. Маркетингтік жарнама жасауды үйрен.mp4',
];
