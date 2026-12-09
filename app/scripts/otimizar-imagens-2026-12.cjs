// Gera versões WebP leves das imagens pesadas usadas no site (largura máx. 1600 px, alvo < 300 KB).
// Os arquivos originais ficam no repositório; o site passa a usar as versões geradas aqui.
// Uso: node scripts/otimizar-imagens-2026-12.cjs
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public', 'images');
const alvoBytes = 300 * 1024;

const arquivos = [
  // /instituto
  { in: 'arte/IMG_5159.jpg', out: 'arte/IMG_5159-1600.webp' },
  { in: 'arte/IMG_5145.jpg', out: 'arte/IMG_5145-1600.webp' },
  { in: 'arte/IMG_5144.jpg', out: 'arte/IMG_5144-1600.webp' },
  { in: 'arte/IMG_5126.jpg', out: 'arte/IMG_5126-1600.webp' },
  { in: 'arte/Expo1.png', out: 'arte/Expo1-1600.webp' },
  { in: 'arte/Expo3.png', out: 'arte/Expo3-1600.webp' },
  { in: 'educacao/tabosa1.webp', out: 'educacao/tabosa1-1600.webp' },
  { in: 'educacao/IMG_5947.webp', out: 'educacao/IMG_5947-1600.webp' },
  // /cursos
  { in: 'plataforma_educacional/teclado-neon.png', out: 'plataforma_educacional/teclado-neon-1600.webp' },
  { in: 'plataforma_educacional/man-is-working-laptop-cafe.jpg', out: 'plataforma_educacional/man-is-working-laptop-cafe-1600.webp' },
  // Ícone exibido com ~40 px de altura: 160 px cobre telas de alta densidade.
  { in: 'plataforma_educacional/icone-criatividade-games-branco-transparente.png', out: 'plataforma_educacional/icone-criatividade-games-branco-transparente-160.webp', altura: 160 },
];

async function gerar({ in: entrada, out: saida, altura }) {
  const origem = path.join(publicDir, entrada);
  const destino = path.join(publicDir, saida);
  if (!fs.existsSync(origem)) {
    console.warn(`Não encontrado: ${entrada}`);
    return;
  }
  const redimensionar = altura
    ? { height: altura, withoutEnlargement: true }
    : { width: 1600, withoutEnlargement: true };
  let buffer;
  for (const qualidade of [80, 72, 64, 56, 48]) {
    buffer = await sharp(origem).rotate().resize(redimensionar).webp({ quality: qualidade, alphaQuality: 90, effort: 6 }).toBuffer();
    if (buffer.length <= alvoBytes) break;
  }
  fs.writeFileSync(destino, buffer);
  const antes = fs.statSync(origem).size;
  console.log(`${entrada} (${Math.round(antes / 1024)} KB) -> ${saida} (${Math.round(buffer.length / 1024)} KB)`);
}

(async () => {
  for (const arquivo of arquivos) await gerar(arquivo);
})();
