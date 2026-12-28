// montar.mjs — junta textos/*.json em app/textos.js e grava exemplo/semana.json. Rode depois de mexer em textos/.
import { readFileSync, writeFileSync } from 'node:fs';
const raiz = new URL('../', import.meta.url), le = f => JSON.parse(readFileSync(new URL(f, raiz), 'utf8'));
export const juntos = () => '/* gerado por testes/montar.mjs a partir de textos/*.json; não editar aqui */\nwindow.TEXTOS = ' + JSON.stringify({ pt: le('textos/pt.json'), en: le('textos/en.json'), es: le('textos/es.json') }) + ';\n';
export const exemplo = () => JSON.stringify(le('textos/pt.json').exemplo, null, 1) + '\n';
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  writeFileSync(new URL('app/textos.js', raiz), juntos());
  writeFileSync(new URL('exemplo/semana.json', raiz), exemplo());
  console.log('ok: app/textos.js e exemplo/semana.json');
}
