// montar.mjs — junta textos/*.json em app/textos.js e grava o exemplo de cada idioma em exemplo/. Rode depois de mexer em textos/.
import { readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url), le = f => JSON.parse(readFileSync(new URL(f, raiz), 'utf8'));
export const juntos = () => '/* gerado por testes/montar.mjs a partir de textos/*.json; não editar aqui */\nwindow.TEXTOS = ' + JSON.stringify({ pt: le('textos/pt.json'), en: le('textos/en.json'), es: le('textos/es.json') }) + ';\n';
export const exemplo = l => JSON.stringify(le('textos/' + l + '.json').exemplo, null, 1) + '\n';
export const arquivo = l => 'exemplo/semana' + (l === 'pt' ? '' : '.' + l) + '.json';
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  writeFileSync(new URL('app/textos.js', raiz), juntos());
  for (const l of ['pt', 'en', 'es']) writeFileSync(new URL(arquivo(l), raiz), exemplo(l));
  console.log('ok: app/textos.js e exemplo/ (pt, en, es)');
}
