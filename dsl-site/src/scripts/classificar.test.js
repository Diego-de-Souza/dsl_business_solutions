import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classificar } from './classificar.js';

const d = JSON.parse(readFileSync(new URL('../conteudo/pt.json', import.meta.url))).demonstracoes;
const c = (m) => classificar(m, d);

test('os exemplos da página vão para o setor certo', () => {
  assert.deepEqual(d.exemplos.map((e) => c(e).setor), ['Recepção', 'Administrativo', 'Logística']);
  assert.equal(c(d.exemplos[0]).prioridade, 'alta');
  assert.equal(c(d.exemplos[2]).prioridade, 'normal');
});
test('acentos, maiúsculas e plural', () => assert.equal(c('ORÇAMENTOS, por favor').setor, 'Comercial'));
test('não casa pedaço de palavra', () => assert.equal(c('Sou visitante').setor, 'Atendimento'));
test('sem termo conhecido vai para uma pessoa', () => assert.deepEqual(c('olá').achados, []));
