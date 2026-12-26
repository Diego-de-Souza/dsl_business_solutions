import { classificar } from './classificar.js';

const demo = document.getElementById('demo');
const d = JSON.parse(demo.dataset.textos);
const campo = demo.querySelector('textarea');
const erro = demo.querySelector('.erro');
const passos = [...demo.querySelectorAll('.fluxo li')];
const parado = matchMedia('(prefers-reduced-motion: reduce)');
let vez = 0;

async function processar() {
  const texto = campo.value.trim();
  erro.textContent = texto ? '' : d.vazio;
  if (!texto) return campo.focus();
  const r = classificar(texto, d);
  const saidas = [
    `${texto.length} ${d.recebida}`,
    `${r.assunto}, ${d.prioridade[r.prioridade]}. ${r.achados.length ? `${d.motivo} ${r.achados.join(', ')}.` : d.semMotivo}`,
    r.setor,
    r.resposta,
  ];
  const minha = ++vez; // um novo envio cancela a sequência anterior
  passos.forEach((p) => { p.classList.remove('feito'); p.querySelector('p').textContent = ''; });
  for (const [i, p] of passos.entries()) {
    if (!parado.matches) await new Promise((ok) => setTimeout(ok, i ? 420 : 120));
    if (minha !== vez) return;
    p.querySelector('p').textContent = saidas[i];
    p.classList.add('feito');
  }
}

demo.querySelector('form').addEventListener('submit', (ev) => { ev.preventDefault(); processar(); });
demo.querySelectorAll('.exemplo').forEach((b) => b.addEventListener('click', () => { campo.value = b.textContent; processar(); }));
processar();
