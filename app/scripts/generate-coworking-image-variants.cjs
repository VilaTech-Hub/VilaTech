// Gera versões menores das fotos das galerias das páginas de coworking:
//   <nome>-800.webp   (800 px de largura) para a foto principal no celular
//   <nome>-thumb.webp (320 px de largura) para as miniaturas da galeria
// O arquivo original (1600 px) continua sendo usado em telas grandes.
// Uso: node scripts/generate-coworking-image-variants.cjs
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(__dirname, '../public');

const images = [
  '/images/coworking/estacoes-geral.webp',
  '/images/coworking/estacoes-mesas.webp',
  '/images/imgs_coworking/Estações de trabalho 2.webp',
  '/images/coworking/lounge-convivencia.webp',
  '/images/coworking/cafe-copa.webp',
  '/images/coworking/auditorio-plateia.webp',
  '/images/coworking/auditorio-mesas.webp',
  '/images/imgs_coworking/Auditório com cadeiras.webp',
  '/images/coworking/recepcao-principal.webp',
  '/images/coworking/fachada-limpa.webp',
  '/images/coworking/fachada-angulo.webp',
  '/images/coworking/reuniao-executiva-1.webp',
  '/images/coworking/reuniao-executiva-2.webp',
  '/images/coworking/reuniao-mesa-grande.webp',
];

const variants = [
  { suffix: '-800', width: 800, quality: 75 },
  { suffix: '-thumb', width: 320, quality: 70 },
];

async function run() {
  for (const src of images) {
    const input = path.join(publicDir, src);
    if (!fs.existsSync(input)) {
      console.warn(`Não encontrado: ${src}`);
      continue;
    }
    for (const v of variants) {
      const output = input.replace(/\.webp$/, `${v.suffix}.webp`);
      await sharp(input)
        .resize({ width: v.width, withoutEnlargement: true })
        .webp({ quality: v.quality })
        .toFile(output);
      const kb = Math.round(fs.statSync(output).size / 1024);
      console.log(`${src} -> ${path.basename(output)} (${kb} KB)`);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
