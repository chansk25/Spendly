// Each entry is an SVG path for a 24 x 24 outline icon.
const paths = {
  saved: 'M21 12a9 9 0 1 1-5-8M8 11l4 4 9-10',
  help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9.2 9a2.8 2.8 0 1 1 4.4 2.3Q12 12.3 12 13.6M12 17h.01',
  left: 'm15 6-6 6 6 6', right: 'm9 6 6 6-6 6', down: 'm6 9 6 6 6-6',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
  plus: 'M5 12h14M12 5v14',
  wallet: 'M20 9V8q0-2-2-2H5a2 2 0 0 1 0-4h12M3 4v14q0 2 2 2h13q2 0 2-2v-2M21 10h-5a3 3 0 0 0 0 6h5zM16 13h.1',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0M16 16l5 5',
  filter: 'M3 6h18M6 12h12M9 18h6',
  close: 'M6 6l12 12M6 18 18 6',
  edit: 'M4 16 16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1zM14 6l4 4',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 1 1h10q1 0 1-1l1-14m-9 4v7m4-7v7',
  Food: 'M4 3v5q0 3 3 3t3-3V3M7 3v18M19 21V3q-5 2-5 10h5',
  Transport: 'M4 10l2-5q.5-1 2-1h8q1.5 0 2 1l2 5M3 18v-6q0-2 2-2h14q2 0 2 2v6H3zm1 0v2h2v-2m12 0v2h2v-2M6 14h2m8 0h2',
  Shopping: 'M5 7h14l2 14H3L5 7zm4 2V6a3 3 0 0 1 6 0v3',
  Education: 'm2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
  Other: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z'
};

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}

for (const root of [document, document.querySelector('#row').content]) {
  root.querySelectorAll('[data-icon]').forEach(el => el.replaceWith(icon(el.dataset.icon)));
}
