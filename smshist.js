/* Trójnóg – Historia SMS: wysłane wiadomości (masowa = jeden wpis) i kto odpisał (🟢) / nie (🔴).
   Odpowiedzi sprawdzane tylko po wejściu we wpis i tylko u osób jeszcze bez odpowiedzi. */
(function () {
  'use strict';
  const L = () => (S.smsLog = S.smsLog || []);
  const tail = t => String(t || '').replace(/\D/g, '').slice(-9);
  function nameOf(tel) { const t = tail(tel); const n = Object.keys(S.telefony || {}).find(k => tail(S.telefony[k]) === t); return n || ''; }
  /** Zapis wysyłki: items [{tel, text}] → jeden wpis (treść bez powitania z imieniem). */
  function log(items, label, ts, planned) {
    if (!items || !items.length) return;
    const t0 = String(items[0].text || ''), body = t0.replace(/^[^\n]{0,60}!\s*\n\s*\n/, '');
    const seen = {}, to = [];
    items.forEach(x => { const k = tail(x.tel); if (!k || seen[k]) return; seen[k] = 1; to.push({ tel: x.tel, n: nameOf(x.tel), r: 0 }); });
    L().unshift({ id: uuid(), ts: ts || Date.now(), label: label || '', body: body.slice(0, 1500), to: to, plan: !!planned });
    if (L().length > 150) L().length = 150;
    save(true);
  }
  const fmt = ts => { const d = new Date(ts), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const cnt = e => e.to.filter(x => x.r).length;
  /** Sprawdza odpowiedzi tylko u osób bez odpowiedzi; raz zielony – zostaje. */
  function check(e, silent) {
    if (!A || !A.smsReplies) return 'none';
    if (e.ts > Date.now()) return 'future';
    if (A.smsPerm && !A.smsPerm()) return 'perm';
    const pend = e.to.filter(x => !x.r && x.tel); if (!pend.length) return 'ok';
    let res = {}; try { res = JSON.parse(A.smsReplies(JSON.stringify({ since: e.ts, tels: pend.map(x => x.tel) })) || '{}'); } catch (er) { res = {}; }
    if (res.err === 'perm') return 'perm';
    let ch = 0; pend.forEach(x => { if (res[x.tel]) { x.r = res[x.tel]; ch++; } });
    e.chk = Date.now(); if (ch) save(true);
    if (!silent && ch) toast('Nowe odpowiedzi: ' + ch + '.');
    return 'ok';
  }
  function view() {
    if (!A || !A.sendSms) return '<div class="card"><h2>Historia SMS</h2><div class="muted">Dostępne w aplikacji na telefonie z Androidem – tam Trójnóg wysyła SMS-y i widzi odpowiedzi.</div></div>';
    const id = UI.smsH, e = id && L().find(x => x.id === id);
    if (e) {
      const st = check(e, true), ok = cnt(e);
      return '<div class="card"><div class="muted">' + fmt(e.ts) + (e.plan ? ' · zaplanowany' : '') + (e.label ? ' · ' + esc(e.label) : '') + '</div><div class="smsbody">' + esc(e.body).replace(/\n/g, '<br>') + '</div></div>' +
        (st === 'perm' ? '<div class="notice">Żeby zobaczyć, kto odpisał, Trójnóg potrzebuje dostępu do odebranych SMS (tylko do odczytu, nic nie wysyła dalej). <button class="btn sm" data-act="smsh-perm">Zezwól</button></div>' : '') +
        (st === 'future' ? '<div class="notice">Ten SMS jest zaplanowany – odpowiedzi sprawdzisz po wysłaniu.</div>' : '') +
        '<div class="card"><div class="row"><h2 class="grow">Odpisało ' + ok + ' z ' + e.to.length + '</h2><button class="btn text sm" data-act="smsh-chk">⟳ Sprawdź</button></div>' +
        e.to.slice().sort((a, b) => (!!a.r - !!b.r) || (a.n || a.tel).localeCompare(b.n || b.tel)).map(x => '<div class="row smsp ' + (x.r ? 'ok' : 'no') + '"><span class="smsd">' + (x.r ? '🟢' : '🔴') + '</span><span class="grow"><b>' + esc(x.n || x.tel) + '</b>' +
          '<br><span class="muted">' + (x.r ? 'odpisał(a) ' + fmt(x.r) : 'brak odpowiedzi') + ' · ' + esc(x.tel) + '</span></span>' +
          '<button class="icon" data-act="link" data-a="sms:' + esc(x.tel.replace(/\s/g, '')) + '" title="SMS">✉</button><button class="icon" data-act="link" data-a="tel:' + esc(x.tel.replace(/\s/g, '')) + '" title="Zadzwoń">📞</button></div>').join('') +
        '</div><button class="btn text full" data-act="smsh-back">‹ Wszystkie SMS-y</button>';
    }
    const all = L();
    if (!all.length) return '<div class="card"><h2>Historia SMS</h2><div class="muted">Tu pojawią się SMS-y wysłane z Trójnoga („⚡ Wyślij wszystkim”, „każdy osobno”, zaplanowane). Wysyłka do wielu osób z różnym imieniem to jeden wpis.</div></div>';
    return '<div class="card"><h2>Historia SMS</h2><div class="muted">Dotknij wiadomości – zobaczysz, kto odpisał (🟢) a kto nie (🔴).</div>' +
      all.map(e => '<div class="opt" data-act="smsh-open" data-a="' + e.id + '"><span class="grow"><b>' + fmt(e.ts) + '</b>' + (e.plan && e.ts > Date.now() ? ' <span class="muted">· zaplanowany</span>' : '') +
        '<br>' + esc(e.body.replace(/\s+/g, ' ').slice(0, 90)) + (e.body.length > 90 ? '…' : '') + '</span><span class="smsc">' + (e.chk ? cnt(e) + '/' : '') + e.to.length + '</span></div>').join('') + '</div>';
  }
  function act(a, v) {
    switch (a) {
      case 'smsh-open': UI.smsH = v; render(); return true;
      case 'smsh-back': UI.smsH = null; render(); return true;
      case 'smsh-chk': { const e = L().find(x => x.id === UI.smsH); if (e) { const r = check(e, false); if (r === 'ok') toast('Sprawdzone.'); render(); } return true; }
      case 'smsh-perm': if (A && A.smsAsk) A.smsAsk(); setTimeout(render, 4000); return true;
    }
    return false;
  }
  window.SMSH = { log: log, view: view, act: act };
})();
