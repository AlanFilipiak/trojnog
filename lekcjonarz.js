/* Trójnóg – Lekcjonarz (do 7 tomów PDF wskazanych przez użytkownika): jeden spis, szukanie po sigli, dniu i tekście, „dziś / najbliższa niedziela”. */
(function () {
  'use strict';
  const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  const VOLS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'lek' + i);
  const KIND = /^(PIERWSZE CZYTANIE|DRUGIE CZYTANIE|TRZECIE CZYTANIE|CZWARTE CZYTANIE|PIĄTE CZYTANIE|SZÓSTE CZYTANIE|SIÓDME CZYTANIE|CZYTANIE|PSALM RESPONSORYJNY|ŚPIEW PRZED EWANGELIĄ|AKLAMACJA|SEKWENCJA|EWANGELIA)\b\s*(.*)$/;
  const KSHORT = { 'PIERWSZE CZYTANIE': 'I czyt.', 'DRUGIE CZYTANIE': 'II czyt.', 'TRZECIE CZYTANIE': 'III czyt.', 'CZYTANIE': 'Czytanie', 'PSALM RESPONSORYJNY': 'Psalm', 'ŚPIEW PRZED EWANGELIĄ': 'Aklamacja', 'AKLAMACJA': 'Aklamacja', 'SEKWENCJA': 'Sekwencja', 'EWANGELIA': 'Ewangelia' };
  const upper = l => /[A-ZĄĆĘŁŃÓŚŹŻ]/.test(l) && !/[a-ząćęłńóśźż]/.test(l);
  const cap = s => s.toLowerCase().replace(/(^|[\s(„«-])([a-ząćęłńóśźż])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(I|Ii|Iii|Iv|V|Vi|Vii)\b/g, x => x.toUpperCase()).replace(/, Rok ([abc])\b/gi, (m, r) => ', rok ' + r.toUpperCase());

  /** Spis czytań z linii stron: okres, tydzień, dzień, rodzaj czytania, sigla. */
  function index(pages) {
    const ix = []; let okres = '', tyd = '', dzien = '';
    pages.forEach((L, p) => {
      for (let i = 0; i < L.length; i++) {
        const l = L[i].replace(/\s+/g, ' ').trim(); if (!l || l.length > 90) continue;
        const k = l.match(KIND);
        if (k && upper(k[1])) {
          let ref = k[2].trim();
          if (!ref && L[i + 1] && /^\d?\s?[A-ZŁŚŻ][a-ząćęłńóśźż]{0,4}\s\d/.test(L[i + 1].trim())) ref = L[i + 1].trim();
          const title = L[i + 1] && !/^\d?\s?[A-ZŁŚŻ][a-ząćęłńóśźż]{0,4}\s\d/.test(L[i + 1]) && !upper(L[i + 1]) ? L[i + 1].trim().slice(0, 80) : '';
          ix.push({ p: p, k: KSHORT[k[1]] || cap(k[1]), r: ref.replace(/\s+/g, ' '), ti: title, d: dzien, o: okres, t: tyd });
          continue;
        }
        if (!upper(l) || l.length < 5 || /^(REFREN|ALLELUJA|OTO SŁOWO|LEKCJONARZ|PALLOTTINUM|SPIS|WPROWADZENIE|TABELA|ROZDZIAŁ)/.test(l)) continue;
        if (/^OKRES |^WIELKI POST|^TRIDUUM|^UROCZYSTOŚCI PAŃSKIE|^WŁASNE O ŚWIĘTYCH|^MSZE OBRZĘDOWE|^MSZE OKOLICZNOŚCIOWE|^MSZE WOTYWNE|^MSZE ZA ZMARŁYCH|^MSZE W RÓŻNYCH POTRZEBACH/.test(l)) { okres = cap(l); tyd = ''; continue; }
        if (/TYDZIEŃ/.test(l)) { tyd = cap(l); continue; }
        if (/NIEDZIELA|PONIEDZIAŁEK|WTOREK|ŚRODA|CZWARTEK|PIĄTEK|SOBOTA|UROCZYSTOŚĆ|ŚWIĘTO|WSPOMNIENIE|WIGILIA|MSZA|DZIEŃ|PAŃSKIE|POPIELC|ŚW\.|NAJŚWIĘTSZ/.test(l)) {
          dzien = cap(l) + (tyd && !/NIEDZIELA|UROCZYSTOŚĆ|ŚWIĘTO|WIGILIA/.test(l) ? ' – ' + tyd : '');
          ix.push({ p: p, d: dzien, o: okres, t: tyd, h: 1 });
        }
      }
    });
    const f = ix.find(e => !e.h);   // wstęp (przed pierwszym czytaniem) pomijamy
    return f ? ix.filter(e => e.p >= f.p - 1) : ix;
  }
  function title(pages) {
    const L = (pages[0] || []).filter(upper).filter(l => !/LEKCJONARZ|PALLOTTINUM|POZNA|TOM\b/.test(l));
    return L.slice(0, 2).map(cap).join(', ');
  }

  /* ---------- dzień liturgiczny → opis do szukania ---------- */
  const ORD = ['', 'PIERWSZ', 'DRUG', 'TRZECI', 'CZWART', 'PIĄT', 'SZÓST', 'SIÓDM', 'ÓSM'];
  const DAYS = ['NIEDZIELA', 'PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA'];
  function dayInfo(dt) {
    const d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()), y = d.getFullYear(), L = liturgy(d);
    const adv = adventStart(y), ea = easter(y), ash = addDays(ea, -46), pent = addDays(ea, 49);
    const ep = new Date(y, 0, 6), bapt = addDays(ep, 7 - ep.getDay() === 7 ? 7 : 7 - ep.getDay());
    const wk = (a) => Math.floor(Math.round((d - a) / 864e5) / 7) + 1;
    let sez = '', w = 0;
    if (d >= adv && d < new Date(y, 11, 25)) { sez = 'ADWENTU'; w = wk(adv); }
    else if (d >= ash && d < addDays(ea, -3)) { sez = 'POSTU'; w = d < addDays(ash, 4) ? 0 : wk(addDays(ash, 4)); }
    else if (d >= ea && d <= pent) { sez = 'WIELKANOC'; w = wk(ea); }
    else if (d > bapt && d < ash) { sez = 'ZWYKŁ'; w = wk(bapt); if (d.getDay() === 0) w++; }
    else if (d > pent && d < adv) { sez = 'ZWYKŁ'; w = 34 - Math.floor(Math.round((adv - d) / 864e5 - 1) / 7); }
    return { sez: sez, w: w, dow: DAYS[d.getDay()], cyc: L.cycle, wd: L.weekday, sun: d.getDay() === 0 };
  }
  /** Najlepiej pasujący dzień w spisie (punkty za tydzień, okres, dzień tygodnia, rok). */
  function findDay(dt) {
    const I = dayInfo(dt), hits = [];
    VOLS.forEach(k => { const D = LIB.ld(k); if (!D || !D.ix) return; D.ix.forEach(e => { if (!e.h) return;
      const t = norm(e.d + ' ' + e.t + ' ' + e.o).toUpperCase(), n = t.replace(/Ł/g, 'Ł');
      let sc = 0;
      if (I.sez && n.indexOf(norm(I.sez).toUpperCase()) >= 0) sc += 3;
      if (I.w && (new RegExp('(^|\\D)' + I.w + '(\\D|$)').test(n) || (ORD[I.w] && n.indexOf(norm(ORD[I.w]).toUpperCase()) >= 0))) sc += 3;
      if (n.indexOf(norm(I.dow).toUpperCase()) >= 0) sc += 2;
      if (I.sun && new RegExp('ROK ' + I.cyc + '\\b').test(n)) sc += 2;
      if (!I.sun && new RegExp('ROK ' + I.wd + '\\b').test(n)) sc += 1;
      if (sc >= 7) hits.push({ k: k, e: e, sc: sc });
    }); });
    hits.sort((a, b) => b.sc - a.sc);
    return hits[0] || null;
  }
  const volsReady = () => VOLS.filter(k => LIB.ld(k) && LIB.ld(k).ix);
  function readingsOf(k, e) {   // czytania danego dnia: od nagłówka do następnego nagłówka
    const D = LIB.ld(k), i = D.ix.indexOf(e), out = [];
    for (let j = i + 1; j < D.ix.length && !D.ix[j].h; j++) out.push(D.ix[j]);
    return out;
  }

  function view() {
    const ready = volsReady(), q = (UI.lekq || '').trim();
    let h = '<div class="card"><h2>Lekcjonarz</h2><div class="muted">Wskaż swoje pliki PDF tomów (do 9; II wydanie: VII obrzędowe, VIII okolicznościowe i wotywne, IX za zmarłych) i daj „Skanuj” – aplikacja zrobi jeden spis: dni, czytania, sigla. Pliki zostają u Ciebie.</div>' +
      VOLS.slice(0, Math.max(7, ready.length + 1)).map(k => {
        const n = pdfPages(k), D = LIB.ld(k), v = LIB.DOCS[k].lek;
        return '<div class="row lek-v"><b class="lek-t">' + ROM[v] + '</b><span class="grow">' + (n ? (D && D.ix ? esc(D.title || 'tom ' + ROM[v]) + ' <span class="muted">· ' + D.ix.filter(e => !e.h).length + ' czytań</span>' : '<span class="muted"' + (UI.libBusy === k ? ' id="libMsg">' + esc(UI.libMsg || 'Czytam…') : '>' + n + ' stron – nie zeskanowany') + '</span>') : '<span class="muted">brak pliku</span>') + '</span>' +
          (n && !(D && D.ix) ? '<button class="btn text sm" data-act="lek-scan" data-a="' + k + '"' + (UI.libBusy ? ' disabled' : '') + '>Skanuj</button>' : '') +
          (n ? '<button class="icon" data-act="lek-open" data-a="' + k + '|0" title="Otwórz">👁</button>' : '') +
          '<button class="btn text sm" data-act="pick-pdf" data-a="' + k + '">' + (n ? 'Zmień' : 'Wskaż') + '</button></div>';
      }).join('') + '</div>';
    if (!ready.length) return h;
    h += '<div class="row"><button class="btn grow" data-act="lek-day" data-a="0">📅 Dziś</button><button class="btn ghost grow" data-act="lek-day" data-a="sun">Najbliższa niedziela</button>' +
      (S.eucharystia && S.eucharystia.data ? '<button class="btn ghost grow" data-act="lek-day" data-a="' + S.eucharystia.data + '">Eucharystia ' + esc(plDate(S.eucharystia.data).slice(0, 5)) + '</button>' : '') + '</div>';
    h += '<input type="search" id="lekq" class="mt" placeholder="Szukaj: sigla (Iz 2), dzień (3 niedziela adwentu), słowo z tekstu…" value="' + esc(q) + '" data-in="lekq"><div id="leklist" class="list mt">' + list() + '</div>';
    return h;
  }
  const row = (k, e, sub) => '<div class="opt" data-act="lek-open" data-a="' + k + '|' + e.p + '"><span class="grow">' + (e.h ? '<b>' + esc(e.d) + '</b>' : '<span class="nr">' + esc(e.k) + '</span>' + esc(e.r || '') + (e.ti ? ' – <i>' + esc(e.ti) + '</i>' : '')) +
    '<br><span class="muted">' + (sub !== undefined ? sub : esc(e.h ? (e.o || '') : (e.d || ''))) + ' · tom ' + ROM[LIB.DOCS[k].lek] + ', s. ' + (e.p + 1) + '</span></span><span class="eye">👁</span></div>';
  function list() {
    const q = (UI.lekq || '').trim(), nq = norm(q);
    if (UI.lekDay) { const x = UI.lekDay; return '<div class="sec">' + esc(x.e.d) + '</div>' + row(x.k, x.e, esc(x.e.o || '')) + readingsOf(x.k, x.e).map(e => row(x.k, e, '')).join(''); }
    if (!q) { // przegląd: okresy i dni
      let h = ''; volsReady().forEach(k => { const D = LIB.ld(k); h += '<div class="sec">Tom ' + ROM[LIB.DOCS[k].lek] + (D.title ? ' – ' + esc(D.title) : '') + '</div>'; let o = null;
        D.ix.filter(e => e.h).slice(0, UI.lekAll ? 9999 : 40).forEach(e => { if (e.o !== o) { o = e.o; if (o) h += '<div class="muted mt">' + esc(o) + '</div>'; } h += row(k, e, ''); }); });
      return h + (UI.lekAll ? '' : '<button class="btn text full" data-act="lek-all">Pokaż wszystkie dni</button>');
    }
    const out = [], rk = /^\d?\s?[A-Za-zŁŚŻłśż]{1,5}\s?\d/.test(q) && window.LIB ? q.replace(/\s+/g, ' ') : '';
    volsReady().forEach(k => { const D = LIB.ld(k);
      D.ix.forEach(e => {
        if (rk && !e.h && norm(e.r).replace(/\s/g, '').indexOf(norm(rk).replace(/\s/g, '')) === 0) out.push([0, k, e]);
        else if (e.h && norm(e.d + ' ' + e.o).indexOf(nq) >= 0) out.push([1, k, e]);
        else if (!e.h && e.ti && norm(e.ti).indexOf(nq) >= 0) out.push([2, k, e]);
      });
    });
    let h = out.sort((a, b) => a[0] - b[0]).slice(0, 80).map(x => row(x[1], x[2])).join('');
    if (q.length >= 3) {   // pełny tekst
      const words = nq.split(/\s+/).filter(Boolean), th = [];
      volsReady().forEach(k => { const D = LIB.ld(k); (D.pages || []).forEach((t, i) => { const n = norm(t); if (words.every(w => n.indexOf(w) >= 0)) th.push([k, i, n.indexOf(words[0]), t]); }); });
      if (th.length) h += '<div class="sec">W tekście (' + th.length + ')</div>' + th.slice(0, 60).map(x => { const D = LIB.ld(x[0]); let b = null; D.ix.forEach(e => { if (e.h && e.p <= x[1]) b = e; });
        return '<div class="opt" data-act="lek-open" data-a="' + x[0] + '|' + x[1] + '"><span class="grow">…' + esc(x[3].slice(Math.max(0, x[2] - 50), x[2] + 80)) + '…<br><span class="muted">' + esc(b ? b.d : '') + ' · tom ' + ROM[LIB.DOCS[x[0]].lek] + ', s. ' + (x[1] + 1) + '</span></span><span class="eye">👁</span></div>'; }).join('');
    }
    return h || '<div class="empty-info">Brak wyników.</div>';
  }
  function act(a, v) {
    switch (a) {
      case 'lek-scan': UI.libMsgK = v; LIB.scan(v); return true;
      case 'lek-open': { const p = v.split('|'); LIB.openDoc(p[0], +p[1]); return true; }
      case 'lek-all': UI.lekAll = true; render(); return true;
      case 'lek-day': {
        let dt = new Date(); if (v === 'sun') dt = addDays(dt, (7 - dt.getDay()) % 7); else if (v !== '0') { const q = v.split('-'); dt = new Date(+q[0], +q[1] - 1, +q[2]); }
        if (dt.getDay() === 6 && (v !== '0' || (dt.getHours() >= 16 && S.neo !== false))) dt = addDays(dt, 1);   // sobota wieczór / sobotnia Eucharystia = niedziela
        const x = findDay(dt);
        if (!x) { toast('Nie znalazłem tego dnia w zeskanowanych tomach – wpisz nazwę w szukajce.'); return true; }
        UI.lekDay = x; UI.lekq = ''; UI.libK = 'lek'; if (UI.view !== 'biblioteka') go('biblioteka'); else render(); return true;
      }
    }
    return false;
  }
  function input(id, v) { if (id !== 'lekq') return false; UI.lekq = v; UI.lekDay = null; const l = document.getElementById('leklist'); if (l) l.innerHTML = list(); return true; }
  /** Sigla czytania → miejsca w lekcjonarzu (do przygotowań). */
  function findRef(ref) {
    const out = [], r = norm(String(ref).split(/[.;]/)[0]).replace(/\s/g, '');
    volsReady().forEach(k => LIB.ld(k).ix.forEach(e => { if (!e.h && norm(e.r).replace(/\s/g, '').indexOf(r) === 0) out.push({ k: k, e: e }); }));
    return out;
  }
  window.LEK = { index: index, title: title, view: view, act: act, input: input, findDay: findDay, findRef: findRef, dayInfo: dayInfo };
})();
