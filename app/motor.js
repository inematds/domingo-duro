/* motor.js — as regras do Domingo Duro. Sem tela e sem internet: a página (index.html) e o conferir.mjs usam este mesmo arquivo. */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Motor = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
  const MAX_FIM = 3;        // resultados que cabem numa semana
  const MAX_PESSOAS = 60, MAX_TAREFAS = 500;
  const RESERVA = 0.8;      // acima disto a semana não aguenta imprevisto (escolha do kit, não é medida científica)

  const txt = v => (v === null || v === undefined || typeof v === 'object' ? '' : String(v)).trim();
  const lista = v => (Array.isArray(v) ? v : []);
  const horas = v => {
    const n = typeof v === 'number' ? v : parseFloat(txt(v).replace(',', '.'));
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  };
  const chave = s => txt(s).toLocaleLowerCase('pt').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const dia = v => {
    const d = chave(v).slice(0, 3);
    return DIAS.includes(d) ? d : '';
  };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const data = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(s));
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return iso(d) === m[0] ? d : null;
  };

  /* Na segunda, a semana é a que começa hoje; nos outros dias, a que começa na próxima segunda. */
  function proximaSegunda(hoje) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
    return iso(d);
  }
  function somaDias(s, n) { const d = data(s); d.setDate(d.getDate() + n); return iso(d); }
  /* Qualquer data vira a segunda-feira da semana dela. */
  function segundaDe(s) { const d = data(s); if (!d) return ''; d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); }

  function vazio(hoje) {
    return { semana: proximaSegunda(hoje || new Date()), fim: [], equipe: [], tarefas: [], seErrado: [], espera: [], apareceu: [], paro: '', folga: '' };
  }

  /* Aceita um plano vindo de arquivo ou da IA e devolve sempre o mesmo formato. Não inventa: campo que falta fica vazio. */
  function normaliza(p, hoje) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('formato');
    if (!['fim', 'equipe', 'tarefas'].some(k => Array.isArray(p[k]))) throw new Error('formato');
    const equipe = lista(p.equipe).slice(0, MAX_PESSOAS).map(x => ({ nome: txt(x && x.nome), horas: horas(x && x.horas), comeca: dia(x && x.comeca) || 'seg', fora: !!(x && x.fora === true) }));
    const dono = q => { const c = chave(q); const e = c && equipe.find(x => chave(x.nome) === c); return e ? e.nome : txt(q); };
    return {
      semana: segundaDe(p.semana) || proximaSegunda(hoje || new Date()),
      fim: lista(p.fim).map(txt).filter(Boolean),
      equipe,
      tarefas: lista(p.tarefas).slice(0, MAX_TAREFAS).map(t => {
        t = t || {};
        return { dia: dia(t.dia), quem: dono(t.quem), horas: horas(t.horas), oque: txt(t.oque), comece: txt(t.comece), pronto: txt(t.pronto), feita: t.feita === true, adiada: t.adiada === true };
      }),
      seErrado: lista(p.seErrado).map(x => ({ se: txt(x && x.se), entao: txt(x && x.entao) })).filter(x => x.se || x.entao),
      espera: lista(p.espera).map(txt).filter(Boolean),
      apareceu: lista(p.apareceu).map(txt).filter(Boolean),
      paro: txt(p.paro), folga: txt(p.folga)
    };
  }

  /* a pessoa já começou nesse dia? */
  const jaComecou = (e, d) => !dia(d) || DIAS.indexOf(dia(d)) >= DIAS.indexOf(dia(e.comeca) || 'seg');
  /* o dia de começar já passou? então a mensagem é para agora */
  const jaPassou = (p, e, hoje) => iso(hoje) > somaDias(p.semana, DIAS.indexOf(dia(e.comeca) || 'seg'));
  const terminou = (p, hoje) => iso(hoje) > somaDias(p.semana, 6);
  function cargas(p) {
    return p.equipe.map(e => {
      const usa = Math.round(p.tarefas.filter(t => !t.adiada && t.quem && t.quem === e.nome).reduce((s, t) => s + horas(t.horas), 0) * 100) / 100;
      const tem = horas(e.horas);
      return { nome: e.nome, usa, tem, livre: Math.round(Math.max(0, tem - usa) * 100) / 100 };
    });
  }

  /* "falta" impede a ficha de sair; "aviso" só alerta. n = posição na lista, começando em 1. */
  function conferir(p) {
    const r = [], falta = (cod, d) => r.push(Object.assign({ nivel: 'falta', cod }, d)), aviso = (cod, d) => r.push(Object.assign({ nivel: 'aviso', cod }, d));
    const fim = p.fim.filter(txt);
    if (!fim.length) falta('semFim');
    if (fim.length > MAX_FIM) falta('fimDemais', { n: fim.length, max: MAX_FIM });
    if (!p.equipe.length) falta('semEquipe');
    const vistos = new Set();
    p.equipe.forEach((e, i) => {
      if (!txt(e.nome)) return falta('pessoaSemNome', { n: i + 1 });
      if (vistos.has(chave(e.nome))) falta('pessoaRepetida', { nome: e.nome });
      vistos.add(chave(e.nome));
      if (!horas(e.horas)) falta('pessoaSemHoras', { nome: e.nome });
    });
    if (!p.tarefas.some(t => !t.adiada)) falta('semTarefa');
    p.tarefas.forEach((t, i) => {
      if (t.adiada) return;   // ficou para outra semana: volta no fechamento
      const d = { n: i + 1, oque: txt(t.oque) };
      if (!d.oque) return falta('tarefaSemOque', d);
      if (!txt(t.quem)) falta('tarefaSemQuem', d);
      else if (!p.equipe.some(e => e.nome === t.quem)) falta('tarefaDeFora', Object.assign({ nome: t.quem }, d));
      else if (!t.feita && p.equipe.some(e => e.nome === t.quem && e.fora)) falta('tarefaDeAusente', Object.assign({ nome: t.quem }, d));
      if (!dia(t.dia)) falta('tarefaSemDia', d);
      else { const e = p.equipe.find(x => x.nome === t.quem); if (e && !jaComecou(e, t.dia)) falta('tarefaAntesDoInicio', Object.assign({ nome: e.nome, dia: dia(e.comeca) }, d)); }
      if (!horas(t.horas)) falta('tarefaSemHoras', d);
      if (!txt(t.comece)) falta('tarefaSemComeco', d);
      if (!txt(t.pronto)) falta('tarefaSemPronto', d);
    });
    if (p.tarefas.some(t => !t.adiada)) p.equipe.forEach(e => {
      if (txt(e.nome) && !e.fora && !p.tarefas.some(t => !t.adiada && t.quem === e.nome && dia(t.dia) === (dia(e.comeca) || 'seg') && txt(t.oque))) falta('pessoaSemInicio', { nome: e.nome, dia: dia(e.comeca) || 'seg' });
    });
    cargas(p).forEach(c => {
      if (!txt(c.nome) || !c.tem) return;
      if (c.usa > c.tem) falta('pessoaCheia', c);
      else if (c.usa > c.tem * RESERVA) aviso('pessoaApertada', c);
    });
    if (!p.seErrado.some(x => txt(x.se) && txt(x.entao))) falta('semPlanoB');
    if (!txt(p.paro)) falta('semParada');
    if (!txt(p.folga)) falta('semFolga');
    return r;
  }
  const pronto = p => !conferir(p).some(x => x.nivel === 'falta');

  /* As tarefas abertas de uma pessoa, na ordem dos dias. */
  function ficha(p, nome) {
    const dela = p.tarefas.filter(t => t.quem === nome && !t.feita && !t.adiada && txt(t.oque));
    return DIAS.map(d => ({ dia: d, tarefas: dela.filter(t => dia(t.dia) === d) })).filter(x => x.tarefas.length);
  }

  const troca = (m, d) => String(m).replace(/\{(\w+)\}/g, (x, k) => (d && d[k] !== undefined ? d[k] : x));
  const numero = (n, T) => String(n).replace('.', T.decimal);
  /* A mensagem de segunda de uma pessoa, pronta para colar no WhatsApp, no e-mail ou no papel. T = textos do idioma. */
  function mensagem(p, nome, T) {
    const dias = ficha(p, nome), usa = dias.reduce((s, d) => s + d.tarefas.reduce((q, t) => q + horas(t.horas), 0), 0);
    const tem = (p.equipe.find(e => e.nome === nome) || {}).horas || 0, L = [troca(T.msg.ola, { nome })];
    const periodo = troca(T.msg.periodo, { de: dataCurta(p.semana, T), ate: dataCurta(somaDias(p.semana, 6), T) });
    L.push(periodo, '', T.msg.fim, ...p.fim.filter(txt).map(f => '• ' + f));
    dias.forEach(d => {
      L.push('', T.dias[d.dia].toLocaleUpperCase(T.lang));
      d.tarefas.forEach((t, i) => L.push((i + 1) + '. ' + txt(t.oque) + ' (' + numero(horas(t.horas), T) + ' h)', '   ' + T.msg.comece + ' ' + txt(t.comece), '   ' + T.msg.pronto + ' ' + txt(t.pronto)));
    });
    const b = p.seErrado.filter(x => txt(x.se) && txt(x.entao));
    if (b.length) L.push('', T.msg.errado, ...b.map(x => '• ' + txt(x.se) + ' → ' + txt(x.entao)));
    L.push('', troca(T.msg.total, { usa: numero(Math.round(usa * 100) / 100, T), tem: numero(tem, T) }));
    return L.join('\n');
  }
  /* Quem recebe mensagem: está na semana e tem tarefa aberta. */
  const recebem = p => p.equipe.filter(e => txt(e.nome) && !e.fora && ficha(p, e.nome).length);
  function dataCurta(s, T) { const d = data(s); return d ? d.toLocaleDateString(T.lang, { day: 'numeric', month: 'long' }) : ''; }
  /* O recado de cada item do conferir, no idioma escolhido. */
  function recado(x, T) {
    const d = Object.assign({}, x);
    if (x.dia) d.dia = T.dias[x.dia];
    ['usa', 'tem', 'livre'].forEach(k => { if (x[k] !== undefined) d[k] = numero(x[k], T); });
    if (x.n && !x.oque) d.oque = '';
    return troca(T.conferir[x.cod], d);
  }

  /* Alguém faltou: o que ficou aberto e quem ainda tem horas. Só sugere; quem decide é a pessoa. */
  function faltou(p, nome) {
    const livres = cargas(p).filter(c => c.nome && c.nome !== nome && !p.equipe.some(e => e.nome === c.nome && e.fora));
    return p.tarefas.map((t, i) => ({ t, i })).filter(x => x.t.quem === nome && !x.t.feita && !x.t.adiada && txt(x.t.oque)).map(x => {
      const h = horas(x.t.horas), c = livres.filter(l => jaComecou(p.equipe.find(e => e.nome === l.nome), x.t.dia)).sort((a, b) => b.livre - a.livre)[0];
      if (!c || !h || c.livre < h) return { i: x.i, tarefa: x.t, para: '' };
      c.livre = Math.round((c.livre - h) * 100) / 100;
      return { i: x.i, tarefa: x.t, para: c.nome };
    });
  }

  function balanco(p) {
    const t = p.tarefas.filter(x => txt(x.oque));
    return { feitas: t.filter(x => x.feita).length, total: t.length, sobrou: p.tarefas.map((x, i) => ({ i, t: x })).filter(x => !x.t.feita && txt(x.t.oque)) };
  }

  /* escolhas: { sobrou: {indice: 'semana'|'espera'|'larga'}, apareceu: {indice: 'tarefa'|'espera'|'larga'} } */
  function proximaSemana(p, escolhas) {
    const e = escolhas || {}, s = e.sobrou || {}, a = e.apareceu || {};
    const novo = { semana: somaDias(p.semana, 7), fim: [], equipe: p.equipe.map(x => Object.assign({}, x, { fora: false })), tarefas: [], seErrado: p.seErrado.map(x => Object.assign({}, x)), espera: p.espera.filter(txt), apareceu: [], paro: p.paro, folga: p.folga };
    const faltam = [];
    balanco(p).sobrou.forEach(x => {
      if (s[x.i] === 'semana') novo.tarefas.push(Object.assign({}, x.t, { feita: false, adiada: false }));
      else if (s[x.i] === 'espera') novo.espera.push(txt(x.t.oque));
      else if (s[x.i] !== 'larga') faltam.push(txt(x.t.oque));
    });
    p.apareceu.forEach((o, i) => {
      if (!txt(o)) return;
      if (a[i] === 'tarefa') novo.tarefas.push({ dia: '', quem: '', horas: 0, oque: txt(o), comece: '', pronto: '', feita: false, adiada: false });
      else if (a[i] === 'espera') novo.espera.push(txt(o));
      else if (a[i] !== 'larga') faltam.push(txt(o));
    });
    return { plano: novo, faltam };
  }

  return { DIAS, MAX_FIM, RESERVA, vazio, normaliza, conferir, pronto, cargas, ficha, jaPassou, terminou, recebem, mensagem, recado, dataCurta, numero, troca, faltou, balanco, proximaSemana, proximaSegunda, segundaDe, somaDias, data, horas, chave, txt };
});
