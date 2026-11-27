/* Rozszerzenia edukacyjne: obserwator, eksperymenty, historia. Bez quizów. */
'use strict';
(() => {
 const elt=(tag,cls='',value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;};
 const add=(p,...children)=>{p.append(...children);return p;};
 const action=(label,fn)=>{const b=elt('button','edu-btn',label);b.type='button';b.addEventListener('click',fn);return b;};
 const point=p=>!p||p.infinity?'O':`(${p.x}, ${p.y})`;
 const box=(title,description)=>{const n=elt('section','edu-widget');add(n,elt('h3','',title),elt('p','edu-muted',description));return n;};
 const details=(label,value)=>add(elt('div','edu-pair'),elt('strong','',label),elt('span','',value));
 async function post(path,body){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let d=await r.json();if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:`HTTP ${r.status}`);return d;}
 function error(out,e){out.replaceChildren(elt('p','edu-error',e.message||String(e)));}
 function numberInput(label,initial,min,max){const wrap=elt('label','edu-input'),name=elt('span','',label),input=elt('input');input.type='number';input.min=min;input.max=max;input.step='1';input.value=initial;wrap.append(name,input);return {wrap,input};}
 function observer(){
   const root=box('Obserwator double-and-add','Zamiast gotowego wyniku prześledź każdy bit skalara. Obliczenia pochodzą z biblioteki ECC w Pythonie.');
   const inp=numberInput('Skalar k (0–1024)',13,0,1024),load=action('Oblicz kroki',refresh),panel=elt('div','edu-panel'),controls=elt('div','edu-actions');
   root.append(inp.wrap,load,panel,controls);
   let steps=[],index=0,scalar=13,timer=null;
   const stop=()=>{if(timer){clearInterval(timer);timer=null;}play.textContent='▶ Odtwarzaj';};
   const back=action('← Poprzednia',()=>{stop();index--;render();});
   const next=action('Następna →',()=>{stop();index++;render();});
   const play=action('▶ Odtwarzaj',()=>{if(timer){stop();return;}if(!steps.length)return;if(index>=steps.length-1)index=0;play.textContent='Ⅱ Zatrzymaj';timer=setInterval(()=>{if(!root.isConnected){stop();return;}index++;render();if(index>=steps.length-1)stop();},950);});
   controls.append(back,next,play);
   const slider=elt('input','edu-slider');slider.type='range';slider.min=0;slider.value=0;slider.addEventListener('input',()=>{stop();index=Number(slider.value);render();});root.insertBefore(slider,controls);
   async function refresh(){stop();const k=Number(inp.input.value);if(!Number.isInteger(k)||k<0||k>1024){error(panel,Error('Podaj liczbę całkowitą 0–1024.'));return;}load.disabled=true;panel.textContent='Pobieranie obliczeń…';try{const d=await post('/education/points/multiply',{a:2,b:2,p:17,point:{x:5,y:1},scalar:k});steps=d.steps;scalar=k;index=0;slider.max=Math.max(0,steps.length-1);render();}catch(e){error(panel,e);}finally{load.disabled=false;}}
   function render(){index=Math.max(0,Math.min(index,Math.max(0,steps.length-1)));slider.value=index;panel.replaceChildren();if(!steps.length){panel.append(elt('p','','Dla k=0 wynik to O; algorytm nie wymaga iteracji.'));back.disabled=next.disabled=play.disabled=true;return;}
     const s=steps[index],bits=scalar.toString(2).split('').reverse();const bitRow=elt('div','edu-bitrow');bits.forEach((b,i)=>bitRow.append(elt('span','edu-bit'+(i===index?' active':''),b)));panel.append(elt('p','edu-muted',`Iteracja ${index+1}/${steps.length} — bity czytane od prawej strony zapisu binarnego`),bitRow,
       details('Pozostały skalar',s.k),details('Bit bieżący',s.bit),details('Wynik przed',point(s.result_before)),details('Dodawany punkt',point(s.addend)),
       details('Decyzja',s.added?'Bit 1 → dodaj punkt':'Bit 0 → pomiń dodawanie'),details('Wynik po',point(s.result_after)),
       elt('p','edu-explain',s.added?'Dodajemy bieżący punkt do wyniku. Następnie podwajamy punkt pomocniczy i przesuwamy skalar.':'Nie dodajemy punktu, ale nadal podwajamy punkt pomocniczy i przesuwamy skalar.'));
     back.disabled=index===0;next.disabled=index===steps.length-1;play.disabled=steps.length<2; }
   refresh();return root;
 }
 function story(){
   const root=box('Historia Alicji, Boba i podsłuchującej Ewy','Przejdź przez prawdziwą kolejność operacji. Ewa widzi dane publiczne, ale nie prywatne klucze.');
   const a=numberInput('Prywatny klucz Alicji',5,1,18),b=numberInput('Prywatny klucz Boba',7,1,18);
   const ml=elt('label','edu-input','Wiadomość Alicji'),m=elt('input');m.value='Cześć, Bob!';m.maxLength=300;ml.append(m);
   const prepare=action('Rozpocznij historię',start),out=elt('div','edu-story'),nav=elt('div','edu-actions'),back=action('← Cofnij',()=>show(stage-1)),next=action('Następny etap →',()=>show(stage+1));
   root.append(a.wrap,b.wrap,ml,prepare,out,nav);nav.append(back,next);
   let exchange=null,crypto=null,stage=0;
   const scenes=[
     ['1. Bob tworzy klucze', 'Bob wybiera tajny skalar, a publicznie udostępnia wynik mnożenia przez G.'],
     ['2. Alicja również tworzy klucze','Alicja oblicza swój punkt publiczny.'],
     ['3. Publiczna wymiana','Do sieci trafiają tylko punkty publiczne.'],
     ['4. Obliczenie sekretu','Alicja i Bob liczą ten sam wspólny punkt dwoma sposobami.'],
     ['5. Alicja szyfruje','Na podstawie wspólnego sekretu i soli HKDF powstaje klucz AES-GCM.'],
     ['6. Bob odszyfrowuje','Bob otrzymuje szyfrogram i weryfikuje tag AES-GCM.'],
     ['7. Co widzi Ewa?','Ewa widzi przesłane punkty publiczne i zaszyfrowane dane, ale nie prywatne skalary.']
   ];
   function show(n){if(!exchange||!crypto)return;stage=Math.max(0,Math.min(scenes.length-1,n));const [title,description]=scenes[stage];out.replaceChildren(elt('h4','',title),elt('p','edu-muted',description));const aD=exchange.alice,bD=exchange.bob;
     const content=[
       [['Prywatny Boba (tylko symulator)',bD.private],['Publiczny Boba Qᵦ',point(bD.public)]],
       [['Prywatny Alicji (tylko symulator)',aD.private],['Publiczny Alicji Qₐ',point(aD.public)]],
       [['Alicja → Bob',point(aD.public)],['Bob → Alicja',point(bD.public)]],
       [['Alicja: dₐQᵦ',point(aD.shared)],['Bob: dᵦQₐ',point(bD.shared)],['Zgodność',exchange.same_shared_point?'TAK':'NIE']],
       [['Wiadomość',m.value],['Sól HKDF (HEX)',crypto.hkdf.salt_hex],['Nonce AES-GCM (HEX)',crypto.aes_gcm.nonce_hex],['Szyfrogram Base64',crypto.aes_gcm.ciphertext_base64]],
       [['Poprawne odszyfrowanie',crypto.decryption.success?'TAK':'NIE'],['Odzyskany tekst',crypto.decryption.plaintext]],
       [['Dostępne dla Ewy',`Qₐ=${point(aD.public)}, Qᵦ=${point(bD.public)}`],['Dane transmisji',`Salt=${crypto.hkdf.salt_hex} | Nonce=${crypto.aes_gcm.nonce_hex}`],['Szyfrogram',crypto.aes_gcm.ciphertext_base64],['Niedostępne jako przesyłane dane','Prywatne skalary Alicji i Boba']]
     ][stage];content.forEach(([key,value])=>out.append(details(key,value)));
     if(stage===6)out.append(elt('p','edu-explain','W małej krzywej Ewa mogłaby jednak bardzo szybko odtworzyć sekrety. Ponadto samo ECDH bez uwierzytelnienia nie chroni przed atakiem pośrednika (MITM).'));
     back.disabled=stage===0;next.disabled=stage===scenes.length-1;
   }
   async function start(){let av=Number(a.input.value),bv=Number(b.input.value);if(!Number.isInteger(av)||!Number.isInteger(bv)||av<1||av>18||bv<1||bv>18||!m.value.trim()){error(out,Error('Wpisz poprawne skalary 1–18 i krótką wiadomość.'));return;}
     prepare.disabled=true;out.textContent='Uzgadnianie sekretu i szyfrowanie…';try{const [x,y]=await Promise.all([
       post('/education/ecdh/demo',{alice_private:av,bob_private:bv}),
       post('/education/encryption/simulate',{receiver_private:bv,ephemeral_private:av,message:m.value})]);
       if(!x.same_shared_point||!y.decryption.success)throw Error('Nie udało się ukończyć demonstracji');exchange=x;crypto=y;show(0);
     }catch(err){error(out,err);}finally{prepare.disabled=false;}}
   start();return root;
 }
 const glossary = {
   krzywa: ['Krzywa eliptyczna','Zbiór punktów spełniających równanie y² = x³ + ax + b. W kryptografii pracujemy z punktami nad ciałem skończonym, a nie na gładkim wykresie.'],
   p: ['Moduł p','Liczba pierwsza określająca zbiór możliwych wartości współrzędnych. Wyniki działań sprowadzamy modulo p.'],
   modulo: ['Modulo','Reszta z dzielenia przez określoną liczbę. Przykład: 23 mod 17 = 6.'],
   punkt: ['Punkt P lub Q','Para współrzędnych (x, y) leżąca na krzywej. Istnieje też specjalny punkt O, zwany punktem w nieskończoności.'],
   o: ['Punkt O','Element neutralny dodawania punktów: P + O = P. Nie ma zwykłych współrzędnych (x, y).'],
   g: ['Punkt bazowy G','Z góry ustalony punkt krzywej, od którego zaczynamy wyznaczanie kluczy publicznych.'],
   d: ['Skalar d','Liczba całkowita pełniąca rolę prywatnego klucza. Publiczny punkt obliczamy jako Q = dG.'],
   q: ['Klucz publiczny Q','Punkt krzywej uzyskany przez pomnożenie G przez prywatny skalar d.'],
   lambda: ['Lambda λ','Współczynnik używany we wzorach dodawania i podwajania punktów. W ciele skończonym zamiast zwykłego dzielenia stosujemy odwrotność modularną.'],
   odwrotnosc: ['Odwrotność modularna','Liczba a⁻¹, dla której a × a⁻¹ ≡ 1 (mod p). Na przykład odwrotność 2 modulo 17 wynosi 9.'],
   skalar: ['Mnożenie przez skalar','kP oznacza k-krotne dodanie punktu P do samego siebie, a nie mnożenie jego współrzędnych przez k.'],
   double: ['Double-and-add','Algorytm obliczający kP przez analizę bitów skalara i podwajanie punktów; jest szybszy od k kolejnych dodawań.'],
   ecdh: ['ECDH','Mechanizm uzgodnienia wspólnego punktu: dₐQᵦ = dᵦQₐ. Z punktu można wyprowadzić materiał na klucz szyfrujący.'],
   sekret: ['Wspólny sekret','Wspólny punkt ECDH, którego współrzędna x jest używana jako materiał wejściowy do HKDF.'],
   hkdf: ['HKDF','Funkcja wyprowadzająca klucz z materiału wejściowego i soli. Nie zwiększa entropii słabego sekretu.'],
   aes: ['AES-GCM','Szyfr symetryczny uwierzytelniający: szyfruje dane i wykrywa nieuprawnione modyfikacje.'],
   nonce: ['Nonce','Wartość używana przy szyfrowaniu AES-GCM, która musi być niepowtarzalna dla tego samego klucza. Nie musi być tajna.'],
   salt: ['Salt (sól)','Losowa wartość wejściowa HKDF, która pomaga uzyskiwać różne wyniki wyprowadzania klucza. Nie jest tajna.'],
   ephemeral: ['Klucz efemeryczny','Jednorazowy klucz nadawcy, używany do uzgodnienia sekretu dla konkretnego szyfrowania.'],
   sec1: ['SEC 1','Format zapisu punktu ECC: nieskompresowany 04|X|Y lub skompresowany 02/03|X.'],
   compressed: ['Kompresja punktu','Przechowuje X i jeden bit informacji o Y; w secp256k1 zapis zajmuje 33 bajty zamiast 65.']
 };
 const lessonTerms = {
   curve:['krzywa','punkt','p','modulo','o'],
   modulo:['modulo','p','odwrotnosc','lambda'],
   points:['punkt','g','skalar','lambda','double','o'],
   keys:['d','g','q','skalar'],
   ecdh:['ecdh','d','q','g','sekret'],
   encryption:['ephemeral','ecdh','sekret','hkdf','salt','aes','nonce'],
   serialization:['punkt','sec1','compressed','p']
 };
 function makeGlossary(id){
   const root=box('Słownik matematyczny','Kliknij pojęcie, aby zobaczyć krótkie wyjaśnienie. Słownik nie jest testem.');
   root.classList.add('edu-glossary');
   const terms=lessonTerms[id]||[], choices=elt('div','edu-glossary-terms'),panel=elt('div','edu-glossary-panel');
   let current=terms[0];
   function select(key){current=key;choices.querySelectorAll('button').forEach(btn=>{const on=btn.dataset.term===key;btn.setAttribute('aria-pressed',String(on));});const [title,description]=glossary[key];panel.replaceChildren(elt('h4','',title),elt('p','',description));}
   for(const key of terms){const btn=action(glossary[key][0],()=>select(key));btn.classList.add('edu-term');btn.dataset.term=key;choices.append(btn);}
   root.append(choices,panel);if(current)select(current);
   return root;
 }
 window.ECCAdvanced={glossary:makeGlossary,mount(id){if(id==='points')return observer();if(id==='ecdh')return story();return null;}};
})();
