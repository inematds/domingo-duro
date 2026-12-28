/* pagina.js — a tela do planejador. As regras ficam em motor.js e os textos em textos.js. Nada é enviado para fora. */
(function () {
  'use strict';
  const M = window.Motor, CHAVE = 'domingo-duro-v1', $ = id => document.getElementById(id);
  const guarda = { le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, poe(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, tira(k) { try { localStorage.removeItem(k); } catch (e) { /* sem armazenamento */ } } };
  const pedida = new URLSearchParams(location.search).get('l');
  const L = window.TEXTOS[pedida] ? pedida : 'pt', T = window.TEXTOS[L], U = T.ui;
  let meu = lerMeu(), exemplo = false, p = meu, aba = 'domingo', escolhas = { sobrou: {}, apareceu: {} }, ausente = '';

  function lerMeu() { try { return M.normaliza(JSON.parse(guarda.le(CHAVE))); } catch (e) { return M.vazio(); } }
  const temAlgo = x => !!(x.fim.length || x.equipe.length || x.tarefas.length || x.espera.length || x.seErrado.length);
  function salva() { if (exemplo) return; meu = p; if (!guarda.poe(CHAVE, JSON.stringify(p))) diz(U.naoSalvou); }
  function diz(s) { $('dito').textContent = s || ''; }

  /* cria um elemento; texto sempre entra como texto, nunca como HTML */
  function h(tag, at, ...filhos) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(at || {})) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked') e[k] = v;
      else if (v !== false && v !== null && v !== undefined) e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...filhos.flat().filter(x => x !== null && x !== undefined && x !== false));
    return e;
  }
  const bt = (txt, fn, cls) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: fn }, txt);
  const num = n => M.numero(n, T);
  const campo = (rotulo, valor, fn, at) => h('label', {}, rotulo, h('input', Object.assign({ value: valor, 'aria-label': rotulo, oninput: e => { fn(e.target.value); mexeu(); } }, at)));
  const escolha = (rotulo, valor, ops, fn, cls) => { const s = h('select', { class: cls, 'aria-label': rotulo, onchange: e => { fn(e.target.value); mexeu(); } }, ops.map(([v, t]) => h('option', { value: v }, t))); s.value = valor; return h('label', {}, rotulo, s); };
  const tira = (nome, fn) => h('button', { type: 'button', class: 'x', 'aria-label': U.apagar + (nome ? ': ' + nome : ''), title: U.apagar, onclick: () => { fn(); salva(); desenha(); } }, '×');
  function mexeu() { salva(); painel(); }
  function soma(fn, foco) { fn(); salva(); desenha(); const x = document.querySelectorAll(foco); if (x.length) x[x.length - 1].focus(); }
  const bloco = (t, s, ...f) => h('section', { class: 'bl' }, h('h2', {}, t), h('p', { class: 'sub' }, s), ...f);
  const dias = () => M.DIAS.map(d => [d, T.dias[d]]);

  const pessoas = () => [['', U.escolha], ...p.equipe.filter(e => M.txt(e.nome)).map(e => [e.nome, e.nome])];
  /* mudou um nome: troca só as opções de "Quem", sem redesenhar a tela (quem digita não perde o campo) */
  function nomes() { const vivas = p.tarefas.filter(t => !t.adiada); document.querySelectorAll('.f-quem').forEach((s, i) => { s.replaceChildren(...pessoas().map(([v, t]) => h('option', { value: v }, t))); s.value = vivas[i].quem; }); }

  function telaDomingo() {
    if (!p.fim.length) p.fim.push('');
    const lista = (chave, rotulo, ph, cls) => p[chave].map((v, i) => h('div', { class: 'item i1' }, h('input', { class: cls, value: v, placeholder: ph, 'aria-label': rotulo + ' ' + (i + 1), oninput: e => { p[chave][i] = e.target.value; mexeu(); } }), tira(v, () => p[chave].splice(i, 1))));
    const esq = h('div', {},
      bloco(M.troca(U.semanaDe, { de: M.dataCurta(p.semana, T), ate: M.dataCurta(M.somaDias(p.semana, 6), T) }), '', h('label', { style: 'max-width:230px' }, U.mudarSemana, h('input', { type: 'date', value: p.semana, onchange: e => { const s = M.segundaDe(e.target.value); if (s) p.semana = s; salva(); desenha(); } }))),
      bloco(U.fimT, U.fimS, lista('fim', U.fimT, U.fimP, 'f-fim'), p.fim.length < M.MAX_FIM && bt(U.maisFim, () => soma(() => p.fim.push(''), '.f-fim'), 'g p')),
      bloco(U.eqT, U.eqS, p.equipe.map((e, i) => h('div', { class: 'item i3' },
        campo(U.nome, e.nome, v => { const antes = e.nome; e.nome = v.trim(); if (antes) p.tarefas.forEach(t => { if (t.quem === antes) t.quem = e.nome; }); nomes(); }, { class: 'f-nome' }),
        campo(U.horasSemana, e.horas || '', v => { e.horas = M.horas(v); }, { type: 'number', min: 0, max: 168, step: 0.5, inputmode: 'decimal' }),
        escolha(U.comeca, e.comeca, dias(), v => { e.comeca = v; }), tira(e.nome, () => p.equipe.splice(i, 1)),
        e.fora && h('p', { class: 'nota lin', style: 'grid-column:1/-1;margin:0' }, M.troca(U.estaFora, { nome: e.nome }), bt(U.voltou, () => { e.fora = false; salva(); desenha(); }, 'g p')))),
        bt(U.maisPessoa, () => soma(() => p.equipe.push({ nome: '', horas: 0, comeca: 'seg', fora: false }), '.f-nome'), 'g p')),
      bloco(U.taT, U.taS, p.tarefas.map((t, i) => t.adiada ? h('div', { class: 'tar lin' }, h('span', { style: 'flex:1 1 220px;min-width:0' }, h('b', {}, t.oque), h('br'), U.adiada), bt(U.trazerDeVolta, () => { t.adiada = false; salva(); desenha(); }, 'g p')) : h('div', { class: 'tar' },
        h('div', { class: 'l1' }, campo((i + 1) + '. ' + U.oque, t.oque, v => { t.oque = v; }, { class: 'f-tar' }), tira(t.oque, () => { p.tarefas.splice(i, 1); escolhas.sobrou = {}; })),
        h('div', { class: 'l2' }, escolha(U.quem, t.quem, pessoas(), v => { t.quem = v; }, 'f-quem'), escolha(U.dia, t.dia, [['', U.escolha], ...dias()], v => { t.dia = v; }), campo(U.horas, t.horas || '', v => { t.horas = M.horas(v); }, { type: 'number', min: 0, step: 0.5, inputmode: 'decimal' })),
        h('div', { class: 'l3' }, campo(U.comecePor, t.comece, v => { t.comece = v; }), campo(U.prontoQuando, t.pronto, v => { t.pronto = v; })))),
        bt(U.maisTarefa, () => soma(() => p.tarefas.push({ dia: '', quem: p.equipe.length === 1 ? p.equipe[0].nome : '', horas: 0, oque: '', comece: '', pronto: '', feita: false, adiada: false }), '.f-tar'), 'g p')),
      bloco(U.erT, U.erS, p.seErrado.map((x, i) => h('div', { class: 'item i2' }, campo(U.se, x.se, v => { x.se = v; }, { class: 'f-err' }), campo(U.entao, x.entao, v => { x.entao = v; }), tira(x.se, () => p.seErrado.splice(i, 1)))), bt(U.maisErrado, () => soma(() => p.seErrado.push({ se: '', entao: '' }), '.f-err'), 'g p')),
      bloco(U.esT, U.esS, lista('espera', U.esT, U.esP, 'f-esp'), bt(U.maisEspera, () => soma(() => p.espera.push(''), '.f-esp'), 'g p')),
      bloco(U.deT, U.deS, h('div', { class: 'item i2', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));border:0' }, campo(U.paro, p.paro, v => { p.paro = v; }, { type: 'time' }), campo(U.folga, p.folga, v => { p.folga = v; }, { placeholder: U.folgaP }))));
    return h('div', { class: 'grade' }, h('div', {}, esq, h('button', { type: 'button', class: 'atalho', id: 'atalho', onclick: () => $('painel').scrollIntoView() })), h('aside', { class: 'lado', id: 'painel' }));
  }

  function painel() {
    const o = $('painel'); if (!o) return;
    const r = M.conferir(p), f = r.filter(x => x.nivel === 'falta'), a = r.filter(x => x.nivel === 'aviso'), MAX = 6;
    const n = f.length === 1 ? U.falta1 : M.troca(U.faltaN, { n: f.length }); $('atalho').textContent = (f.length ? n : '✓ ' + U.tudoCerto) + ' ↓';
    o.replaceChildren(...[
      h('h2', {}, f.length ? U.faltaT : U.tudoCerto),
      f.length ? h('p', { class: 'nota', style: 'margin:0' }, n) : h('p', { class: 'certo', style: 'margin:0' }, '✓ ' + U.tudoCertoS),
      h('ul', {}, f.slice(0, MAX).map(x => h('li', { class: 'falta' }, M.recado(x, T))), f.length > MAX && h('li', {}, M.troca(U.verTudo, { n: f.length - MAX })), a.map(x => h('li', { class: 'aviso' }, U.avisoT + ': ' + M.recado(x, T)))),
      p.equipe.some(e => M.txt(e.nome)) && h('div', { style: 'margin-top:18px' }, h('h2', {}, U.carga), M.cargas(p).filter(c => c.nome).map(c => h('div', { class: 'barra' }, h('div', {}, h('span', {}, c.nome), h('span', {}, M.troca(U.de, { usa: num(c.usa), tem: num(c.tem) }))), h('div', { class: 'trilho' + (c.usa > c.tem ? ' cheia' : '') }, h('i', { style: 'width:' + (c.tem ? Math.min(100, c.usa / c.tem * 100) : c.usa ? 100 : 0) + '%' }))))),
      !f.length && bt(U.irSegunda, () => vai('segunda'))].filter(Boolean));
  }

  function telaSegunda() {
    const f = M.conferir(p).filter(x => x.nivel === 'falta');
    if (f.length) return h('div', { class: 'lado', style: 'position:static;max-height:none;max-width:680px' }, h('h2', {}, U.seFalta), h('ul', {}, f.map(x => h('li', { class: 'falta' }, M.recado(x, T)))), bt(U.voltarDomingo, () => vai('domingo')));
    return h('div', {}, h('div', { class: 'nao-imprime' }, h('h2', {}, U.seT), h('p', { class: 'sub' }, U.seS), h('p', {}, bt(U.imprimir, () => window.print(), 'g'))),
      h('div', { class: 'fichas' }, M.recebem(p).map(e => {
        const m = M.mensagem(p, e.nome, T), pre = h('pre', {}, m), b = bt(U.copiar, async () => {
          try { await navigator.clipboard.writeText(m); b.textContent = '✓ ' + U.copiado; } catch (err) { const s = getSelection(); s.selectAllChildren(pre); b.textContent = U.copieMao; }
          setTimeout(() => { b.textContent = U.copiar; }, 2500);
        });
        return h('article', { class: 'fic' }, h('h3', {}, e.nome), h('p', { class: 'nota nao-imprime', style: 'margin:-6px 0 12px' }, M.terminou(p, new Date()) ? U.semanaAcabou : M.jaPassou(p, e, new Date()) ? U.mandeAgora : M.troca(U.mandeNa, { dia: T.dias[e.comeca] })), pre, b);
      })));
  }

  function telaDurante() {
    const t = p.tarefas.map((x, i) => ({ x, i })).filter(o => M.txt(o.x.oque) && !o.x.adiada).sort((a, b) => (M.DIAS.indexOf(a.x.dia) + 8) % 8 - (M.DIAS.indexOf(b.x.dia) + 8) % 8);
    const nomes = p.equipe.map(e => e.nome).filter(Boolean); if (!nomes.includes(ausente)) ausente = '';
    const casos = p.seErrado.filter(x => M.txt(x.se) && M.txt(x.entao));
    return h('div', { style: 'max-width:760px' },
      bloco(U.duT, U.duS, t.length ? t.map(o => { const c = h('input', { type: 'checkbox', checked: o.x.feita, onchange: e => { o.x.feita = e.target.checked; linha.classList.toggle('ok', o.x.feita); salva(); if (ausente) falta(); } }); const linha = h('label', { class: 'mar' + (o.x.feita ? ' ok' : '') }, c, h('span', {}, h('b', {}, o.x.oque), h('small', {}, [T.dias[o.x.dia], o.x.quem].filter(Boolean).join(' · ')), h('small', {}, o.x.pronto && U.prontoQuando + ': ' + o.x.pronto))); return linha; }) : h('p', { class: 'nota' }, U.duVazio)),
      nomes.length > 0 && bloco(U.faT, U.faS, h('select', { id: 'ausente', style: 'max-width:300px', 'aria-label': U.faT, onchange: e => { ausente = e.target.value; falta(); } }, h('option', { value: '' }, U.escolha), nomes.map(n => h('option', { value: n, selected: n === ausente }, n))), h('div', { id: 'faltou', 'aria-live': 'polite' })),
      casos.length > 0 && bloco(U.casos, '', h('ul', {}, casos.map(x => h('li', {}, x.se + ' → ' + x.entao)))),
      bloco(U.apT, U.apS, p.apareceu.map((v, i) => h('div', { class: 'item i1' }, h('input', { class: 'f-apa', value: v, placeholder: U.apP, 'aria-label': U.apareceuT + ' ' + (i + 1), oninput: e => { p.apareceu[i] = e.target.value; salva(); } }), tira(v, () => { p.apareceu.splice(i, 1); escolhas.apareceu = {}; }))), bt(U.maisApareceu, () => soma(() => p.apareceu.push(''), '.f-apa'), 'g p')));
  }
  function falta() {
    const o = $('faltou'); if (!o) return; if (!ausente) return o.replaceChildren();
    const r = M.faltou(p, ausente);
    o.replaceChildren(...(r.length ? r.map(x => h('div', { class: 'dec' }, h('p', {}, h('b', {}, x.tarefa.oque), ' (' + num(x.tarefa.horas) + ' h)'), h('p', { class: 'nota' }, x.para ? M.troca(U.faPara, { para: x.para }) : U.faNinguem), h('div', { class: 'lin' }, x.para && bt(M.troca(U.passar, { para: x.para }), () => resolve(() => { p.tarefas[x.i].quem = x.para; }), 'p'), bt(U.adiar, () => resolve(() => { p.tarefas[x.i].adiada = true; }), 'g p')))) : [h('p', { class: 'nota' }, M.troca(U.faNada, { nome: ausente })), M.pronto(p) && bt(U.irNovas, () => vai('segunda'), 'p')].filter(Boolean)));
  }
  /* decidiu uma tarefa de quem faltou: a pessoa fica marcada como fora da semana */
  function resolve(fn) { fn(); p.equipe.forEach(e => { if (e.nome === ausente) e.fora = true; }); salva(); desenha(); }

  function telaDepois() {
    const b = M.balanco(p);
    if (!b.total) return h('p', { class: 'nota' }, U.duVazio);
    const linha = (texto, grupo, i, ops) => { const bs = ops.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(escolhas[grupo][i] === v), onclick: e => { escolhas[grupo][i] = v; bs.forEach(x => x.setAttribute('aria-pressed', String(x === e.currentTarget))); $('faltaDecidir').textContent = ''; } }, t)); return h('div', { class: 'dec' }, h('p', {}, h('b', {}, texto)), h('div', { class: 'op', role: 'group', 'aria-label': texto }, bs)); };
    const apa = p.apareceu.map((v, i) => [v, i]).filter(x => M.txt(x[0]));
    return h('div', { style: 'max-width:760px' }, h('h2', { style: 'font-size:1.8rem' }, M.troca(U.fsT, { feitas: b.feitas, total: b.total })), h('p', { class: 'sub' }, U.fsS),
      h('section', { class: 'bl' }, h('h2', {}, U.sobrou), b.sobrou.length ? b.sobrou.map(x => linha(x.t.oque, 'sobrou', x.i, [['semana', U.opSemana], ['espera', U.opEspera], ['larga', U.opLarga]])) : h('p', { class: 'nota' }, U.semSobra)),
      apa.length > 0 && h('section', { class: 'bl' }, h('h2', {}, U.apareceuT), apa.map(([v, i]) => linha(v, 'apareceu', i, [['tarefa', U.opTarefa], ['espera', U.opEspera], ['larga', U.opLarga]]))),
      h('p', { id: 'faltaDecidir', class: 'erro', role: 'alert' }),
      bt(U.abrir, () => { const r = M.proximaSemana(p, escolhas); if (r.faltam.length) { $('faltaDecidir').textContent = M.troca(U.abrirFalta, { n: r.faltam.join(' · ') }); return; } p = r.plano; escolhas = { sobrou: {}, apareceu: {} }; ausente = ''; salva(); vai('domingo'); diz(U.abriu); }));
  }

  function abre(plano) { p = plano; exemplo = false; escolhas = { sobrou: {}, apareceu: {} }; ausente = ''; salva(); vai('domingo'); }
  function pergunta(onde, texto, sim, nao, fn) { onde.replaceChildren(h('p', {}, texto), h('div', { class: 'lin' }, bt(sim, fn), bt(nao, () => onde.replaceChildren(), 'g'))); onde.querySelector('button').focus(); }
  /* troca o plano só com o sim, quando já existe um escrito */
  function troca(onde, plano, msg) { const faz = () => { onde.replaceChildren(); abre(plano); diz(msg); }; if (temAlgo(meu) && (meu.equipe.length || meu.tarefas.length || meu.fim.some(M.txt))) pergunta(onde, U.trocarCerteza, U.simTrocar, U.naoTrocar, faz); else faz(); }
  function doTexto(s, onde) { let n; try { const a = s.indexOf('{'), b = s.lastIndexOf('}'); n = M.normaliza(JSON.parse(s.slice(a, b + 1))); } catch (e) { onde.replaceChildren(h('p', { class: 'erro' }, U.ruim)); return; } troca(onde, n, U.trazido); }

  function arquivo() {
    const area = h('textarea', { rows: 4 }), onde = h('div', { 'aria-live': 'polite', style: 'margin-top:12px' });
    const esc = h('input', { type: 'file', accept: '.json,application/json,text/plain', hidden: true, onchange: async e => { const f = e.target.files[0]; if (f) doTexto(await f.text(), onde); e.target.value = ''; } });
    $('arq').replaceChildren(h('summary', {}, U.arT), h('p', { class: 'sub' }, U.arS),
      h('div', { class: 'lin' }, bt(U.baixar, () => { const u = URL.createObjectURL(new Blob([JSON.stringify(p, null, 1)], { type: 'application/json' })); const a = h('a', { href: u, download: 'domingo-duro-' + p.semana + '.json' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); }, 'g'), bt(U.trazer, () => esc.click(), 'g'), esc),
      h('label', { style: 'margin-top:16px;max-width:680px' }, U.colar, area), h('p', { style: 'margin:10px 0 0' }, bt(U.usarColado, () => doTexto(area.value, onde), 'g')),
      onde, !exemplo && h('p', { style: 'margin:22px 0 0' }, bt(U.limpar, () => pergunta(onde, U.limparCerteza, U.simApagar, U.nao, () => { guarda.tira(CHAVE); meu = M.vazio(); onde.replaceChildren(); abre(meu); }), 'g p')));
  }
  function faixa() {
    const onde = h('div', { style: 'margin-top:10px' });
    $('faixa').replaceChildren(...(exemplo ? [h('div', { class: 'faixa' }, h('p', {}, U.exemploAviso), h('div', { class: 'lin' }, bt(U.voltarMeu, () => { exemplo = false; p = meu; escolhas = { sobrou: {}, apareceu: {} }; vai('domingo'); }, 'p'), bt(U.usarExemplo, () => troca(onde, M.normaliza(JSON.parse(JSON.stringify(p))), ''), 'g p')), onde)] : []));
    $('abreBt').replaceChildren(...(exemplo ? [] : [bt(U.verExemplo, () => { exemplo = true; p = M.normaliza(Object.assign({}, JSON.parse(JSON.stringify(T.exemplo)), { semana: M.proximaSegunda(new Date()) })); escolhas = { sobrou: {}, apareceu: {} }; vai('domingo'); }, 'g')]));
  }

  const ABAS = [['domingo', U.abaDomingo, telaDomingo], ['segunda', U.abaSegunda, telaSegunda], ['durante', U.abaDurante, telaDurante], ['depois', U.abaDepois, telaDepois]];
  function desenha() {
    $('abas').replaceChildren(...ABAS.map(([id, t]) => h('button', { type: 'button', role: 'tab', class: 'aba', id: 'aba-' + id, 'aria-controls': 'tela', 'aria-selected': String(id === aba), tabindex: id === aba ? 0 : -1, onclick: () => vai(id), onkeydown: e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = ABAS[(ABAS.findIndex(x => x[0] === aba) + k + ABAS.length) % ABAS.length][0]; vai(n); $('aba-' + n).focus(); } } }, t)));
    $('tela').setAttribute('aria-labelledby', 'aba-' + aba);
    $('tela').replaceChildren(ABAS.find(x => x[0] === aba)[2]());
    faixa(); arquivo(); painel(); falta();
  }
  function vai(id) { aba = id; diz(''); desenha(); const y = document.querySelector('.abas').offsetTop; if (scrollY > y) scrollTo(0, y); }

  document.documentElement.lang = T.lang; document.title = U.titulo; document.querySelector('meta[name=description]').content = U.desc;
  for (const k of ['h1a', 'h1b', 'lead', 'rodape']) $(k).textContent = U[k];
  const guia = '../guia/' + (L === 'pt' ? '' : L + '/'); $('marca').href = guia; $('linkGuia').href = guia; $('linkGuia').textContent = U.guia;
  $('linguas').setAttribute('aria-label', U.idioma);
  $('linguas').append(...['pt', 'en', 'es'].map(l => h('a', { href: l === 'pt' ? './' : '?l=' + l, class: l === L ? 'on' : '', 'aria-current': l === L ? 'page' : null }, l.toUpperCase())));
  const tema = claro => { document.body.classList.toggle('light', claro); $('tema').textContent = claro ? '🌙' : '☀️'; };
  $('tema').setAttribute('aria-label', U.tema); tema(guarda.le('theme') === 'light');
  $('tema').addEventListener('click', () => { const c = !document.body.classList.contains('light'); tema(c); guarda.poe('theme', c ? 'light' : 'dark'); });
  if (location.hash === '#exemplo') $('abreBt').replaceChildren(), exemplo = true, p = M.normaliza(Object.assign({}, JSON.parse(JSON.stringify(T.exemplo)), { semana: M.proximaSegunda(new Date()) }));
  desenha();
})();
