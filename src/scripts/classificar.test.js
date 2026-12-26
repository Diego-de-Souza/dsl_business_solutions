import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classificar } from './classificar.js';

const ler = (l) => JSON.parse(readFileSync(new URL(`../conteudo/${l}.json`, import.meta.url)));
const d = ler('pt').demonstracoes;
const c = (m) => classificar(m, d);

// Mesmos campos e mesma quantidade de itens; só a lista de termos pode variar.
const forma = (v, k) => {
  if (k === 'termos' || k === 'urgencia') return 'termos';
  if (Array.isArray(v)) return v.map((x) => forma(x));
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((n) => [n, forma(v[n], n)]));
  return typeof v === 'string' && !v.trim() && k !== 'slug' ? 'VAZIO' : typeof v;
};

for (const l of ['pt', 'en', 'de', 'es']) {
  test(`${l}: tem todos os textos do português`, () => assert.deepEqual(forma(ler(l)), forma(ler('pt'))));
  test(`${l}: os exemplos da página vão para o setor certo`, () => {
    const t = ler(l).demonstracoes;
    const r = t.exemplos.map((e) => classificar(e, t));
    assert.deepEqual(r.map((x) => x.setor), t.regras.slice(0, 3).map((x) => x.setor));
    assert.deepEqual(r.map((x) => x.prioridade), ['alta', 'normal', 'normal']);
  });
  test(`${l}: as etapas formam SOLVE`, () => {
    assert.equal(ler(l).solve.map((e) => e.letra).join(''), 'SOLVE');
    for (const e of ler(l).solve) assert.equal(e.nome[0], e.letra);
  });
}
test('acentos, maiúsculas e plural', () => assert.equal(c('ORÇAMENTOS, por favor').setor, 'Comercial'));
test('não casa pedaço de palavra', () => assert.equal(c('Sou visitante').setor, 'Atendimento'));
test('sem termo conhecido vai para uma pessoa', () => assert.deepEqual(c('olá').achados, []));
