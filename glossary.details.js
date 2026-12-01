/* Rozszerzony słowniczek ECC. Wizualizacje działają lokalnie, bez bibliotek. */
'use strict';
(() => {
  const panel = document.getElementById('panel-glossary');
  const grid = document.getElementById('glossaryContainer');
  if (!panel || !grid) return;

  // Każde hasło ma niezależne, rozbudowane objaśnienie i przykład.
  const DATA = {
    krzywa: { title:'Krzywa eliptyczna', intro:'Krzywa eliptyczna nie jest elipsą. To zbiór punktów spełniających określone równanie algebraiczne. W kryptografii wykorzystujemy jego odpowiednik nad ciałem skończonym.', formula:'y² = x³ + ax + b', sections:[['Krzywa nad liczbami rzeczywistymi','Rysując rozwiązania dla rzeczywistych x i y otrzymujemy gładką figurę. Zmiana a i b zmienia jej kształt. Aby krzywa nie miała osobliwości, wymagamy 4a³ + 27b² ≠ 0.'],['Krzywa nad ciałem skończonym','W ECC współrzędne są liczbami modulo p. Zamiast nieprzerwanej linii widzimy skończony zbiór punktów. Działania na punktach pozostają zdefiniowane algebraicznie.'],['Przykłady','Dla a = −1, b = 1: y² = x³ − x + 1. Dla a = 2, b = 2 oraz p = 17: y² ≡ x³ + 2x + 2 (mod 17). Punkt (5,1) spełnia drugie równanie.']], visual:'curve', related:['p','punkt','g','lambda'], video:true },
    ecc: { title:'Kryptografia krzywych eliptycznych (ECC)', intro:'ECC wykorzystuje grupę punktów na krzywej eliptycznej do budowania mechanizmów kryptografii asymetrycznej. Nie oznacza jednego konkretnego algorytmu szyfrowania.', formula:'Q = dG', sections:[['Dwie strony problemu','Znając prywatne d i publiczny punkt bazowy G, łatwo obliczyć Q. Odzyskanie d z G i Q na odpowiednio dobranej krzywej jest obliczeniowo bardzo trudne dla klasycznych komputerów.'],['Do czego służy ECC?','ECDH umożliwia uzgodnienie sekretu, ECDSA pozwala podpisywać wiadomości, a schematy hybrydowe łączą ECC z szyfrem symetrycznym, np. AES-GCM.'],['Ważne rozróżnienie','Gładka krzywa na wykresie służy intuicji. Prawdziwe klucze w tej aplikacji korzystają z dużych parametrów i biblioteki kryptograficznej, a nie z małej demonstracyjnej krzywej.']], visual:'keys', related:['d','q','ecdlp','ecdh'], video:true },
    p: { title:'Moduł p', intro:'W przykładach ECC nad Fₚ wybieramy liczbę pierwszą p. Każda współrzędna należy do zbioru 0, 1, …, p−1.', formula:'y² ≡ x³ + ax + b (mod p)', sections:[['Dlaczego liczba pierwsza?','Dla liczby pierwszej p każda niezerowa reszta ma odwrotność modularną. Dzięki temu możemy wykonywać dzielenie w sensie algebraicznym.'],['Przykład','Przy p = 17 liczby 18 i 1 oznaczają ten sam element pola, ponieważ 18 mod 17 = 1.'],['W rzeczywistych systemach','Parametry są wielokrotnie większe: często stosuje się pola z około 256-bitową liczbą pierwszą.']],visual:'field', related:['modulo','odwrotnosc','krzywa'] },
    modulo: { title:'Modulo', intro:'Modulo jest resztą z dzielenia całkowitego. W arytmetyce ECC działania sprowadzamy do reprezentantów w przedziale od 0 do p−1.',formula:'23 mod 17 = 6', sections:[['Przykłady','35 mod 17 = 1, a −3 mod 17 = 14. Można to sobie wyobrazić jako zegar z p pozycjami.'],['Dodawanie i mnożenie','(13 + 9) mod 17 = 5, natomiast (6 × 4) mod 17 = 7.'],['Praktyczna uwaga','Modulo nie jest zwykłym obcinaniem cyfr. Przy liczbach ujemnych rezultat matematyczny wybieramy jako nieujemną resztę.']],visual:'mod',related:['p','odwrotnosc'] },
    punkt: { title:'Punkt P lub Q', intro:'Punkt krzywej to para współrzędnych spełniających jej równanie. W odróżnieniu od zwykłych wektorów dodawanie punktów ECC ma specjalną definicję.',formula:'P = (xₚ, yₚ)',sections:[['Sprawdzenie punktu','Dla y² ≡ x³ + 2x + 2 (mod 17) punkt P=(5,1) należy do krzywej: 1² = 1, a 5³+2×5+2 = 137 ≡ 1 (mod 17).'],['Dodawanie','Po obliczeniu odpowiedniego współczynnika λ wyznaczamy nowy punkt P+Q.'],['Punkt w nieskończoności','Specjalny symbol O pełni rolę zera: P + O = P.']],visual:'field',related:['o','lambda','skalar'] },
    o: { title:'Punkt O',intro:'Punkt w nieskończoności O nie jest zwykłą parą (x,y). Stanowi element neutralny grupy punktów krzywej.',formula:'P + O = O + P = P',sections:[['Po co jest potrzebny?','Własności grupy wymagają elementu neutralnego. Umożliwia także zdefiniowanie zerokrotności punktu: 0P = O.'],['Punkt przeciwny','Dla P=(x,y) nad Fₚ punktem przeciwnym jest −P=(x,−y mod p). Ich suma to O.'],['Sytuacja szczególna','Gdy P i Q mają to samo x, ale przeciwne y, ich suma wynosi O.']],visual:'field',related:['punkt','skalar'] },
    g: { title:'Punkt bazowy G',intro:'G to uzgodniony punkt startowy o odpowiednio dużym rzędzie n. Użytkownik wybiera liczbę prywatną d i wyznacza Q=dG.',formula:'Q = dG',sections:[['Parametry publiczne','Typowe parametry obejmują równanie krzywej, pole, punkt G oraz rząd n. Sam punkt G nie jest tajemnicą.'],['Mały przykład','Na krzywej y²=x³+2x+2 modulo 17 punkt G=(5,1) ma rząd 19. Kolejne wielokrotności ilustruje demonstracja.'],['Dlaczego rząd ma znaczenie?','Rząd punktu mówi, po ilu dodaniach wracamy do O. Klucze prywatne wybiera się w odpowiednim przedziale zależnym od n.']],visual:'multiply',related:['d','q','skalar'] },
    skalar: { title:'Mnożenie punktu przez skalar',intro:'kP oznacza sumę k identycznych punktów P. Nie mnożymy osobno współrzędnych x i y.',formula:'5P = P + P + P + P + P',sections:[['Przykład','Dla P=(5,1), krzywej y²=x³+2x+2 modulo 17: 2P=(6,3), 3P=(10,6), 4P=(3,1), 5P=(9,16).'],['Efektywność','Algorytm double-and-add oblicza kP za pomocą około log₂(k) etapów, zamiast k−1 dodawań.'],['Asymetria','Obliczenie Q=dG jest łatwe, ale odzyskanie d z Q i G dla dużej grupy jest trudne.']],visual:'multiply',related:['double','d','ecdlp'] },
    double: { title:'Double-and-add',intro:'Algorytm wykorzystuje zapis binarny liczby k. W każdym kroku podwajamy akumulator i, jeśli bit jest równy 1, dodajemy P.',formula:'13 = (1101)₂ = 8 + 4 + 1',sections:[['Przejście po bitach','Dla każdego bitu od najbardziej znaczącego: R ← 2R; jeśli bit=1, R ← R+P. Startujemy od R=O.'],['Dlaczego działa?','Wynika z własności 2R = R+R. Metoda pozwala wykorzystać podwojenia i ominąć wiele kolejnych dodawań.'],['W bezpieczeństwie','Implementacje kryptograficzne wymagają dodatkowych zabezpieczeń przed wyciekami bocznymi, np. poprzez czas wykonania.']],visual:'multiply',related:['skalar','g','lambda'] },
    lambda: { title:'Lambda λ',intro:'Lambda opisuje nachylenie prostej w intuicyjnej konstrukcji dodawania punktów. Nad Fₚ obliczamy ją przez odwrotność modularną.',formula:'λ = (y₂−y₁)·(x₂−x₁)⁻¹ mod p',sections:[['Dodawanie różnych punktów','Gdy x₁ ≠ x₂: λ=(y₂−y₁)/(x₂−x₁), następnie x₃=λ²−x₁−x₂ oraz y₃=λ(x₁−x₃)−y₁. Wszystko modulo p.'],['Podwajanie','Dla P=Q używamy λ=(3x₁²+a)·(2y₁)⁻¹ modulo p, o ile mianownik nie jest zerem.'],['Przykład','Dla P=(5,1), a=2, p=17: λ=(3×25+2)/(2×1) ≡ 77×9 ≡ 13. Stąd 2P=(6,3).']],visual:'multiply',related:['odwrotnosc','punkt'] },
    odwrotnosc: { title:'Odwrotność modularna',intro:'Odwrotność a modulo p to taka liczba u, że a·u ≡ 1 (mod p). Umożliwia „dzielenie” w polu skończonym.',formula:'2⁻¹ ≡ 9 (mod 17)',sections:[['Sprawdzenie','2 × 9 = 18, a 18 mod 17 = 1.'],['Kiedy istnieje?','Odwrotność modulo m istnieje wtedy i tylko wtedy, gdy NWD(a,m)=1. Przy pierwszym p każdy niezerowy element posiada odwrotność.'],['Jak ją policzyć?','W praktyce używa się rozszerzonego algorytmu Euklidesa lub potęgowania modularnego.']],visual:'mod',related:['modulo','lambda'] },
    d: { title:'Skalar d — klucz prywatny',intro:'Klucz prywatny jest tajną liczbą całkowitą. Musi być wygenerowany w sposób kryptograficznie bezpieczny i przechowywany poufnie.',formula:'Q = dG,  1 ≤ d < n',sections:[['Rola d','Tylko posiadacz d potrafi w zwykłym protokole ECDH obliczyć wspólny sekret na podstawie punktu publicznego drugiej strony.'],['Przykład demonstracyjny','Dla G=(5,1), d=5 na małej krzywej modulo 17 otrzymujemy Q=(9,16).'],['Uwaga','Małych wartości z przykładów nie wolno stosować do zabezpieczania realnych danych. W projekcie prywatny klucz PEM jest dodatkowo szyfrowany hasłem.']],visual:'multiply',related:['g','q','pem','ecdlp'] },
    q: { title:'Klucz publiczny Q',intro:'Klucz publiczny jest punktem Q=dG. Można go rozpowszechniać, ale musi pochodzić od oczekiwanego właściciela, jeśli wymagamy uwierzytelnienia.',formula:'Q = dG',sections:[['Jak powstaje?','Wybieramy prywatne d i obliczamy d-krotność publicznego G.'],['Przykład','Na krzywej demonstracyjnej G=(5,1), d=5 ⇒ Q=(9,16).'],['Czego nie daje sam klucz publiczny?','Bez odpowiedniego klucza prywatnego nie da się w praktyce obliczyć sekretu ECDH na bezpiecznej krzywej. Publiczny punkt nie jest hasłem ani kluczem AES.']],visual:'multiply',related:['d','g','ecdh'] },
    ecdlp: { title:'ECDLP',intro:'Problem logarytmu dyskretnego na krzywej: znając G i Q=dG, znajdź d. To główne założenie trudności obliczeniowej klasycznych zastosowań ECC.',formula:'Dane: G, Q. Znajdź: d takie, że Q=dG.',sections:[['Mała i duża grupa','Na naszej demonstracyjnej grupie 19-elementowej można sprawdzić każdą wielokrotność G. Dla bezpiecznych parametrów przestrzeń jest ogromna.'],['Złożoność','W ogólnych grupach eliptycznych najlepsze znane klasyczne ataki ogólnego przeznaczenia wymagają około √n pracy.'],['Komputery kwantowe','Wystarczająco duży, odporny na błędy komputer kwantowy z algorytmem Shora zmieniłby to założenie bezpieczeństwa.']],visual:'multiply',related:['d','q','skalar'] },
    pem: { title:'PEM',intro:'PEM to tekstowa postać zakodowanych binarnych danych klucza lub certyfikatu. Składa się z nagłówka, treści Base64 i stopki.',formula:'-----BEGIN PUBLIC KEY-----',sections:[['Klucz publiczny','Zwykle serializowany jako SubjectPublicKeyInfo, otoczony BEGIN/END PUBLIC KEY.'],['Klucz prywatny','Często używa PKCS#8: BEGIN PRIVATE KEY lub BEGIN ENCRYPTED PRIVATE KEY, jeśli materiał został zaszyfrowany.'],['W praktyce','Base64 nie szyfruje danych! Bezpieczeństwo klucza prywatnego wynika z odpowiedniego algorytmu szyfrowania i hasła, a nie samego PEM.']],visual:'keys',related:['d','q','sec1'] },
    ecdh: { title:'ECDH — wymiana wspólnego sekretu',intro:'Alicja i Bob mogą obliczyć ten sam punkt, nie przesyłając swoich prywatnych skalarów przez sieć.',formula:'dₐQᵦ = dₐdᵦG = dᵦQₐ',sections:[['Krok 1','Alicja tworzy dₐ i Qₐ=dₐG. Bob tworzy dᵦ i Qᵦ=dᵦG. Wymieniają wyłącznie punkty publiczne.'],['Krok 2','Alicja liczy S=dₐQᵦ, a Bob S=dᵦQₐ. Oba wyniki są identyczne.'],['Krok 3','Z uzyskanego materiału, zwykle ze współrzędnej x punktu S, wyprowadza się klucz symetryczny za pomocą KDF. Sam ECDH nie uwierzytelnia rozmówców i bez tego jest podatny na MITM.']],visual:'ecdh',related:['sekret','hkdf','ephemeral'] ,video:true},
    sekret: { title:'Wspólny sekret',intro:'To rezultat operacji ECDH obliczony osobno przez obie strony. Nie jest wysyłany wprost.',formula:'S = dₐQᵦ = dᵦQₐ',sections:[['Nie myl punktu z kluczem AES','Punkt S lub jego współrzędna x stanowi materiał wejściowy dla KDF. Klucz szyfrujący otrzymujemy dopiero po wyprowadzeniu.'],['Dlaczego pasuje obu stronom?','Działania w grupie są łączne: dₐ(dᵦG)=dᵦ(dₐG).'],['Bezpieczeństwo','Wyliczenie sekretu wymaga odpowiedniego klucza prywatnego oraz sprawdzenia poprawności punktów wejściowych.']],visual:'ecdh',related:['ecdh','hkdf','aes'] },
    ephemeral: { title:'Klucz efemeryczny',intro:'Jednorazowa para kluczy użyta tylko do pojedynczej sesji lub szyfrowania. W projekcie nadawca tworzy efemeryczny klucz do uzgodnienia sekretu.',formula:'E = eG,  S = eQᵦ',sections:[['Mechanizm','Nadawca generuje nowe e i wysyła E=eG. Odbiorca liczy dᵦE, a nadawca eQᵦ.'],['Własność bezpieczeństwa','Samo użycie jednorazowego klucza nadawcy nie gwarantuje pełnej forward secrecy. Gdy odbiorca używa stałego klucza prywatnego, jego późniejsze ujawnienie może pozwolić odtworzyć dawne sekrety na podstawie zapisanych E.'],['Gdzie jest używany?','W schematach hybrydowych, np. jednorazowy ECDH + HKDF + AES-GCM.']],visual:'ecdh',related:['ecdh','d','hkdf'] },
    hkdf: { title:'HKDF',intro:'HKDF to funkcja wyprowadzania klucza oparta na HMAC. Zamienia sekret wejściowy w materiał kluczowy przeznaczony do konkretnego zastosowania.',formula:'OKM = HKDF(IKM, salt, info, length)',sections:[['Extract','Pierwsza faza używa soli i HMAC do otrzymania pseudolosowego klucza PRK.'],['Expand','Druga faza rozwija PRK do pożądanej liczby bajtów. W projekcie otrzymujemy 32 bajty dla AES-256.'],['Ważne','HKDF nie zwiększa entropii słabego sekretu. Dodatkowy parametr info służy rozdzieleniu kontekstów użycia kluczy.']],visual:'pipeline',related:['sekret','salt','aes'] },
    aes: { title:'AES-GCM',intro:'AES-GCM jest uwierzytelnionym szyfrowaniem symetrycznym: zapewnia poufność i integralność danych przy poprawnym użyciu.',formula:'(ciphertext, tag) = AES-GCM(key, nonce, plaintext, AAD)',sections:[['Szyfrowanie','Wykorzystuje klucz AES, nonce i dane wejściowe. Wynikiem jest szyfrogram wraz z tagiem uwierzytelnienia.'],['Odszyfrowanie','Weryfikacja tagu wykrywa niezgodność klucza, AAD, nonce lub zmianę szyfrogramu. Nie wolno używać niezweryfikowanego tekstu jawnego.'],['Bezpieczeństwo','Nie używaj ponownie tego samego nonce z tym samym kluczem. W projekcie nonce ma 12 losowych bajtów.']],visual:'pipeline',related:['nonce','aad','hkdf'] },
    nonce: { title:'Nonce',intro:'Nonce to wartość, która dla tego samego klucza AES-GCM nie może się powtórzyć. Nie musi być tajna.',formula:'nonce: 96 bitów (12 bajtów)',sections:[['Po co jest nonce?','Dzięki niemu dwa szyfrowania różnych lub takich samych wiadomości mogą używać różnych strumieni szyfrujących.'],['Typowy wybór','96-bitowy nonce jest standardowym rozmiarem w AES-GCM. Można stosować liczniki albo losowanie przy odpowiedniej kontroli ryzyka kolizji.'],['Błąd krytyczny','Powtórne użycie pary klucz+nonce narusza bezpieczeństwo AES-GCM.']],visual:'pipeline',related:['aes','salt'] },
    salt: { title:'Salt — sól HKDF',intro:'Sól jest dodatkową wartością wejściową HKDF, która pomaga rozdzielić wyprowadzane klucze.',formula:'HKDF(secret, salt, info) → key',sections:[['W projekcie','Dla operacji szyfrowania losowana jest nowa sól o długości 16 bajtów.'],['Czy jest tajna?','Nie. Można zapisać ją obok szyfrogramu; jej zadaniem nie jest bycie hasłem.'],['Różnica wobec nonce','Salt trafia do HKDF, a nonce bezpośrednio do AES-GCM. To dwa różne parametry o różnych rolach.']],visual:'pipeline',related:['hkdf','nonce'] },
    aad: { title:'AAD',intro:'Additional Authenticated Data to informacje niezaszyfrowane, ale objęte kontrolą integralności przez AES-GCM.',formula:'tag uwierzytelnia ciphertext + AAD',sections:[['Przykłady','Numer wersji protokołu, identyfikator kontekstu lub nagłówek pliku.'],['Co się dzieje po zmianie?','Jeżeli odbiorca poda inne AAD, weryfikacja tagu nie powiedzie się.'],['W tej aplikacji','AAD obejmuje nagłówek formatu ECCF (identyfikator formatu i wersję), aby wykrywać jego modyfikację.']],visual:'pipeline',related:['aes','sec1'] },
    sec1: { title:'SEC 1 — zapis punktu',intro:'Standard SEC 1 określa m.in. kodowanie punktów krzywych eliptycznych na ciągi bajtów.',formula:'04 || X || Y     albo     02/03 || X',sections:[['Postać nieskompresowana','Prefiks 0x04, potem współrzędne X i Y o ustalonej długości.'],['Postać skompresowana','Prefiks 0x02 lub 0x03 (parzystość Y) oraz X. Y wyznaczamy z równania krzywej.'],['Ważne','Przy odczycie punkt trzeba zweryfikować zgodnie z wymaganiami używanego protokołu.']],visual:'format',related:['compressed','punkt','pem'] },
    compressed: { title:'Kompresja punktu',intro:'Możemy zapisać X i informację pozwalającą wybrać jedną z dwóch możliwych wartości Y. Zmniejsza to rozmiar zapisu.',formula:'02/03 || X',sections:[['Dlaczego to działa?','Dla ustalonego X równanie wyznacza Y², a na polu o nieparzystej charakterystyce niezerowa reszta kwadratowa ma dwa pierwiastki przeciwne.'],['Przykład długości','Na krzywej z 256-bitowymi współrzędnymi punkt nieskompresowany ma zwykle 65 bajtów, a skompresowany 33 bajty.'],['Co oznacza prefiks?','0x02 wybiera parzyste Y, a 0x03 nieparzyste Y. Dla niektórych X punkt może w ogóle nie istnieć.']],visual:'format',related:['sec1','punkt'] },
  };

  const detail = document.createElement('section');
  detail.id = 'glossaryDetail';
  detail.className = 'glossary-detail hidden';
  detail.setAttribute('aria-live','polite');
  panel.appendChild(detail);
  const toolbar = panel.querySelector('.glossary-toolbar');
  const mainHeading = panel.querySelector('h1');
  const subtitle = mainHeading?.nextElementSibling;
  let selected = null, timer = null, activeFocusable = null;

  function el(tag, className, value) { const n=document.createElement(tag); if(className)n.className=className; if(value!==undefined)n.textContent=value; return n; }
  function btn(label, click, className='secondary') { const b=el('button',className,label);b.type='button';b.addEventListener('click',click);return b; }
  function clearTimer(){if(timer){clearInterval(timer);timer=null;}}
  function showList(){clearTimer();selected=null;detail.replaceChildren();detail.classList.add('hidden');grid.classList.remove('hidden');toolbar?.classList.remove('hidden');mainHeading?.classList.remove('hidden');subtitle?.classList.remove('hidden'); const url=new URL(location.href);url.searchParams.delete('pojecie');history.replaceState(null,'',url);activeFocusable?.focus();}
  window.openGlossaryDetail = function(id){
    const data=DATA[id];if(!data)return;
    clearTimer();selected=id;activeFocusable=document.activeElement;
    grid.classList.add('hidden');toolbar?.classList.add('hidden');mainHeading?.classList.add('hidden');subtitle?.classList.add('hidden');detail.classList.remove('hidden');detail.replaceChildren();
    const back=btn('← Wróć do słowniczka', showList,'glossary-back');detail.append(back);
    const header=el('div','glossary-detail-header');header.append(el('span','glossary-eyebrow','SŁOWNICZEK ECC · WYJAŚNIENIE'),el('h2','',data.title),el('p','',data.intro));detail.append(header);
    if(data.formula){const formula=el('div','glossary-formula',data.formula);detail.append(formula);}
    const layout=el('div','glossary-detail-layout'); const article=el('div','glossary-explanation');
    for(const [title,content] of data.sections){const s=el('section','glossary-text-section');s.append(el('h3','',title),el('p','',content));article.append(s);}
    layout.append(article); const side=el('aside','glossary-visual');side.append(el('h3','','Eksperymentuj'));layout.append(side);detail.append(layout);
    visuals[data.visual]?.(side);
    if(data.related?.length){const related=el('section','glossary-extra');related.append(el('h3','','Powiązane pojęcia'));const pills=el('div','glossary-related');for(const rid of data.related){const item=DATA[rid];if(item)pills.append(btn(item.title,()=>window.openGlossaryDetail(rid),'glossary-filter'));}related.append(pills);detail.append(related);}
    detail.append(btn('← Wszystkie pojęcia',showList,'glossary-back'));
    const url=new URL(location.href);url.searchParams.set('pojecie',id);history.replaceState(null,'',url);
    back.focus({preventScroll:true});detail.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  };

  // Matematyka małej demonstracyjnej krzywej: y²=x³+2x+2 (mod 17), G=(5,1), rząd 19.
  const P=17,A=2,B=2,G=[5,1];
  const mod=(a,p=P)=>((a%p)+p)%p;
  function inv(a,p=P){a=mod(a,p);if(!a)return null;for(let i=1;i<p;i++)if(mod(a*i,p)===1)return i;return null;}
  function add(U,V){if(!U)return V;if(!V)return U;const [x1,y1]=U,[x2,y2]=V;if(x1===x2&&mod(y1+y2)===0)return null;
    const numerator=U[0]===V[0]&&U[1]===V[1]?3*x1*x1+A:y2-y1;
    const denominator=U[0]===V[0]&&U[1]===V[1]?2*y1:x2-x1;
    const inverse=inv(denominator);if(inverse===null)return null;
    const l=mod(numerator*inverse),x3=mod(l*l-x1-x2),y3=mod(l*(x1-x3)-y1);return [x3,y3];}
  function mul(n,U=G){let R=null,Q=U;while(n>0){if(n%2)R=add(R,Q);Q=add(Q,Q);n=Math.floor(n/2);}return R;}
  function pointText(q){return q?`(${q[0]}, ${q[1]})`:'O';}
  function control(label,min,max,value,change){const wrap=el('label','glossary-control');wrap.append(el('span','',label));const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.value=value;const out=el('strong','',value);input.addEventListener('input',()=>{out.textContent=input.value;change(Number(input.value));});wrap.append(input,out);return wrap;}
  function makeSvg(view='0 0 420 300'){
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', view);
  s.classList.add('glossary-svg');
  s.setAttribute('role', 'img');
  s.setAttribute('overflow', 'hidden');
  s.style.overflow = 'hidden';
  return s;
}
  function shape(s,tag,attrs,text){const n=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(text!==undefined)n.textContent=text;s.append(n);return n;}
  function caption(s){const c=el('p','glossary-hint',s);return c;}
  const visuals={
    curve(host){host.append(caption('Przesuwaj suwaki: rysujemy rzeczywiste rozwiązania równania. Poniżej zobaczysz, dlaczego prawdziwa ECC używa punktów dyskretnych.'));const svg=makeSvg();host.append(svg);const status=el('p','glossary-result');host.append(status);let a=-1,b=1;
      function draw(){svg.replaceChildren();const X=x=>210+x*36,Y=y=>150-y*36;
        for(let t=-5;t<=5;t++){shape(svg,'line',{x1:X(t),y1:0,x2:X(t),y2:300,stroke:'currentColor',opacity:'.09'});shape(svg,'line',{x1:0,y1:Y(t),x2:420,y2:Y(t),stroke:'currentColor',opacity:'.09'});}
        shape(svg,'line',{x1:0,y1:150,x2:420,y2:150,stroke:'currentColor',opacity:'.45'});shape(svg,'line',{x1:210,y1:0,x2:210,y2:300,stroke:'currentColor',opacity:'.45'});
        let upper = '';
        let lower = '';
        let startedUpper = false;
        let startedLower = false;
        const upperLines = [];
        const lowerLines = [];

        for (let i = 0; i <= 1200; i++) {
          const x = -5.85 + i * 11.7 / 1200;
          const r = x * x * x + a * x + b;

          if (r < 0 || !Number.isFinite(r)) {
            if (startedUpper) {
              upperLines.push(upper);
              upper = '';
              startedUpper = false;
            }
            if (startedLower) {
              lowerLines.push(lower);
              lower = '';
              startedLower = false;
            }
            continue;
          }

          const y = Math.sqrt(r);
          const sx = X(x);
          const sy = Y(y);
          const sny = Y(-y);

          const upperVisible = sy >= 0 && sy <= 300;
          const lowerVisible = sny >= 0 && sny <= 300;

          if (upperVisible) {
            upper += (startedUpper ? 'L' : 'M') + sx.toFixed(2) + ' ' + sy.toFixed(2) + ' ';
            startedUpper = true;
          } else if (startedUpper) {
            upperLines.push(upper);
            upper = '';
            startedUpper = false;
          }

          if (lowerVisible) {
            lower += (startedLower ? 'L' : 'M') + sx.toFixed(2) + ' ' + sny.toFixed(2) + ' ';
            startedLower = true;
          } else if (startedLower) {
            lowerLines.push(lower);
            lower = '';
            startedLower = false;
          }
        }

        if (startedUpper) upperLines.push(upper);
        if (startedLower) lowerLines.push(lower);

        for (const d of upperLines) {
          shape(svg, 'path', {
            d,
            fill: 'none',
            stroke: '#4ea3fa',
            'stroke-width': 2.6
          });
        }

        for (const d of lowerLines) {
          shape(svg, 'path', {
            d,
            fill: 'none',
            stroke: '#4ea3fa',
            'stroke-width': 2.6
          });
        }
        const discriminant=4*a*a*a+27*b*b;status.textContent=`y² = x³ ${a<0?'− '+Math.abs(a):'+ '+a}x ${b<0?'− '+Math.abs(b):'+ '+b}   |   4a³ + 27b² = ${discriminant}${discriminant===0?' — krzywa osobliwa!':''}`;}
      host.append(control('Parametr a',-5,5,a,v=>{a=v;draw();}),control('Parametr b',-5,5,b,v=>{b=v;draw();}));draw();
    },
    field(host){host.append(caption('Wybierz punkt na krzywej modulo 17. To nie jest ciągła linia — tylko punkty z pola F₁₇.'));const svg=makeSvg('0 0 420 360');host.append(svg);const out=el('p','glossary-result','');host.append(out);
      for(let i=0;i<17;i++){const x=28+i*22.4,y=326-i*18;shape(svg,'line',{x1:x,y1:15,x2:x,y2:326,stroke:'currentColor',opacity:'.08'});shape(svg,'line',{x1:28,y1:y,x2:390,y2:y,stroke:'currentColor',opacity:'.08'});if(i%2===0){shape(svg,'text',{x,y:342,fill:'currentColor','font-size':10,'text-anchor':'middle'},i);shape(svg,'text',{x:19,y:y+4,fill:'currentColor','font-size':10,'text-anchor':'middle'},i);}}
      for(let x=0;x<17;x++)for(let y=0;y<17;y++)if(mod(y*y)===mod(x*x*x+A*x+B)){const node=shape(svg,'circle',{cx:28+x*22.4,cy:326-y*18,r:5.6,fill:x===5&&y===1?'#ffa94d':'#4ea3fa',stroke:'#192c44','stroke-width':1,tabindex:0,role:'button','aria-label':`Punkt (${x}, ${y})`});const select=()=>{out.textContent=`P = (${x}, ${y}) → ${y}² mod 17 = ${mod(y*y)}; ( ${x}³ + 2·${x} + 2 ) mod 17 = ${mod(x*x*x+2*x+2)}.`;};node.addEventListener('click',select);node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});}
      out.textContent='Pomarańczowy punkt: G = (5, 1). Kliknij dowolny punkt.';
    },
    multiply(host){host.append(caption('Animacja kolejnych wielokrotności G=(5,1) na krzywej modulo 17. Uwaga: demonstracja używa tylko 19 punktów grupy.'));const svg=makeSvg('0 0 420 355'),out=el('p','glossary-result');host.append(svg);let k=5;
      function draw(){svg.replaceChildren();for(let i=0;i<17;i++){const x=30+i*22,y=326-i*18;shape(svg,'line',{x1:x,y1:25,x2:x,y2:326,stroke:'currentColor',opacity:'.07'});shape(svg,'line',{x1:30,y1:y,x2:382,y2:y,stroke:'currentColor',opacity:'.07'});}
        for(let x=0;x<17;x++)for(let y=0;y<17;y++)if(mod(y*y)===mod(x*x*x+2*x+2))shape(svg,'circle',{cx:30+x*22,cy:326-y*18,r:4.1,fill:'#6994bb',opacity:.58});
        const q=mul(k);if(q){shape(svg,'circle',{cx:30+q[0]*22,cy:326-q[1]*18,r:9,fill:'#ffa94d',stroke:'#fff','stroke-width':1.6});shape(svg,'text',{x:30+q[0]*22+12,y:326-q[1]*18-10,fill:'currentColor','font-size':13,'font-weight':700},`${k}G`);}
        out.textContent=`${k}G = ${pointText(q)}   |   ${k===19?'19G = O (rząd punktu)':'Przesuń suwak lub włącz animację'}`;}
      host.append(control('Skalar k',0,19,k,v=>{k=v;draw();}));const controls=el('div','glossary-player');controls.append(btn('▶ Odtwórz',()=>{clearTimer();timer=setInterval(()=>{k=k===19?0:k+1;range.value=k;range.dispatchEvent(new Event('input'));},850);}),btn('❚❚ Pauza',clearTimer),btn('↺ Od początku',()=>{clearTimer();k=0;range.value='0';range.dispatchEvent(new Event('input'));}));host.append(controls);const range=host.querySelector('input[type="range"]');draw();
    },
    mod(host){host.append(caption('Sprawdź resztę z dzielenia oraz odwrotność modularną dla liczby pierwszej 17.'));const fields=el('div','glossary-input-row');const input=document.createElement('input');input.type='number';input.value='23';input.min='-100000';input.max='100000';input.setAttribute('aria-label','Liczba całkowita');fields.append(input);host.append(fields);const out=el('p','glossary-result');host.append(out);
      const update=()=>{const v=Number(input.value);if(!Number.isSafeInteger(v)){out.textContent='Podaj niewielką liczbę całkowitą.';return;}const r=mod(v),i=inv(r);out.textContent=`${v} mod 17 = ${r}. ${i===null?'Dla reszty 0 nie istnieje odwrotność.':`Odwrotność ${r} to ${i}, bo ${r} × ${i} mod 17 = 1.`}`;};input.addEventListener('input',update);update();
    },
    ecdh(host){host.append(caption('Ustal osobne klucze prywatne Alicji i Boba. Obie strony uzyskają ten sam punkt S. To wyłącznie mały przykład do nauki.'));let alice=3,bob=7;const out=el('div','glossary-ecdh-output');host.append(control('Prywatny klucz Alicji',1,18,alice,v=>{alice=v;update();}),control('Prywatny klucz Boba',1,18,bob,v=>{bob=v;update();}),out);
      function update(){const qa=mul(alice),qb=mul(bob);const sa=mul(alice,qb),sb=mul(bob,qa);out.replaceChildren();for(const line of [`Alicja: Qₐ = ${alice}G = ${pointText(qa)}`,`Bob: Qᵦ = ${bob}G = ${pointText(qb)}`,`Alicja: ${alice}Qᵦ = ${pointText(sa)}`,`Bob: ${bob}Qₐ = ${pointText(sb)}`,`Wspólny punkt S = ${pointText(sa)} ✓`])out.append(el('div','',line));}
      update();
    },
    keys(host){const b=el('div','glossary-flow');for(const t of ['Klucz prywatny d','↓ Mnożenie punktu dG','Klucz publiczny Q','↓ ECDH / podpisy cyfrowe','Bezpieczny protokół'])b.append(el('div','glossary-flow-stage',t));host.append(b,caption('Nie myl klucza publicznego z kluczem AES. Dla szyfrowania hybrydowego potrzebny jest jeszcze ECDH i KDF.'));},
    pipeline(host){const b=el('div','glossary-flow');for(const t of ['ECDH: wspólny punkt S','↓ współrzędna x punktu S','HKDF + salt → klucz AES','↓ AES-GCM + nonce + AAD','Szyfrogram + tag'])b.append(el('div','glossary-flow-stage',t));host.append(b,caption('Dane na schemacie odpowiadają logicznym etapom schematu hybrydowego używanego w projekcie.'));},
    format(host){const b=el('div','glossary-flow');for(const t of ['Postać nieskompresowana','04 | X (32 B) | Y (32 B)','65 bajtów','Postać skompresowana','02/03 | X (32 B)','33 bajty'])b.append(el('div','glossary-flow-stage',t));host.append(b,caption('Rozmiary dotyczą krzywych z 256-bitowymi współrzędnymi. Prefiks zależy od parzystości Y.'));},
  };

  const requested=new URL(location.href).searchParams.get('pojecie');if(requested&&DATA[requested])window.openGlossaryDetail(requested);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected&& !document.getElementById('panel-glossary').classList.contains('hidden'))showList();});
})();
