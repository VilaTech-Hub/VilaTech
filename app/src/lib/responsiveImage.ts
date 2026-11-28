// Versões menores geradas por scripts/generate-coworking-image-variants.cjs.
// "-800" atende a foto principal no celular; "-thumb" (320 px) atende as miniaturas.
export function imageVariant(src: string, suffix: '-800' | '-thumb'): string {
  return src.replace(/\.webp$/, `${suffix}.webp`);
}

export function heroSrcSet(src: string): string {
  return `${encodeURI(imageVariant(src, '-800'))} 800w, ${encodeURI(src)} 1600w`;
}

// Foto principal ocupa a largura toda no celular e metade da tela a partir de lg (1024 px).
export const HERO_SIZES = '(min-width: 1024px) 50vw, 100vw';
