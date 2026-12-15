/**
 * Renderizador da cena Film: fundo com camadas de pele, anel do selo girando, gotas de sérum
 * orbitando e o reel do capítulo "scrubbed" dentro do anel.
 *
 * Fonte de vídeo, em ordem de preferência:
 *   1. frames JPG (public/media/frames/<id>/{d|m}/0001.jpg, listados em manifest.json)
 *   2. MP4 em public/media/reels/<id>.mp4, buscado por currentTime (requestVideoFrameCallback)
 *   3. placeholder desenhado, marcado como tal
 */

const TAU = Math.PI * 2;
const ORANGE = [226, 150, 118]; // damasco
const PINK = [196, 92, 130]; // rosé
const CREAM = '#FBF4F0';
const INK = '#2E1621';
const RING_TEXT = 'LIGA ACADÊMICA DE BIOMEDICINA ESTÉTICA  —  UNIGRANRIO  —  L.A.B.E.U.  —  ';

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgba = (c: number[], a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

type Drawable = { el: CanvasImageSource; w: number; h: number };

interface Source {
  /** Pede o frame para o progresso local (0..1) e devolve o melhor disponível. */
  frame(local: number): Drawable | null;
  warm(): void;
  dispose(): void;
}

/* ---------- 0. capa do reel (imagem fixa) ---------- */
class PosterSource implements Source {
  private img = new Image();
  private ok = false;
  constructor(url: string) {
    this.img.decoding = 'async';
    this.img.onload = () => (this.ok = true);
    this.img.src = url;
  }
  frame(): Drawable | null {
    return this.ok ? { el: this.img, w: this.img.naturalWidth, h: this.img.naturalHeight } : null;
  }
  warm() {}
  dispose() {
    this.img.src = '';
  }
}

/* ---------- 1. frames JPG com pré-carregamento em lotes ---------- */
class FrameSource implements Source {
  private imgs: (HTMLImageElement | undefined)[];
  private ready: boolean[];
  private inflight = 0;
  private queue: number[] = [];
  constructor(private base: string, private count: number, private batch = 12) {
    this.imgs = new Array(count);
    this.ready = new Array(count).fill(false);
  }
  private request(i: number) {
    if (i < 0 || i >= this.count || this.imgs[i]) return;
    const img = new Image();
    img.decoding = 'async';
    this.imgs[i] = img;
    this.queue.push(i);
    this.pump();
  }
  private pump() {
    while (this.inflight < 6 && this.queue.length) {
      const i = this.queue.shift()!;
      const img = this.imgs[i]!;
      this.inflight++;
      img.onload = () => {
        this.ready[i] = true;
        this.inflight--;
        this.pump();
      };
      img.onerror = () => {
        this.inflight--;
        this.pump();
      };
      img.src = `${this.base}/${String(i + 1).padStart(4, '0')}.jpg`;
    }
  }
  /** Lote à frente do frame atual (e alguns atrás, para scroll reverso). */
  private ensure(i: number) {
    for (let k = i - 4; k < i + this.batch; k++) this.request(k);
  }
  warm() {
    // primeiro lote + amostra espaçada para o scrub rápido não ficar vazio
    this.ensure(0);
    for (let k = 0; k < this.count; k += 8) this.request(k);
  }
  frame(local: number) {
    const i = Math.round(clamp01(local) * (this.count - 1));
    this.ensure(i);
    for (let d = 0; d < this.count; d++) {
      for (const j of [i - d, i + d]) {
        if (j >= 0 && j < this.count && this.ready[j]) {
          const img = this.imgs[j]!;
          return { el: img, w: img.naturalWidth, h: img.naturalHeight };
        }
      }
    }
    return null;
  }
  dispose() {
    this.queue = [];
  }
}

/* ---------- 2. fallback: <video> buscado por tempo ---------- */
class VideoSource implements Source {
  private v = document.createElement('video');
  private hasFrame = false;
  private target = 0;
  private seeking = false;
  constructor(src: string) {
    Object.assign(this.v, { muted: true, playsInline: true, preload: 'auto', src });
    const mark = () => {
      this.hasFrame = true;
      this.seeking = false;
      if ('requestVideoFrameCallback' in this.v) this.v.requestVideoFrameCallback(mark);
    };
    if ('requestVideoFrameCallback' in this.v) this.v.requestVideoFrameCallback(mark);
    this.v.addEventListener('seeked', () => {
      this.hasFrame = true;
      this.seeking = false;
    });
  }
  warm() {
    this.v.load();
  }
  frame(local: number) {
    const d = this.v.duration;
    if (d && isFinite(d)) {
      const t = clamp01(local) * Math.min(d, 8);
      if (!this.seeking && Math.abs(t - this.target) > 1 / 30) {
        this.target = t;
        this.seeking = true;
        this.v.currentTime = t;
      }
    }
    return this.hasFrame ? { el: this.v, w: this.v.videoWidth, h: this.v.videoHeight } : null;
  }
  dispose() {
    this.v.removeAttribute('src');
    this.v.load();
  }
}

export async function loadSources(ids: string[], mobile: boolean): Promise<(Source | null)[]> {
  let manifest: Record<string, { count: number }> = {};
  try {
    const r = await fetch('/media/frames/manifest.json', { cache: 'no-cache' });
    if (r.ok) manifest = await r.json();
  } catch {
    /* sem manifest: segue para os fallbacks */
  }
  return Promise.all(
    ids.map(async (id) => {
      const m = manifest[id];
      if (m?.count) return new FrameSource(`/media/frames/${id}/${mobile ? 'm' : 'd'}`, m.count, mobile ? 8 : 12);
      try {
        const url = `/media/reels/${id}.mp4`;
        const r = await fetch(url, { method: 'HEAD' });
        if (r.ok && (r.headers.get('content-type') ?? '').startsWith('video')) return new VideoSource(url);
      } catch {
        /* nada */
      }
      try {
        const poster = `/media/posts/${id}.webp`;
        const r = await fetch(poster, { method: 'HEAD' });
        if (r.ok && (r.headers.get('content-type') ?? '').startsWith('image')) return new PosterSource(poster);
      } catch {
        /* nada */
      }
      return null;
    }),
  );
}

/* ---------- cena ---------- */
type Drop = { orbit: number; speed: number; phase: number; tilt: number; size: number };

export class FilmRenderer {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private drops: Drop[];
  sources: (Source | null)[] = [];
  labels: string[] = [];
  /** No celular: topo do card do capítulo (px da tela). O anel ocupa o espaço acima dele. */
  band: number | null = null;
  private bandShown: number | null = null;

  constructor(private canvas: HTMLCanvasElement, private mobile: boolean) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    const n = mobile ? 6 : 14;
    // pseudo-aleatório determinístico
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    this.drops = Array.from({ length: n }, (_, i) => ({
      orbit: 1.18 + rnd() * 0.55,
      speed: (0.6 + rnd() * 0.9) * (i % 3 === 0 ? -1 : 1),
      phase: rnd() * TAU,
      tilt: 0.35 + rnd() * 0.4,
      size: 0.035 + rnd() * 0.04,
    }));
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.5 : 2);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
  }

  private geometry() {
    const { w, h } = this;
    if (w < 768) {
      // Anel centrado no vão entre o menu e o card, acompanhando (suave) a altura do card.
      const target = this.band ?? h * 0.48;
      this.bandShown = this.bandShown === null ? target : this.bandShown + (target - this.bandShown) * 0.14;
      const top = 76;
      const space = Math.max(120, this.bandShown - top - 10);
      const R = Math.min(w * 0.34, space / 2 / 1.24);
      return { cx: w * 0.5, cy: top + space / 2, R };
    }
    const R = Math.min(w * 0.2, h * 0.32);
    return { cx: w * 0.69, cy: h * 0.52, R };
  }

  render(p: number, chapters: number) {
    const { ctx, w, h } = this;
    if (!w) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const pos = clamp01(p) * chapters;
    const idx = Math.min(chapters - 1, Math.floor(pos));
    const local = pos - idx;
    const color = mix(ORANGE, PINK, clamp01(p));
    const { cx, cy, R } = this.geometry();

    // fundo
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, Math.max(w, h) * 0.75);
    glow.addColorStop(0, rgba(color, 0.16));
    glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    this.skin(p, color);

    // gotas atrás do anel
    this.dropsPass(p, cx, cy, R, color, false);

    // íris: fecha um pouco nas trocas de capítulo
    const edge = Math.min(local, 1 - local) / 0.09;
    const iris = 0.62 + 0.38 * smooth(clamp01(edge));
    const rDisk = R * 0.86 * iris;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rDisk, 0, TAU);
    ctx.clip();
    const src = this.sources[idx];
    const f = src?.frame(local);
    if (f && f.w) {
      const s = Math.max((rDisk * 2) / f.w, (rDisk * 2) / f.h) * 1.04;
      ctx.drawImage(f.el, cx - (f.w * s) / 2, cy - (f.h * s) / 2, f.w * s, f.h * s);
      // véu leve na cor do capítulo
      ctx.fillStyle = rgba(color, 0.06);
      ctx.fillRect(cx - rDisk, cy - rDisk, rDisk * 2, rDisk * 2);
    } else {
      this.placeholder(cx, cy, rDisk, color, idx, local);
    }
    ctx.restore();

    // anel gradiente do selo, gira com o scroll
    const rot = p * TAU * 2.2;
    const ring = ctx.createConicGradient(rot, cx, cy);
    // dourado do selo
    ring.addColorStop(0, '#8C6A2F');
    ring.addColorStop(0.25, '#E9D3A0');
    ring.addColorStop(0.5, '#B08A4A');
    ring.addColorStop(0.75, '#F4E6C2');
    ring.addColorStop(1, '#8C6A2F');
    ctx.lineWidth = Math.max(4, R * 0.045);
    ctx.strokeStyle = ring;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.93, 0, TAU);
    ctx.stroke();

    // texto do selo girando no sentido oposto
    this.ringText(cx, cy, R * 1.07, -rot * 0.5);

    this.dropsPass(p, cx, cy, R, color, true);
  }

  private skin(p: number, color: number[]) {
    const { ctx, w, h } = this;
    const layers = this.mobile ? 3 : 4;
    const tones = [
      [246, 230, 224],
      [240, 214, 206],
      mix([232, 196, 186], color, 0.18),
      mix([222, 176, 168], color, 0.3),
    ];
    for (let l = 0; l < layers; l++) {
      const base = h * (0.7 + l * 0.075);
      const amp = h * (0.025 + l * 0.008);
      const freq = (TAU / w) * (1.1 + l * 0.35);
      const phase = p * TAU * (1.4 + l * 0.5) + l * 1.7;
      ctx.beginPath();
      ctx.moveTo(0, h);
      const step = this.mobile ? 24 : 14;
      for (let x = 0; x <= w + step; x += step) {
        ctx.lineTo(x, base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 0.37 - phase * 0.6) * amp * 0.6);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = rgba(tones[l], 0.55 + l * 0.1);
      ctx.fill();
    }
  }

  private dropsPass(p: number, cx: number, cy: number, R: number, color: number[], front: boolean) {
    const { ctx } = this;
    for (const d of this.drops) {
      const a = d.phase + p * TAU * d.speed * 2.5;
      const z = Math.sin(a);
      if (front !== z >= 0) continue;
      const x = cx + Math.cos(a) * d.orbit * R;
      const y = cy + z * d.orbit * R * d.tilt;
      const s = R * d.size * (1 + z * 0.3) * 1.6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.cos(a) * 0.3);
      ctx.globalAlpha = 0.4 + (z + 1) * 0.18;
      const g = ctx.createRadialGradient(-s * 0.3, -s * 0.2, s * 0.1, 0, 0, s * 1.3);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.45, rgba(mix(color, [255, 214, 190], 0.45), 0.9));
      g.addColorStop(1, rgba(color, 0.95));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.7);
      ctx.bezierCurveTo(s * 0.55, -s * 0.9, s, -s * 0.25, s, s * 0.2);
      ctx.arc(0, s * 0.2, s, 0, Math.PI);
      ctx.bezierCurveTo(-s, -s * 0.25, -s * 0.55, -s * 0.9, 0, -s * 1.7);
      ctx.fill();
      ctx.restore();
    }
  }

  private ringText(cx: number, cy: number, r: number, rot: number) {
    const { ctx } = this;
    const size = Math.max(10, r * 0.07);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = INK;
    ctx.font = `700 ${size}px "Big Shoulders Display", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = [...RING_TEXT];
    const step = TAU / chars.length;
    for (const c of chars) {
      ctx.save();
      ctx.translate(0, -r);
      ctx.fillText(c, 0, 0);
      ctx.restore();
      ctx.rotate(step);
    }
    ctx.restore();
    // aro dourado fino, como o selo original
    ctx.strokeStyle = 'rgba(180,138,60,0.75)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, r + size * 0.9, 0, TAU);
    ctx.stroke();
  }

  private placeholder(cx: number, cy: number, r: number, color: number[], idx: number, local: number) {
    const { ctx } = this;
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, rgba(mix(color, [255, 255, 255], 0.55)));
    g.addColorStop(1, rgba(mix(color, [255, 241, 230], 0.2)));
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // "filme" falso: listras que andam com o scroll, para o scrub ficar visível
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = r * 0.04;
    for (let k = -6; k <= 6; k++) {
      const x = cx + k * r * 0.22 + (local * r * 0.44) % (r * 0.22);
      ctx.beginPath();
      ctx.moveTo(x - r * 0.4, cy + r);
      ctx.lineTo(x + r * 0.4, cy - r);
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.max(11, r * 0.075)}px Figtree, sans-serif`;
    ctx.fillText('PLACEHOLDER DO REEL', cx, cy - r * 0.12);
    ctx.font = `400 ${Math.max(11, r * 0.07)}px Figtree, sans-serif`;
    const [label, file] = (this.labels[idx] ?? '').split('|');
    ctx.fillText(label ?? '', cx, cy + r * 0.03);
    ctx.font = `400 ${Math.max(10, r * 0.06)}px Figtree, sans-serif`;
    ctx.fillText(file ?? '', cx, cy + r * 0.16);
    ctx.fillText(`${Math.round(local * 100)}%`, cx, cy + r * 0.3);
  }
}
