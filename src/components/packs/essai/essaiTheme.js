// Colors, fonts and helpers of an author's pack page (look 'essai'), shared by its components
// Colors taken from the books' covers
export const CREAM = '#F4ECDF';
export const RED = '#BA1C30';
export const RED_HOVER = '#9E1828';
export const INK = '#1D1A17';
export const BEIGE = '#E8D4B2';
export const MUTED = '#6B5F52';
export const BODY = '#3A332D';
export const SERIF = "'Cormorant Garamond', Georgia, serif";

// Paper grain drawn by the browser (a few hundred bytes instead of a texture image)
const GRAIN_SVG = "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.11 0 0 0 0 0.1 0 0 0 0 0.09 0 0 0 .08 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";
export const paperStyle = {
    backgroundColor: CREAM,
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}")`,
};

/** "{{title}}" in a label, filled in */
export const fill = (text = '', values = {}) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? '');
