(() => {
  'use strict';
  const root = document.getElementById('crypto-workspace');
  if (!root) return;
  const metadata = {
    rho: {name: 'Pollard’s Rho', subtitle: 'Dwie osoby chodzą po tej samej mapie. Gdy staną w jednym miejscu, pojawia się wskazówka do tajnego numeru.', max: 18, suggested: 7, endpoint: '/cryptanalysis/pollard-rho', tip: 'Kolizja to po prostu spotkanie: dwie różne drogi prowadzą do tego samego punktu.'},
    pohlig: {name: 'Pohlig–Hellman', subtitle: 'Zamiast zgadywać cały numer, rozwiązujemy kilka krótkich zagadek i łączymy odpowiedzi.', max: 41, suggested: 17, endpoint: '/cryptanalysis/pohlig-hellman', tip: 'Reszta z dzielenia mówi, ile zostaje po podzieleniu liczby na równe grupy.'},
    timing: {name: 'Timing Attack', subtitle: 'Obserwujemy, jak sposób liczenia może zostawiać drobne ślady w czasie wykonywania.', max: 18, suggested: 13, endpoint: '/cryptanalysis/timing', tip: 'To eksperyment o wycieku informacji, nie narzędzie do odczytywania prawdziwych kluczy.'}
  };
  const state = {method:'rho', data:null, step:0, playing:false, timer:null};
  const el = (id) => document.getElementById(id);
  const htmlEscape = (s) => String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmtPoint = p => p === null ? 'O — punkt neutralny' : `(${p[0]}, ${p[1]})`;
  function stop() { if (state.timer) clearInterval(state.timer); state.timer=null; state.playing=false; }
  document.querySelectorAll('[data-crypto]').forEach(button => button.addEventListener('click', () => {
    const method=button.dataset.crypto;
    if (method === state.method) return;
    stop(); state.method=method; state.data=null; state.step=0;
    document.querySelectorAll('[data-crypto]').forEach(item => {
      const active=item.dataset.crypto===method;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    renderWelcome();
  }));
  function renderWelcome() {
    const m=metadata[state.method];
    root.innerHTML = `
      <div class="crypto-intro"><h2>${m.name}</h2><p>${m.subtitle}</p><p class="crypto-simple"><strong>Po ludzku:</strong> ${m.tip}</p></div>
      <div class="crypto-settings">
        <div><label for="crypto-key">Sekretny numer <span class="crypto-help" title="To tylko mała liczba do nauki, nie prawdziwy klucz.">ⓘ</span></label>
        <div class="crypto-number"><input type="range" id="crypto-slider" min="1" max="${m.max}" value="${m.suggested}"><input type="number" id="crypto-key" min="1" max="${m.max}" step="1" value="${m.suggested}"></div>
        <p class="crypto-hint">Przesuń suwak albo wpisz liczbę od 1 do ${m.max}. Potem sprawdź, czy uda się ją znaleźć.</p></div>
        ${state.method==='timing' ? '<div><label for="crypto-reps">Powtórzenia pomiaru</label><select id="crypto-reps"><option value="20">20 — szybki podgląd</option><option value="80" selected>80 — standard</option><option value="200">200 — więcej pomiarów</option></select><p class="crypto-hint">Więcej prób daje lepszy obraz szumu, ale nadal nie gwarantuje prawdziwego ataku.</p></div>' : ''}
        <button id="crypto-run" class="primary" type="button">▶ Rozpocznij doświadczenie</button>
        <p id="crypto-status" role="status" class="crypto-status"></p>
      </div>
      <div class="crypto-understand"><h3>Zanim zaczniesz: trzy ważne pojęcia</h3>
        <details><summary>Co to jest klucz prywatny i publiczny?</summary><p>Klucz prywatny jest tajną liczbą, np. 7. Klucz publiczny powstaje po wykonaniu na tej liczbie specjalnych działań. Dużo łatwiej policzyć klucz publiczny, niż odtworzyć tajną liczbę na prawdziwej, dużej krzywej.</p></details>
        <details><summary>Co oznacza punkt G i zapis Q = d × G?</summary><p>G to ustalony punkt startowy. d to tajna liczba. Mnożenie punktu nie działa jak zwykłe mnożenie dwóch liczb — oznacza wielokrotne dodawanie punktu do siebie. Q jest wynikiem, który może poznać każdy.</p></details>
        <details><summary>Dlaczego używamy tak małych liczb?</summary><p>Na małych liczbach możesz zobaczyć wszystkie kroki. W prawdziwych systemach liczby są ogromne. Sukces ataku na nasz szkolny przykład nie oznacza złamania rzeczywistej kryptografii.</p></details>
      </div>`;
    const slider=el('crypto-slider'), input=el('crypto-key');
    slider.addEventListener('input', () => input.value=slider.value);
    input.addEventListener('input', () => {if (input.value!=='' && +input.value>=1 && +input.value<=m.max) slider.value=input.value;});
    el('crypto-run').addEventListener('click', perform);
  }
  async function perform() {
    const m=metadata[state.method], key=Number(el('crypto-key').value);
    const status=el('crypto-status');
    if (!Number.isInteger(key) || key<1 || key>m.max) {status.textContent=`Wpisz liczbę całkowitą od 1 do ${m.max}.`;return;}
    const button=el('crypto-run');button.disabled=true;
    status.textContent='Obliczam kroki doświadczenia…';
    try {
      const response=await fetch(m.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:key,repetitions:Number(el('crypto-reps')?.value || 80)})});
      let data=await response.json();
      if (!response.ok) throw new Error(typeof data.detail==='string' ? data.detail : 'Nie udało się wykonać doświadczenia.');
      stop();state.data=data;state.step=0;renderResult();
    } catch (e) {status.textContent=`Błąd: ${e.message}`;button.disabled=false;}
  }
  function stepsList(d) {
    if (state.method==='rho') return d.trace.map(row=>({name:`Ruch ${row.index}`,detail:row.text}));
    if (state.method==='pohlig') return [
      {name:'Poznaj liczbę 42',detail:'Dzielimy rząd punktu na mniejsze części.'},
      ...d.factors.map(row=>({name:`Poznaj resztę z dzielenia przez ${row.modulus}`,detail:`Przeglądamy krótką listę kandydatów 0…${row.modulus-1}.`})),
      {name:'Połącz wyniki',detail:'Składamy trzy proste odpowiedzi w jedną.'}];
    return [
      {name:'Odczytaj bity',detail:'Sprawdź, kiedy wykonywane jest dodatkowe dodawanie.'},
      {name:'Porównaj pracę',detail:'Zobacz, czym różni się liczba operacji.'},
      {name:'Zobacz pomiary',detail:'Porównaj powtarzane pomiary czasów.'},
      {name:'Wyciągnij wniosek',detail:'Dowiedz się, dlaczego samo mierzenie czasu nie wystarcza do złamania klucza.'}];
  }
  function pointSvg(d,row) {
    const p=d.curve.p;
    const points=[...Array(p)].flatMap(x=>[...Array(p)].filter(y=>(y*y-x*x*x-d.curve.a*x-d.curve.b)%p===0).map(y=>[x,y]));
    const scale=245/(p-1), cx=x=>32+x*scale,cy=y=>280-y*scale;
    const dots=points.map(pt=>`<circle cx="${cx(pt[0])}" cy="${cy(pt[1])}" r="3" class="crypto-plot-dot"/>`).join('');
    let highlights='';
    if (row) {
      [[row.tortoise,'crypto-tortoise'],[row.hare,'crypto-hare']].forEach(([pt,klass])=>{if(pt) highlights+=`<circle cx="${cx(pt[0])}" cy="${cy(pt[1])}" r="8" class="${klass}"/>`;});
    }
    return `<svg class="crypto-plot" viewBox="0 0 310 305" role="img" aria-label="Punkty małej krzywej; wyróżnione pozycje żółwia i zająca">
     <line x1="32" y1="280" x2="290" y2="280" class="crypto-axis"/><line x1="32" y1="25" x2="32" y2="280" class="crypto-axis"/>
     <text x="292" y="289" class="crypto-svg-label">x</text><text x="22" y="20" class="crypto-svg-label">y</text>
     ${dots}${highlights}</svg>`;
  }
  function rhoScreen(d,step) {
    const row=d.trace[step],last=step===d.trace.length-1;
    return `<div class="crypto-trace-grid"><div class="crypto-map"><h3>Mapa punktów</h3>${pointSvg(d,row)}<div class="crypto-legend"><span>🟦 Żółw: ${fmtPoint(row.tortoise)}</span><span>🟠 Zając: ${fmtPoint(row.hare)}</span></div></div>
      <div class="crypto-step-card"><p class="crypto-overline">KROK ${row.index} / ${d.trace.length}</p><h3>${last?'🎉 Ścieżki się spotkały!':'Szukamy spotkania'}</h3><p>${row.text}</p>
      <p class="crypto-simple">${row.action}. ${row.update}.</p><div class="crypto-kv"><span>Żółw</span><strong>${row.tortoiseLabel}</strong><span>Jego opis</span><code>${row.a} × G + ${row.b} × Q</code><span>Zając</span><strong>${row.hareLabel}</strong><span>Jego opis</span><code>${row.a2} × G + ${row.b2} × Q</code></div>
      ${last?`<div class="crypto-answer"><h3>Klucz odzyskany: ${d.recovered}</h3><p>Dwa opisy tego samego punktu dają równanie. Przenosimy liczby na jedną stronę:</p><code>${d.denominator} × d ≡ ${d.numerator} (mod ${d.curve.n})</code><p>Odwrotność liczby ${d.denominator} to ${d.inverse} (w tej małej grupie). Otrzymujemy d = ${d.recovered}.</p><p>✅ Kontrola: d × G rzeczywiście daje punkt publiczny Q.</p></div>`:''}</div></div>`;
  }
  function phScreen(d,step) {
    if (step===0) return `<div class="crypto-step-card"><h3>Dlaczego 42 jest tu ważne?</h3><p>Gdy dodajemy punkt G do siebie 42 razy, wracamy do punktu neutralnego O. Dlatego w naszym przykładzie istnieją tylko 42 różne wartości tajnego numeru.</p><div class="crypto-factor"><span>42</span><span>=</span><span>2</span><span>×</span><span>3</span><span>×</span><span>7</span></div><p><strong>Sztuczka:</strong> zamiast sprawdzać aż 42 kandydatów na raz, rozwiązujemy trzy małe problemy.</p></div>`;
    if(step<=d.factors.length){
      const r=d.factors[step-1];return `<div class="crypto-step-card"><p class="crypto-overline">CZĘŚĆ ${step} Z ${d.factors.length}</p><h3>Co zostaje po podzieleniu klucza przez ${r.modulus}?</h3><p>Zmieniamy punkty tak, żeby pozostało tylko ${r.modulus} możliwości. Możesz zobaczyć każdy sprawdzony numer:</p>
       <div class="crypto-kv"><span>Nowy punkt startowy</span><strong>${r.generatorLabel}</strong><span>Nowy punkt publiczny</span><strong>${r.publicLabel}</strong></div>
       <div class="crypto-candidates">${r.candidates.map(item=>`<div class="crypto-candidate ${item.match?'good':''}"><strong>${item.candidate}</strong><span>${item.pointLabel}</span>${item.match?'<b>✓ pasuje</b>':''}</div>`).join('')}</div>
       <div class="crypto-answer"><strong>Odkryta wskazówka: d daje resztę ${r.residue} po podzieleniu przez ${r.modulus}.</strong><p>To jeszcze nie cały klucz, ale znamy kolejną jego właściwość.</p></div></div>`;
    }
    return `<div class="crypto-step-card"><h3>Składamy układankę</h3><p>Mamy już wszystkie trzy wskazówki. Szukamy jednej liczby od 0 do 41, która spełnia wszystkie naraz.</p>
      <div class="crypto-factor">${d.factors.map(r=>`<span>d mod ${r.modulus} = ${r.residue}</span>`).join('')}</div>
      <details><summary>Jak dokładnie łączymy reszty?</summary><p>W matematyce służy do tego chińskie twierdzenie o resztach. Każdy warunek zamieniamy na składnik, a potem dodajemy składniki i bierzemy resztę z dzielenia przez 42.</p>
      ${d.crt.map(r=>`<p><code>${r.residue} × ${r.M} × ${r.inverse} = ${r.term}</code> (warunek modulo ${r.modulus})</p>`).join('')}</details>
      <div class="crypto-answer"><h3>Odzyskany klucz: ${d.recovered}</h3><p>✅ Podstawiliśmy go do działania d × G i otrzymaliśmy właściwy punkt publiczny.</p></div></div>`;
  }
  function timingScreen(d,step) {
    if(step===0) return `<div class="crypto-step-card"><h3>Komputer widzi klucz jako zera i jedynki</h3><p>Klucz ${d.secret} można zapisać jako <strong>${d.secret.toString(2)}</strong>. Algorytm odczytuje bity od prawej strony. Gdy widzi 1, wykonuje dodatkowe dodanie punktu.</p><div class="crypto-bits">${d.operations.map(r=>`<div class="crypto-bit"><b class="${r.bit?'one':''}">${r.bit}</b><small>bit ${r.bitIndex}</small><span>${r.bit?'dodanie':'bez dodania'}</span></div>`).join('')}</div><p>To pokazuje zależność między tajnym numerem a przebiegiem obliczeń.</p></div>`;
    if(step===1) return `<div class="crypto-step-card"><h3>Dwa sposoby liczenia</h3><p>Najprostszy algorytm pomija dodawanie przy bicie 0. Z kolei algorytm o regularnym przebiegu może wykonywać taki sam zestaw działań przy każdym bicie.</p>
      <div class="crypto-bars"><div><strong>Prosty double-and-add</strong><span>${d.branchy.doubles} podwojeń i ${d.branchy.adds} dodawań</span><div class="crypto-bar"><i style="width:${100*(d.branchy.doubles+d.branchy.adds)/(2*d.regular.doubles)}%"></i></div></div><div><strong>Regularny schemat (idea)</strong><span>${d.regular.doubles} podwojeń i ${d.regular.adds} dodawań</span><div class="crypto-bar"><i style="width:100%"></i></div></div></div><p class="crypto-simple">To porównanie liczby operacji, nie gwarancja bezpiecznego czasu wykonania.</p></div>`;
    if(step===2) {
      const max=Math.max(...d.measurements.map(x=>x.medianNs));
      return `<div class="crypto-step-card"><h3>Prawdziwy pomiar czasu w Pythonie</h3><p>Uruchomiliśmy każdą wersję klucza ${d.repetitions} razy. Pokazujemy medianę: środkowy wynik po ustawieniu pomiarów od najkrótszego do najdłuższego.</p>
      <div class="crypto-bars">${d.measurements.map(m=>`<div><strong>Klucz ${m.key} (bity ${m.bits})</strong><span>${m.ones} bitów „1” · mediana ${m.medianNs.toLocaleString('pl-PL')} ns</span><div class="crypto-bar"><i style="width:${Math.max(3,100*m.medianNs/max)}%"></i></div><small>Najkrócej: ${m.minNs.toLocaleString('pl-PL')} ns · najdłużej: ${m.maxNs.toLocaleString('pl-PL')} ns</small></div>`).join('')}</div><p class="crypto-simple">Wyniki są prawdziwymi lokalnymi pomiarami serwera, ale mogą się zmieniać za każdym uruchomieniem.</p></div>`;
    }
    return `<div class="crypto-step-card"><h3>Co możemy wywnioskować?</h3><p>Czas może zdradzać coś o sposobie obliczeń, ale nie wystarczy spojrzeć na jedną liczbę, żeby odzyskać tajny klucz.</p><div class="crypto-note">${htmlEscape(d.warning)}</div><h3>Jak się chronić?</h3><p>Stosować sprawdzone biblioteki kryptograficzne i rozwiązania projektowane z myślą o ograniczaniu wycieku informacji. Sam schemat ze stałą liczbą operacji nie wystarczy, jeśli jego implementacja nadal zachowuje się różnie zależnie od sekretu.</p><p><strong>W tym doświadczeniu nie odzyskujemy klucza z czasów.</strong> Poznajemy mechanizm potencjalnego wycieku.</p></div>`;
  }
  function renderResult() {
    const d=state.data,m=metadata[state.method], steps=stepsList(d), i=state.step;
    const story=state.method==='rho' ? rhoScreen(d,i) : state.method==='pohlig' ? phScreen(d,i) : timingScreen(d,i);
    root.innerHTML=`<div class="crypto-intro"><p class="crypto-overline">${m.name.toUpperCase()} · WYNIK DOŚWIADCZENIA</p><h2>Obserwuj, co dzieje się krok po kroku</h2><p>Znasz punkt startowy G i punkt publiczny Q. Spróbuj przewidzieć ukrytą liczbę, zanim przejdziesz do końca!</p></div>
      <div class="crypto-public"><div><small>Mała krzywa</small><strong>y² = x³ + ${d.curve.a}x + ${d.curve.b} (mod ${d.curve.p})</strong></div><div><small>G — start</small><strong>(${d.curve.gx}, ${d.curve.gy})</strong></div><div><small>Q — wynik publiczny</small><strong>${fmtPoint(d.public)}</strong></div></div>
      <div class="crypto-progress-label"><strong>${steps[i].name}</strong><span>${i+1} z ${steps.length}</span></div>
      <div class="crypto-progress"><div style="width:${100*(i+1)/steps.length}%"></div></div>
      <div class="crypto-view">${story}</div>
      <div class="crypto-controls"><button id="crypto-prev" class="secondary" type="button" ${i===0?'disabled':''}>← Poprzedni krok</button><button id="crypto-next" class="primary" type="button" ${i>=steps.length-1?'disabled':''}>Następny krok →</button><button id="crypto-auto" class="secondary" type="button">${state.playing?'⏸ Zatrzymaj':'▶ Odtwórz kroki'}</button><button id="crypto-again" class="secondary" type="button">↻ Zmień liczbę</button></div>
      <div class="crypto-lesson"><h3>Co zapamiętać?</h3><p>${d.story[Math.min(d.story.length-1,Math.floor(i/steps.length*d.story.length))]}</p>
      <details><summary>Pokaż podsumowanie wszystkich etapów</summary><ol>${d.story.map(x=>`<li>${htmlEscape(x)}</li>`).join('')}</ol></details></div>
      `;
    el('crypto-prev').addEventListener('click',()=>go(-1)); el('crypto-next').addEventListener('click',()=>go(1));
    el('crypto-again').addEventListener('click',()=>{stop();state.data=null;renderWelcome();});
    el('crypto-auto').addEventListener('click',()=>{if(state.playing){stop();renderResult();return;}state.playing=true;state.timer=setInterval(()=>{if(state.step>=steps.length-1){stop();renderResult();return;}go(1);},1050);renderResult();});
  }
  function go(amount){const max=stepsList(state.data).length-1;state.step=Math.min(max,Math.max(0,state.step+amount));if(state.step===max)stop();renderResult();}
  renderWelcome();
})();
