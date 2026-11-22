/* Trójnóg – kreator „Własny arkusz dla wspólnoty”: krok po kroku od pustego Arkusza Google do kodu QR dla braci. */
(function () {
  'use strict';
  const K = () => (S.kreator = S.kreator || { krok: 0 });
  const gsCode = () => (window.SYNC_GS || '').replace('__TOKEN__', K().token || '').replace('__NAZWA__', (K().nazwa || 'Wspólnota').replace(/['\\\n]/g, ' '));
  const step = (n, title, body, done) => {
    const k = K(), open = k.krok === n;
    return '<div class="card kr' + (open ? ' on' : '') + '"><div class="row" data-act="kr-go" data-a="' + n + '"><span class="kr-n' + (done ? ' ok' : '') + '">' + (done ? '✓' : n + 1) + '</span><h2 class="grow">' + title + '</h2></div>' +
      (open ? '<div class="kr-b">' + body + '</div>' : '') + '</div>';
  };
  const next = (n, lbl) => '<button class="btn full mt" data-act="kr-go" data-a="' + (n + 1) + '">' + (lbl || 'Zrobione – dalej ›') + '</button>';
  const li = a => '<ol class="kr-l">' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>';

  function view() {
    const k = K(), ok = !!(k.url && k.ok);
    let h = '<div class="card"><h2>Własny arkusz dla wspólnoty</h2><div class="muted">Dzięki niemu bracia w Twojej wspólnocie mają tę samą listę, kalendarz, wspólne przygotowanie i archiwum. ' +
      'Dane leżą w <b>Twoim</b> Arkuszu Google – nikt inny (także autor aplikacji) nie ma do nich dostępu. Potrzebujesz konta Google (Gmail) i ok. 10 minut. ' +
      '<b>Kroki 2–5 najwygodniej zrobić na komputerze</b> – edytor skryptów w telefonie działa słabo.</div></div>';
    h += step(0, 'Wspólnota i Ty',
      '<label class="lbl">Nazwa wspólnoty</label><input type="text" id="krNazwa" maxlength="40" placeholder="np. 3 wspólnota, Parafia św. Szymona" value="' + esc(k.nazwa || '') + '">' +
      '<label class="lbl">Twoje imię i nazwisko</label><input type="text" id="krJa" maxlength="40" value="' + esc(k.ja || S.owner || '') + '">' +
      '<label class="lbl">Twoja funkcja</label><div class="chips">' + ['Odpowiedzialny', 'Drugi odpowiedzialny', 'Współodpowiedzialny'].map(r => '<button class="chip' + ((k.rola || 'Odpowiedzialny') === r ? ' on' : '') + '" data-act="kr-rola" data-a="' + r + '">' + r + '</button>').join('') + '</div>' +
      '<div class="muted">Tylko te funkcje mogą rozsyłać listę wspólnoty.</div>' +
      '<button class="btn full mt" data-act="kr-start">Dalej ›</button>', k.krok > 0 && k.token);
    h += step(1, 'Utwórz pusty arkusz',
      li(['Dotknij przycisku niżej (albo na komputerze wpisz w przeglądarce <b>sheets.new</b>) – zaloguj się na swoje konto Google.',
        'Otworzy się nowy, pusty arkusz. Kliknij u góry „<b>Arkusz bez nazwy</b>” i wpisz np. <b>Trójnóg – ' + esc(k.nazwa || 'wspólnota') + '</b>.']) +
      '<button class="btn ghost full" data-act="link" data-a="https://sheets.new">↗ Otwórz nowy arkusz</button>' + next(1), k.krok > 1);
    h += step(2, 'Wklej kod skryptu',
      li(['W arkuszu w menu wybierz <b>Rozszerzenia → Apps Script</b>.',
        'Otworzy się edytor z plikiem <b>Kod.gs</b> i kilkoma linijkami (<code>function myFunction…</code>). Zaznacz wszystko (<b>Ctrl+A</b>) i usuń.',
        'Skopiuj kod przyciskiem niżej i wklej go w edytorze (<b>Ctrl+V</b>).',
        'Kliknij ikonę dyskietki 💾 (<b>Zapisz projekt</b>) albo Ctrl+S. Nazwa projektu może zostać dowolna.']) +
      '<div class="row"><button class="btn grow" data-act="kr-copy">📋 Kopiuj kod</button><button class="btn ghost grow" data-act="kr-send">📤 Wyślij sobie</button></div>' +
      '<div class="muted">„Wyślij sobie” – np. mailem, żeby wkleić na komputerze. Kod zawiera Twój klucz dostępu – nie publikuj go.</div>' +
      '<details class="mt"><summary class="muted">Pokaż kod</summary><textarea class="kr-code" readonly>' + esc(gsCode()) + '</textarea></details>' + next(2), k.krok > 2);
    h += step(3, 'Wdróż jako aplikację internetową',
      li(['W edytorze kliknij niebieski przycisk <b>Wdróż</b> (prawy górny róg) → <b>Nowe wdrożenie</b>.',
        'Obok „Wybierz typ” kliknij koło zębate ⚙ → <b>Aplikacja internetowa</b>.',
        'Opis: dowolny, np. <i>Trójnóg</i>.',
        '<b>Wykonaj jako:</b> Ja (Twój adres e-mail).',
        '<b>Kto ma dostęp:</b> <b>Każdy</b> (bez tego aplikacje braci się nie połączą; dane i tak chroni klucz z kodu).',
        'Kliknij <b>Wdróż</b>.']) + next(3), k.krok > 3);
    h += step(4, 'Zezwól na dostęp',
      li(['Pojawi się „<b>Autoryzuj dostęp</b>” – kliknij i wybierz swoje konto Google.',
        'Zobaczysz ostrzeżenie „<b>Google nie zweryfikował tej aplikacji</b>”. To normalne – to Twój własny skrypt, nie aplikacja ze sklepu.',
        'Kliknij <b>Zaawansowane</b> (małym drukiem na dole) → <b>Przejdź do projektu … (niebezpieczne)</b>.',
        'Kliknij <b>Zezwól</b>. Skrypt dostaje dostęp tylko do <b>tego jednego arkusza</b> i może pobierać czytania z internetu.']) + next(4), k.krok > 4);
    h += step(5, 'Połącz aplikację',
      li(['Po wdrożeniu Google pokaże „<b>Aplikacja internetowa – URL</b>” (adres kończy się na <b>/exec</b>). Kliknij <b>Kopiuj</b>.',
        'Jeśli okno już zamknąłeś: <b>Wdróż → Zarządzaj wdrożeniami</b> – tam jest ten sam adres.',
        'Wklej adres niżej i dotknij „Połącz i sprawdź”.']) +
      '<input type="url" id="krUrl" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(k.url || '') + '">' +
      '<button class="btn full mt" data-act="kr-test"' + (UI.krBusy ? ' disabled' : '') + '>' + (UI.krBusy ? 'Sprawdzam…' : '🔗 Połącz i sprawdź') + '</button>' +
      (UI.krMsg ? '<div class="muted mt">' + esc(UI.krMsg) + '</div>' : ''), ok);
    h += step(6, 'Zaproś braci',
      (ok ? '<div class="notice">Gotowe – arkusz „' + esc(k.nazwa || '') + '” działa. 🎉</div>' : '') +
      li(['Bracia instalują Trójnóg (ten sam plik aplikacji, który dostałeś).',
        'Dodaj braci w zakładce <b>Wspólnota</b> (imiona, telefony, grupy) – lista sama trafi do arkusza.',
        'Pokaż im kod QR wspólnoty (przycisk niżej) – skanują go w <b>Ustawienia → Wspólne przygotowanie → Skanuj</b>. Albo wyślij zaproszenie SMS-em.']) +
      '<button class="btn full" data-act="kr-qr"' + (ok ? '' : ' disabled') + '>▦ Kod QR dla wspólnoty</button>' +
      '<button class="btn text full" data-act="kr-reset">Zacznij kreator od nowa</button>', false);
    return h;
  }

  function test() {
    const k = K(), u = (document.getElementById('krUrl').value || '').trim();
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(u)) { UI.krMsg = 'To nie wygląda na adres wdrożenia – powinien zaczynać się od https://script.google.com/ i kończyć na /exec.'; render(); return; }
    k.url = u; UI.krBusy = true; UI.krMsg = ''; save(true); render();
    httpPost(u, JSON.stringify({ token: k.token, action: 'pull' }), (ok, text) => {
      UI.krBusy = false;
      let r = null; try { r = JSON.parse(text); } catch (e) { r = null; }
      if (!ok || !r) UI.krMsg = 'Brak odpowiedzi. Sprawdź: „Kto ma dostęp: Każdy”, czy wdrożenie się zakończyło i czy adres jest pełny. (Gdy Google pokazuje stronę logowania – dostęp nie jest ustawiony na „Każdy”).';
      else if (!r.ok) UI.krMsg = 'Arkusz odpowiedział: ' + (r.error || 'błąd') + (/token/i.test(r.error || '') ? ' – wklej kod jeszcze raz z tego kreatora i wdróż „Nową wersję” (Wdróż → Zarządzaj wdrożeniami → ✎ → Wersja: nowa).' : '');
      else { k.ok = true; connect(); UI.krMsg = ''; k.krok = 6; }
      save(true); render();
    });
  }
  /** Połączenie: adres + token, wspólnota z nazwą, Ty jako odpowiedzialny, lista wysyłana do arkusza. */
  function connect() {
    const k = K();
    S.syncUrl = k.url; S.syncToken = k.token;
    const w = curW();
    if (w) {
      if (k.nazwa) w.nazwa = k.nazwa;
      if (w.key === undefined || w.key === null) w.key = newKey();
      w.send = true; w.sync = { ts: 0, by: '' };
    }
    if (k.ja) {
      S.owner = k.ja;
      if (S.bracia.indexOf(k.ja) < 0) S.bracia.push(k.ja);
      S.role = S.role || {}; const r = S.role[k.ja] = S.role[k.ja] || []; if (r.indexOf(k.rola || 'Odpowiedzialny') < 0) r.push(k.rola || 'Odpowiedzialny');
    }
    save(true);
    setRola('prowadze');
    if (w) pushCommunity(w, true);
  }

  function act(a, v) {
    const k = K();
    switch (a) {
      case 'kr-go': k.krok = +v; save(true); render(); return true;
      case 'kr-rola': k.rola = v; save(true); render(); return true;
      case 'kr-start': {
        const n = (document.getElementById('krNazwa').value || '').trim(), ja = (document.getElementById('krJa').value || '').trim();
        if (!n || !ja) { toast('Wpisz nazwę wspólnoty i swoje imię.'); return true; }
        k.nazwa = n; k.ja = ja; k.rola = k.rola || 'Odpowiedzialny';
        if (!k.token) k.token = (uuid() + uuid()).replace(/-/g, '').slice(0, 40);
        k.krok = 1; save(true); render(); return true;
      }
      case 'kr-copy': {
        const t = gsCode();
        try { if (A && A.copyText) A.copyText(t); else navigator.clipboard.writeText(t); toast('Skopiowano kod (' + Math.round(t.length / 1000) + ' tys. znaków) – wklej w edytorze Apps Script.'); } catch (e) { toast('Nie udało się skopiować – użyj „Pokaż kod”.'); }
        return true;
      }
      case 'kr-send': {
        const t = 'Trójnóg – kod do Apps Script (wspólnota „' + (k.nazwa || '') + '”).\nWklej całość w Rozszerzenia → Apps Script → Kod.gs, zapisz i wdróż jako aplikację internetową (Wykonaj jako: Ja, Dostęp: Każdy).\n\n' + gsCode();
        if (A && A.share) A.share(t); else { try { navigator.clipboard.writeText(t); toast('Skopiowano.'); } catch (e) { /* */ } }
        return true;
      }
      case 'kr-test': test(); return true;
      case 'kr-qr': showQr(curW()); return true;
      case 'kr-reset': confirmBox('Od nowa?', 'Kreator zacznie się od początku z nowym kluczem. Obecne połączenie z arkuszem zostaje, dopóki nie połączysz nowego.', 'Od nowa', () => { S.kreator = { krok: 0 }; UI.krMsg = ''; save(true); render(); }); return true;
    }
    return false;
  }
  window.KREATOR = { view: view, act: act };
})();
