// Жеңіл SVG белгішелер жиыны (24×24, сызықты)
const paths = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  video: '<rect x="3" y="5.5" width="13" height="13" rx="1.5"/><path d="m16 10.5 5-3v9l-5-3"/>',
  lecture: '<path d="M4 5.5c2.8-1 5.5-1 8 .8 2.5-1.8 5.2-1.8 8-.8v13c-2.8-1-5.5-1-8 .8-2.5-1.8-5.2-1.8-8-.8z"/><path d="M12 6.3v13"/>',
  pptx: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M12 16v4M8 20h8M7 12l3-3 2.5 2L17 7"/>',
  pdf: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 16.5h6"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>',
  print: '<path d="M7 9V4h10v5M7 17H4.5V10h15v7H17"/><path d="M7 14h10v6H7z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  folder: '<path d="M3 6.5h6.5l2 2.5H21v10H3z"/>',
  home: '<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5"/>',
  fx: '<path d="M10 5.5c-2 0-2.5 1.2-2.8 3L5.8 19c-.3 1.8-1 2.5-2.3 2.5"/><path d="M4.5 10H11M13 11l6 7M19 11l-6 7"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ''}</svg>`;
