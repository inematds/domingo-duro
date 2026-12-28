import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdtempSync, readdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { juntos, exemplo, arquivo } from './montar.mjs';
const M = createRequire(import.meta.url)('../app/motor.js');
const raiz = fileURLToPath(new URL('../', import.meta.url));
const T = Object.fromEntries(['pt', 'en', 'es'].map(l => [l, JSON.parse(readFileSync(join(raiz, 'textos', l + '.json'), 'utf8'))]));
const novo = () => M.normaliza(structuredClone(T.pt.exemplo));
const faltas = p => M.conferir(p).filter(x => x.nivel === 'falta').map(x => x.cod);
const cli = (...a) => spawnSync(process.execPath, [join(raiz, 'conferir.mjs'), ...a], { encoding: 'utf8' });

test('a semana é sempre a próxima segunda, e hoje quando hoje é segunda', () => {
  assert.equal(M.proximaSegunda(new Date(2027, 0, 3)), '2027-01-04');   // domingo
  assert.equal(M.proximaSegunda(new Date(2027, 0, 4)), '2027-01-04');   // segunda
  assert.equal(M.proximaSegunda(new Date(2027, 0, 5)), '2027-01-11');   // terça
  assert.equal(M.segundaDe('2027-01-10'), '2027-01-04');                // domingo pertence à semana que passou
  assert.equal(M.segundaDe('2027-02-30'), '');
  assert.equal(M.somaDias('2026-12-28', 7), '2027-01-04');
});
test('o exemplo está completo nos três idiomas', () => {
  for (const l of ['pt', 'en', 'es']) assert.deepEqual(M.conferir(M.normaliza(T[l].exemplo)), [], l);
});
test('plano vazio diz tudo o que falta', () => {
  assert.deepEqual(faltas(M.vazio(new Date(2027, 0, 3))), ['semFim', 'semEquipe', 'semTarefa', 'semPlanoB', 'semParada', 'semFolga']);
});
test('cada pessoa precisa de tarefa no dia em que começa', () => {
  const p = novo(); p.tarefas = p.tarefas.filter(t => !(t.quem === 'Ana' && t.dia === 'seg'));
  const x = M.conferir(p); assert.deepEqual(x.map(y => [y.cod, y.nome]), [['pessoaSemInicio', 'Ana']]);
  const b = novo(); b.equipe[2].comeca = 'seg'; assert.deepEqual(faltas(b), ['pessoaSemInicio']);
});
test('tarefa sem orientação, sem fim, sem dono, sem dia ou sem horas não passa', () => {
  for (const [campo, cod] of [['comece', 'tarefaSemComeco'], ['pronto', 'tarefaSemPronto'], ['oque', 'tarefaSemOque']]) {
    const p = novo(); p.tarefas[3][campo] = '  '; assert.deepEqual(faltas(p), [cod], campo);
  }
  const d = novo(); d.tarefas[3].dia = ''; assert.deepEqual(faltas(d), ['tarefaSemDia']);
  const h = novo(); h.tarefas[3].horas = 0; assert.deepEqual(faltas(h), ['tarefaSemHoras']);
  const q = novo(); q.tarefas[3].quem = ''; assert.deepEqual(faltas(q), ['tarefaSemQuem']);
  const f = novo(); f.tarefas[3].quem = 'Zeca'; assert.deepEqual(faltas(f), ['tarefaDeFora']);
});
test('horas: estourou é falta, acima de 80% é aviso, no limite dos 80% passa', () => {
  const p = novo(); p.equipe[1].horas = 5; assert.deepEqual(faltas(p), ['pessoaCheia']);
  p.equipe[1].horas = 7; assert.deepEqual(M.conferir(p).map(x => [x.nivel, x.cod]), [['aviso', 'pessoaApertada']]); assert.ok(M.pronto(p));
  p.equipe[1].horas = 7.5; assert.deepEqual(M.conferir(p), []);
});
test('no máximo três resultados, plano B com as duas metades, parada e folga', () => {
  const p = novo(); p.fim = ['a', 'b', 'c', 'd']; assert.deepEqual(faltas(p), ['fimDemais']);
  const b = novo(); b.seErrado = [{ se: 'chover', entao: '' }]; assert.deepEqual(faltas(b), ['semPlanoB']);
  const d = novo(); d.paro = ''; d.folga = ' '; assert.deepEqual(faltas(d), ['semParada', 'semFolga']);
});
test('o que vem da IA é arrumado sem inventar', () => {
  const p = M.normaliza({ semana: '2027-01-06', equipe: [{ nome: ' José ', horas: '7,5' }], tarefas: [{ dia: 'Terça-feira', quem: 'jose', horas: '2.5', oque: 'x' }, null], fim: 'errado', espera: [null, {}, 'ok'] });
  assert.equal(p.semana, '2027-01-04'); assert.deepEqual(p.equipe, [{ nome: 'José', horas: 7.5, comeca: 'seg', fora: false }]);
  assert.equal(p.tarefas[0].quem, 'José'); assert.equal(p.tarefas[0].dia, 'ter'); assert.equal(p.tarefas[0].horas, 2.5); assert.equal(p.tarefas[0].pronto, '');
  assert.deepEqual(p.fim, []); assert.deepEqual(p.espera, ['ok']);
  for (const ruim of [null, [], 'x', 3, {}, { outra: 1 }]) assert.throws(() => M.normaliza(ruim));
  assert.deepEqual(faltas(M.normaliza({ equipe: [{ nome: 'Ana', horas: 3 }, { nome: 'ANA', horas: 3 }], tarefas: [] })).filter(x => x === 'pessoaRepetida').length, 1);
});
test('a mensagem de segunda traz só o que é da pessoa, com orientação e plano B', () => {
  const m = M.mensagem(novo(), 'Ana', T.pt);
  for (const s of ['Bom dia, Ana!', '4 de janeiro', '10 de janeiro', 'SEGUNDA', 'Confirmar as encomendas da semana (2 h)', 'Comece por: a encomenda de data mais próxima', 'Está pronto quando: cada cliente respondeu com dia e hora', 'QUARTA', 'Total: 6 h das suas 30 h.', 'o Bruno faltar →']) assert.ok(m.includes(s), s);
  assert.ok(!m.includes('Assar as bases') && !m.includes('Fechar o preço'));
  assert.ok(m.indexOf('SEGUNDA') < m.indexOf('QUARTA'));
});
test('alguém faltou: sugere quem tem horas, sem mudar o plano', () => {
  const p = novo(), antes = JSON.stringify(p), r = M.faltou(p, 'Bruno');
  assert.deepEqual(r.map(x => [x.tarefa.horas, x.para]), [[6, 'Ana'], [8, 'Carla']]); assert.equal(JSON.stringify(p), antes);
  p.tarefas[2].feita = true; assert.equal(M.faltou(p, 'Bruno').length, 1);
  p.equipe[0].horas = 7; p.equipe[1].horas = 6; assert.equal(M.faltou(p, 'Bruno')[0].para, '');
});
test('sugestão e plano respeitam o dia em que a pessoa começa', () => {
  const p = novo();
  assert.deepEqual(M.faltou(p, 'Ana').map(x => [x.tarefa.dia, x.para]), [['seg', 'Carla'], ['qua', 'Bruno']]);
  assert.deepEqual(M.faltou(p, 'Carla').map(x => [x.tarefa.dia, x.para]), [['seg', 'Ana'], ['sex', 'Bruno']]);
  p.tarefas[0].quem = 'Bruno'; assert.ok(faltas(p).includes('tarefaAntesDoInicio'));
});
test('tarefa adiada libera as mensagens, não gasta horas e volta no fechamento', () => {
  const p = novo(); p.equipe[2].fora = true; p.tarefas[2].quem = 'Ana'; assert.deepEqual(faltas(p), ['tarefaDeAusente']);
  p.tarefas[4].adiada = true; assert.deepEqual(faltas(p), []); assert.equal(M.cargas(p)[2].usa, 0);
  assert.ok(M.balanco(p).sobrou.some(x => x.i === 4));
  const n = M.proximaSemana(p, { sobrou: { 0: 'larga', 1: 'larga', 2: 'larga', 3: 'larga', 4: 'semana', 5: 'larga' } }).plano; assert.equal(n.tarefas[0].adiada, false); assert.equal(n.tarefas[0].quem, 'Bruno');
  const v = novo(); v.tarefas.forEach(t => { t.adiada = true; }); assert.ok(faltas(v).includes('semTarefa'));
});
test('mensagem refeita depois do dia de começar é para mandar agora', () => {
  const p = novo(), [carla, , bruno] = p.equipe;
  assert.equal(M.jaPassou(p, carla, new Date(2027, 0, 3)), false); assert.equal(M.jaPassou(p, carla, new Date(2027, 0, 4, 23)), false);
  assert.equal(M.jaPassou(p, carla, new Date(2027, 0, 5)), true); assert.equal(M.jaPassou(p, bruno, new Date(2027, 0, 5)), false); assert.equal(M.jaPassou(p, bruno, new Date(2027, 0, 6)), true);
  assert.equal(M.terminou(p, new Date(2027, 0, 10, 23)), false); assert.equal(M.terminou(p, new Date(2027, 0, 11)), true);
});
test('quem está fora não trava o plano, não recebe mensagem nem tarefa', () => {
  const p = novo(); p.equipe[2].fora = true;
  assert.deepEqual(faltas(p), ['tarefaDeAusente', 'tarefaDeAusente']);
  M.faltou(p, 'Bruno').forEach(x => { p.tarefas[x.i].quem = x.para; });
  assert.deepEqual(faltas(p), []); assert.deepEqual(M.recebem(p).map(e => e.nome), ['Carla', 'Ana']);
  p.equipe[1].fora = true; assert.ok(M.faltou(p, 'Carla').every(x => x.para === ''));
  assert.ok(M.proximaSemana(p, {}).plano.equipe.every(e => !e.fora));
});
test('mensagem mandada no meio da semana não repete o que já ficou pronto', () => {
  const p = novo(); p.tarefas[1].feita = true; const m = M.mensagem(p, 'Ana', T.pt);
  assert.ok(!m.includes('Confirmar as encomendas') && m.includes('Total: 4 h das suas 30 h.'));
});
test('fim da semana: nada passa sem decisão', () => {
  const p = novo(); p.tarefas[0].feita = p.tarefas[1].feita = p.tarefas[2].feita = true; p.apareceu = ['bolo de casamento'];
  assert.deepEqual([M.balanco(p).feitas, M.balanco(p).total], [3, 6]);
  assert.equal(M.proximaSemana(p, {}).faltam.length, 4);
  const r = M.proximaSemana(p, { sobrou: { 3: 'semana', 4: 'espera', 5: 'larga' }, apareceu: { 0: 'tarefa' } });
  assert.deepEqual(r.faltam, []); assert.equal(r.plano.semana, '2027-01-11'); assert.deepEqual(r.plano.fim, []);
  assert.deepEqual(r.plano.tarefas.map(t => t.oque), ['Trocar os preços na vitrine e no WhatsApp', 'bolo de casamento']);
  assert.deepEqual(r.plano.espera, ['Trocar as fotos do site', 'Montar e decorar as encomendas de sexta']);
  assert.ok(!M.pronto(r.plano)); assert.equal(p.tarefas.length, 6);
});
test('os três idiomas têm as mesmas chaves e todo recado tem texto', () => {
  const ch = (o, b = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' ? ch(v, b + k + '.') : [b + k]);
  assert.deepEqual(ch(T.en), ch(T.pt)); assert.deepEqual(ch(T.es), ch(T.pt));
  const cods = [...readFileSync(join(raiz, 'app/motor.js'), 'utf8').matchAll(/(?:falta|aviso)\('(\w+)'/g)].map(m => m[1]);
  assert.deepEqual([...new Set(cods)].sort(), Object.keys(T.pt.conferir).sort());
});
test('os arquivos gerados estão em dia', () => {
  assert.equal(readFileSync(join(raiz, 'app/textos.js'), 'utf8'), juntos());
  for (const l of ['pt', 'en', 'es']) assert.equal(readFileSync(join(raiz, arquivo(l)), 'utf8'), exemplo(l), l);
});
test('terminal: grava uma mensagem por pessoa; plano incompleto não grava nada', () => {
  const d = mkdtempSync(join(tmpdir(), 'dd-')), ok = cli(join(raiz, 'exemplo/semana.json'), '--fichas', join(d, 'f'));
  assert.equal(ok.status, 0, ok.stderr); assert.deepEqual(readdirSync(join(d, 'f')).sort(), ['2027-01-04-ana.txt', '2027-01-04-bruno.txt', '2027-01-04-carla.txt']);
  const p = novo(); p.tarefas[1].pronto = ''; writeFileSync(join(d, 'p.json'), JSON.stringify(p));
  const r = cli(join(d, 'p.json'), '--fichas', join(d, 'g')); assert.equal(r.status, 1); assert.match(r.stdout, /Como a pessoa sabe que/); assert.ok(!existsSync(join(d, 'g')));
  assert.equal(cli(join(d, 'nada.json')).status, 2); writeFileSync(join(d, 'x.json'), '{"a":1}'); assert.equal(cli(join(d, 'x.json')).status, 2); assert.equal(cli().status, 2);
  assert.match(cli(join(d, 'p.json'), '--idioma', 'en').stdout, /1/);
});
