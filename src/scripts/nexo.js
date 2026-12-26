// O símbolo Nexo em 3D: 22 cópias do logo empilhadas em profundidade.
// Torcidas, formam uma escultura de linhas. Alinhadas e de frente, voltam a ser exatamente o logo.
const canvas = document.getElementById('nexo');
const ctx = canvas.getContext('2d', { alpha: false });
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const largo = matchMedia('(min-width: 900px)');
const secaoLateral = document.querySelector('.lateral');
const trilho = document.querySelector('.trilho');
const orbita = document.querySelector('.orbita');
const rotulos = orbita ? [...orbita.children] : [];
const pausa = document.querySelector('.pausa');

const TURQUESA = [111, 168, 166], ACO = [74, 134, 160], NEVOA = [243, 245, 246];
const GRAFITE = [16, 28, 42], PETROLEO = [24, 62, 82];
const CAMADAS = 22;
// Coordenadas do SVG do logo, centradas em 0 e divididas por 42. `sai` é para onde a peça vai ao se soltar.
const pecas = [
  { cor: TURQUESA, pts: [[50, 8], [86.4, 29], [86.4, 63]], no: [50, 8], sai: [0.45, -0.2, 0.5], gira: 0.7 },
  { cor: ACO, pts: [[86.4, 71], [50, 92], [20.6, 75]], no: [86.4, 71], sai: [-0.1, 0.8, -0.6], gira: -0.9 },
  { cor: NEVOA, pts: [[13.6, 71], [13.6, 29], [43, 12]], no: [13.6, 71], sai: [-0.3, -0.6, 0.3], gira: 0.5 },
  { cor: NEVOA, pts: [[50, 34], [63.9, 42], [63.9, 58], [50, 66], [36.1, 58], [36.1, 42], [50, 34]], no: [50, 50], sai: [0, 0, 0], gira: 0 },
].map((p) => ({ ...p, pts: p.pts.map(centro), no: centro(p.no) }));
function centro([x, y]) { return [(x - 50) / 42, (y - 50) / 42]; }

// x, y: posição na tela (0 a 1). esc: raio em relação ao menor lado. f0..f2: realce de cada peça.
const base = { x: 0.72, y: 0.52, esc: 0.36, rx: 0, ry: 0, prof: 1.4, giro: 0, solto: 0, alfa: 1, traco: 1.8, tom: 0, anel: 0, f0: 1, f1: 1, f2: 1 };
const cenas = {
  abertura: { x: 0.74, esc: 0.38, rx: -0.5, ry: 0.62, prof: 2.1, giro: 0.95 },
  topo: { x: 0.78, y: 0.45, esc: 0.27, rx: -0.45, ry: 0.55, prof: 1.8, giro: 0.6 },
  solto: { x: 0.88, esc: 0.3, rx: -0.3, ry: 0.5, prof: 0.7, giro: 0.35, solto: 1, alfa: 0.8 },
  servico0: { x: 0.74, esc: 0.33, rx: -0.42, ry: 0.6, prof: 1.5, tom: 1, f1: 0.16, f2: 0.16 },
  servico1: { x: 0.74, esc: 0.33, rx: -0.42, ry: -0.15, prof: 1.5, tom: 1, f0: 0.16, f2: 0.16 },
  servico2: { x: 0.74, esc: 0.33, rx: -0.42, ry: -0.75, prof: 1.5, tom: 1, f0: 0.16, f1: 0.16 },
  orbita: { x: 0.5, y: 0.65, esc: 0.17, rx: -0.55, ry: 0.4, prof: 1.7, giro: 0.5, anel: 1 },
  final: { x: 0.76, y: 0.52, esc: 0.29, tom: 1, traco: 3 },
};
const estreito = {
  abertura: { x: 0.8, y: 0.23, esc: 0.27 },
  topo: { x: 0.85, y: 0.3, esc: 0.36, alfa: 0.45 },
  solto: { x: 0.7, y: 0.4, esc: 0.5, alfa: 0.22 },
  servico0: { x: 0.78, y: 0.3, esc: 0.42, alfa: 0.35 },
  servico1: { x: 0.78, y: 0.3, esc: 0.42, alfa: 0.35 },
  servico2: { x: 0.78, y: 0.3, esc: 0.42, alfa: 0.35 },
  orbita: { x: 0.75, y: 0.3, esc: 0.36, alfa: 0.35, anel: 0 },
  final: { x: 0.5, y: 0.26, esc: 0.27 },
};
const cena = (nome) => ({ ...base, ...cenas[nome], ...(largo.matches ? {} : estreito[nome]) });
const nomeInicial = document.querySelector('[data-cena]')?.dataset.cena ?? 'topo';

let L, A, dpr, ancoras = [], faixas = [], percurso = 0;
let parado = reduzido, mouse = [0, 0], tempo = 0, antes = 0;
let atual, sobra = 0;

function medir() {
  dpr = Math.min(devicePixelRatio, 2);
  L = canvas.clientWidth; A = canvas.clientHeight;
  canvas.width = L * dpr; canvas.height = A * dpr;
  const lateral = !!secaoLateral && largo.matches && !reduzido;
  secaoLateral?.classList.toggle('ativa', lateral);
  document.documentElement.classList.toggle('em-orbita', !!orbita && largo.matches && !reduzido);
  const altura = innerHeight;
  const caixa = (el) => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; };
  ancoras = []; faixas = [];
  for (const el of document.querySelectorAll('[data-cena]')) {
    const s = cena(el.dataset.cena);
    if (lateral && trilho.contains(el)) {
      const [ini, fim] = caixa(secaoLateral);
      const n = [...trilho.children].indexOf(el);
      percurso = fim - ini - altura;
      const y = ini + (percurso * n) / (trilho.children.length - 1);
      ancoras.push([y - percurso * 0.12, s], [y + percurso * 0.12, s]);
      faixas.push([ini, fim]);
    } else {
      const [ini, fim] = caixa(el);
      ancoras.push([ini, s], [Math.max(ini, fim - altura), s]);
      faixas.push([ini, fim]);
    }
  }
}

function alvo(y) {
  let i = ancoras.findIndex(([p]) => p > y);
  if (i === 0) return ancoras[0][1];
  if (i < 0) return ancoras.at(-1)[1];
  const [ya, a] = ancoras[i - 1], [yb, b] = ancoras[i];
  let t = (y - ya) / (yb - ya || 1);
  t = t * t * (3 - 2 * t);
  return Object.fromEntries(Object.keys(base).map((k) => [k, a[k] + (b[k] - a[k]) * t]));
}

function desenhar(s) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = `rgb(${GRAFITE.map((c, i) => c + (PETROLEO[i] - c) * s.tom)})`;
  ctx.fillRect(0, 0, L, A);

  const raio = s.esc * Math.min(L, A) * (L < A ? 1.15 : 1);
  const cx = s.x * L, cy = s.y * A - sobra; // no fim da página o símbolo sobe junto com a última seção
  const vivo = Math.sin(tempo * 0.35) * 0.1 * Math.min(1, s.giro * 2);
  const ry = s.ry + vivo + mouse[0] * 0.12, rx = s.rx + mouse[1] * 0.08;
  const cosX = Math.cos(rx), sinX = Math.sin(rx), cosY = Math.cos(ry), sinY = Math.sin(ry);
  const projetar = (x, y, z) => {
    const x1 = x * cosY + z * sinY, z1 = z * cosY - x * sinY;
    return [cx + x1 * raio, cy + (y * cosX - z1 * sinX) * raio];
  };

  if (s.anel > 0.02) {
    ctx.globalAlpha = s.anel * 0.35;
    ctx.strokeStyle = `rgb(${ACO})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, L * 0.34, A * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.lineCap = ctx.lineJoin = 'round';
  const traco = raio * (s.traco / 42);
  for (let k = 0; k < CAMADAS; k++) {
    const u = k / (CAMADAS - 1); // 1 é a camada da frente
    const frente = k === CAMADAS - 1;
    pecas.forEach((p, n) => {
      const foco = n < 3 ? s[`f${n}`] : 1;
      const nucleo = n === 3;
      const ang = (1 - u) * (s.giro + vivo) * (nucleo ? -1.4 : 1) + p.gira * s.solto;
      const c = Math.cos(ang), d = Math.sin(ang);
      const z = (u - 1) * s.prof * (nucleo ? 0.6 : 1) + s.prof / 2 + p.sai[2] * s.solto;
      const ponto = ([x, y]) => projetar(x * c - y * d + p.sai[0] * s.solto, x * d + y * c + p.sai[1] * s.solto, z);
      ctx.strokeStyle = `rgb(${p.cor})`;
      ctx.globalAlpha = s.alfa * foco * (frente ? 1 : 0.1 + 0.4 * u * u);
      ctx.lineWidth = frente ? traco : 1.1;
      ctx.beginPath();
      for (const q of p.pts) ctx.lineTo(...ponto(q));
      ctx.stroke();
      if (frente) {
        ctx.fillStyle = `rgb(${nucleo ? TURQUESA : p.cor})`;
        ctx.beginPath();
        ctx.arc(...ponto(p.no), raio * ((nucleo ? 4.5 : 4) / 42), 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
}

function girarRotulos() {
  const s = cenas.orbita;
  rotulos.forEach((li, i) => {
    const a = (i / rotulos.length) * Math.PI * 2 + tempo * 0.1 + scrollY * 0.0008;
    const perto = (Math.sin(a) + 1) / 2;
    const x = s.x * L + Math.cos(a) * L * 0.34;
    const y = s.y * A + Math.sin(a) * A * 0.2;
    li.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.78 + perto * 0.34})`;
    li.style.zIndex = Math.round(perto * 10);
  });
}

function quadro(agora) {
  const dt = Math.min(0.05, (agora - antes) / 1000);
  antes = agora;
  const y = scrollY;
  if (secaoLateral?.classList.contains('ativa')) {
    const p = Math.min(1, Math.max(0, (y - (secaoLateral.offsetTop)) / percurso));
    // Cada painel descansa no lugar antes de ceder a vez ao próximo.
    const passo = p * (trilho.children.length - 1), n = Math.floor(passo);
    const f = Math.min(1, Math.max(0, (passo - n - 0.22) / 0.56));
    trilho.style.transform = `translate3d(${-(n + f * f * (3 - 2 * f)) * trilho.clientWidth}px, 0, 0)`;
  }
  // Fora das cenas (folhas claras cobrindo a tela) nada é desenhado.
  if (faixas.some(([a, b]) => b > y && a < y + innerHeight)) {
    const segurando = orbita?.matches(':hover, :focus-within');
    if (!parado && !segurando) tempo += dt;
    const meta = alvo(y), k = 1 - Math.exp(-dt * 5);
    for (const c in atual) atual[c] += (meta[c] - atual[c]) * k;
    sobra = Math.max(0, y - ancoras.at(-1)[0]);
    desenhar(atual);
    if (document.documentElement.classList.contains('em-orbita') && atual.anel > 0.01) girarRotulos();
  }
  requestAnimationFrame(quadro);
}

medir();
document.documentElement.classList.add('com-nexo');
if (reduzido) {
  // Sem movimento: o símbolo aparece montado no topo e rola junto com a página.
  const fixo = () => { medir(); desenhar(cena(nomeInicial)); };
  fixo();
  addEventListener('resize', fixo);
} else {
  atual = { ...cena(nomeInicial), solto: 1.6, giro: 2.6, alfa: 0 };
  new ResizeObserver(medir).observe(document.body);
  addEventListener('resize', medir);
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !parado) mouse = [e.clientX / L - 0.5, e.clientY / A - 0.5]; }, { passive: true });
  // Quem navega por teclado chega ao painel certo da seção lateral.
  trilho?.addEventListener('focusin', (e) => {
    if (!secaoLateral.classList.contains('ativa')) return;
    const n = [...trilho.children].indexOf(e.target.closest('article'));
    secaoLateral.querySelector('.janela').scrollLeft = 0;
    if (e.target.matches(':focus-visible')) scrollTo({ top: secaoLateral.offsetTop + (percurso * n) / (trilho.children.length - 1), behavior: 'instant' });
  });
  pausa.hidden = false;
  pausa.addEventListener('click', () => {
    parado = !parado;
    pausa.classList.toggle('pausado', parado);
    pausa.setAttribute('aria-label', parado ? pausa.dataset.retomar : pausa.dataset.pausar);
  });
  requestAnimationFrame((t) => { antes = t; quadro(t); });
}

// Menus do cabeçalho fecham com Esc ou clique fora.
const fecharMenus = (menos) => document.querySelectorAll('.cabecalho details[open]').forEach((d) => { if (!menos || !d.contains(menos)) d.open = false; });
addEventListener('click', (e) => fecharMenus(e.target));
addEventListener('keydown', (e) => {
  const aberto = document.querySelector('.cabecalho details[open]');
  if (e.key !== 'Escape' || !aberto) return;
  fecharMenus();
  aberto.querySelector('summary').focus();
});
