/**
 * Extrai frames JPG dos reels em ./media/reels/<shortcode>.mp4 para o scrub da cena Film.
 *
 *   npm run frames                 # 6 s de cada reel, 24 fps
 *   npm run frames -- --seconds 10 # trecho maior
 *   npm run frames -- --start 2    # pula os 2 primeiros segundos
 *
 * Saída: public/media/frames/<shortcode>/d/0001.jpg (1280px) e /m/0001.jpg (640px, mobile)
 *        public/media/frames/manifest.json  { "<shortcode>": { "count": 144 } }
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const reels = resolve(root, 'media/reels');
const out = resolve(root, 'public/media/frames');

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? Number(process.argv[i + 1]) : def;
};
const seconds = arg('seconds', 6);
const start = arg('start', 0);

const files = existsSync(reels) ? readdirSync(reels).filter((f) => f.toLowerCase().endsWith('.mp4')) : [];
if (!files.length) {
  console.log('Nenhum MP4 em media/reels/. Salve os reels como <shortcode>.mp4 (ex.: DZyOKXOtrLf.mp4).');
  process.exit(0);
}

const manifest = {};
for (const f of files) {
  const id = f.replace(/\.mp4$/i, '');
  for (const [variant, width, q] of [['d', 1280, 4], ['m', 640, 6]]) {
    const dir = resolve(out, id, variant);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    execFileSync('ffmpeg', [
      '-v', 'error', '-ss', String(start), '-t', String(seconds), '-i', resolve(reels, f),
      '-vf', `fps=24,scale=${width}:-2`, '-q:v', String(q), resolve(dir, '%04d.jpg'),
    ], { stdio: 'inherit' });
  }
  const count = readdirSync(resolve(out, id, 'd')).length;
  manifest[id] = { count };
  console.log(`${id}: ${count} frames`);
}
writeFileSync(resolve(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('manifest.json atualizado.');
