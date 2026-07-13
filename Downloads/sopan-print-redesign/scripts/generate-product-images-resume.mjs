// Continue generating the remaining product images (4, 5, 6) + QRIS.
// Skips files that already exist and are > 5KB.

import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const OUT_DIR = '/home/z/my-project/public/products';
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const STYLE =
  'professional product photography, top-down flat lay, soft natural diffused lighting, ' +
  'clean bright white seamless background, subtle soft shadow, high-end wedding stationery, ' +
  'elegant minimalist premium, sharp focus, high detail, photorealistic, no people, no text artifacts';

const PRODUCTS = [
  {
    file: 'produk-4.jpg',
    name: 'Bumi Aksara',
    prompt:
      'An elegant ethnic Nusantara wedding invitation card named "Bumi Aksara" lying flat, batik parang ' +
      'pattern border in deep brown and gold (#C9A96E) on ivory card, Arabic-style calligraphy accent, ' +
      'traditional yet sophisticated Indonesian heritage design, ' + STYLE,
  },
  {
    file: 'produk-5.jpg',
    name: 'Cendana Putih',
    prompt:
      'A luxurious pure white wedding invitation card named "Cendana Putih" lying flat, delicate laser-cut ' +
      'floral detail revealing subtle layered paper, exclusive premium feel, paired with a gold-lined ' +
      'envelope beside it, refined and pristine, soft shadow accentuating the cutwork, ' + STYLE,
  },
  {
    file: 'produk-6.jpg',
    name: 'Ratna Sari',
    prompt:
      'A timeless classic wedding invitation card named "Ratna Sari" lying flat, ornate gold foil border ' +
      'frame, elegant bride and groom monogram in the center, formal and classy, ivory card with ' +
      'traditional serif typography, ' + STYLE,
  },
];

const QRIS = {
  file: 'qris.png',
  prompt:
    'A clean square QRIS payment QR code, dark black modules on pure white background, in the center a ' +
    'small red and white QRIS logo badge, perfectly aligned grid pattern of black squares resembling an ' +
    'Indonesian standard QRIS payment code, crisp sharp pixels, high contrast, centered with white margin, ' +
    'flat vector style, photorealistic clean scan-ready appearance',
};

async function generateOnce(zai, prompt, size) {
  const response = await zai.images.generations.create({ prompt, size });
  const b64 = response?.data?.[0]?.base64;
  if (!b64) throw new Error('No base64 in response: ' + JSON.stringify(response).slice(0, 300));
  return Buffer.from(b64, 'base64');
}

async function generateWithRetry(zai, prompt, size, label) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      console.log(`[${label}] attempt ${attempt}...`);
      const buf = await generateOnce(zai, prompt, size);
      if (!buf || buf.length < 5000) throw new Error(`Buffer too small: ${buf.length} bytes`);
      return buf;
    } catch (err) {
      console.error(`[${label}] attempt ${attempt} failed: ${err?.message || err}`);
      if (attempt === 2) throw err;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
}

function existsAndValid(filename) {
  const p = path.join(OUT_DIR, filename);
  try {
    const st = fs.statSync(p);
    return st.size > 5000;
  } catch {
    return false;
  }
}

async function main() {
  const zai = await ZAI.create();
  const results = [];

  for (const p of PRODUCTS) {
    if (existsAndValid(p.file)) {
      console.log(`- skip ${p.file} (already exists)`);
      results.push({ file: p.file, name: p.name, ok: true, skipped: true });
      continue;
    }
    const label = `product:${p.name}`;
    try {
      const pngBuf = await generateWithRetry(zai, p.prompt, '1024x1024', label);
      const jpgBuf = await sharp(pngBuf)
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 88, mozjpeg: true })
        .toBuffer();
      const outPath = path.join(OUT_DIR, p.file);
      fs.writeFileSync(outPath, jpgBuf);
      results.push({ file: p.file, name: p.name, size: jpgBuf.length, ok: true });
      console.log(`✓ ${p.file} (${jpgBuf.length} bytes)`);
    } catch (err) {
      results.push({ file: p.file, name: p.name, ok: false, error: err?.message });
      console.error(`✗ ${p.file}: ${err?.message}`);
    }
  }

  if (!existsAndValid(QRIS.file)) {
    try {
      const pngBuf = await generateWithRetry(zai, QRIS.prompt, '1024x1024', 'qris');
      const outPath = path.join(OUT_DIR, QRIS.file);
      fs.writeFileSync(outPath, pngBuf);
      results.push({ file: QRIS.file, size: pngBuf.length, ok: true });
      console.log(`✓ ${QRIS.file} (${pngBuf.length} bytes)`);
    } catch (err) {
      results.push({ file: QRIS.file, ok: false, error: err?.message });
      console.error(`✗ ${QRIS.file}: ${err?.message}`);
    }
  } else {
    console.log(`- skip ${QRIS.file} (already exists)`);
    results.push({ file: QRIS.file, ok: true, skipped: true });
  }

  console.log('\n=== RESULTS ===');
  for (const r of results) console.log(JSON.stringify(r));
}

main().catch((e) => {
  console.error('FATAL:', e);
  process.exit(1);
});
