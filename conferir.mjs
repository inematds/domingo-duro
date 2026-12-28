#!/usr/bin/env node
// conferir.mjs — confere um plano pelo terminal (é o que a sua IA roda) e grava a mensagem de cada pessoa.
// Uso: node conferir.mjs plano.json [--fichas pasta] [--idioma pt|en|es]
// Saída 0 = pronto para a segunda · 1 = falta alguma coisa · 2 = arquivo ou opção errada
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const M = createRequire(import.meta.url)('./app/motor.js');
const aqui = dirname(fileURLToPath(import.meta.url));
const erro = m => { console.error(m); process.exit(2); };
const a = process.argv.slice(2);
const opcao = n => { const i = a.indexOf(n); if (i < 0) return ''; const v = a[i + 1]; if (!v || v.startsWith('--')) erro('Falta o valor de ' + n); a.splice(i, 2); return v; };
const pasta = opcao('--fichas'), idioma = opcao('--idioma') || 'pt';
if (!['pt', 'en', 'es'].includes(idioma)) erro('Idioma: pt, en ou es.');
if (a.length !== 1 || a[0].startsWith('--')) erro('Uso: node conferir.mjs plano.json [--fichas pasta] [--idioma pt|en|es]');
const T = JSON.parse(readFileSync(join(aqui, 'textos', idioma + '.json'), 'utf8'));
let p;
try { p = M.normaliza(JSON.parse(readFileSync(a[0], 'utf8').replace(/^\uFEFF/, ''))); }
catch (e) { erro(e.code === 'ENOENT' ? 'Não achei o arquivo ' + a[0] : 'O arquivo não é um plano do Domingo Duro. Veja exemplo/semana.json.'); }
const r = M.conferir(p), faltas = r.filter(x => x.nivel === 'falta');
for (const x of r) console.log((x.nivel === 'falta' ? '✗ ' : '! ') + M.recado(x, T));
if (faltas.length) {
  console.log('\n' + (faltas.length === 1 ? T.ui.falta1 : M.troca(T.ui.faltaN, { n: faltas.length })));
  if (pasta) console.log('Nenhuma ficha foi gravada: complete o plano primeiro.');
  process.exit(1);
}
console.log('✓ ' + T.ui.tudoCerto);
if (pasta) {
  mkdirSync(pasta, { recursive: true });
  const usados = new Set();
  for (const e of M.recebem(p)) {
    let base = M.chave(e.nome).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pessoa', n = base, k = 2;
    while (usados.has(n)) n = base + '-' + k++;
    usados.add(n);
    const f = join(pasta, p.semana + '-' + n + '.txt');
    writeFileSync(f, M.mensagem(p, e.nome, T) + '\n');
    console.log('  ' + f);
  }
}
