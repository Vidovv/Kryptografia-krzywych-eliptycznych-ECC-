'use strict';
(() => {
  const menu = document.getElementById('learn-menu');
  const mount = document.getElementById('learn-lesson');
  const status = document.getElementById('learn-status');
  if (!menu || !mount) return;
  let lessons = [], selected = '', version = 0;
  const by = (tag, cls, content) => {const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=String(content);return e;};
  const append = (p, ...kids) => {for(const k of kids)if(k)p.appendChild(k);return p;};
  const heading = (t) => by('h3','learn-section-title',t);
  const note = t => by('p','learn-detail-note',t);
  const result = t => by('div','learn-result',t);
  const fmt = p => p && p.infinity ? 'O (punkt w nieskończoności)' : p ? `(${p.x}, ${p.y})` : '—';
  const $ = id => document.getElementById(id);
  async function get(url,options){ const r=await fetch(url,options);let data;try{data=await r.json();}catch{throw Error('Niepoprawna odpowiedź API');}if(!r.ok)throw Error(typeof data.detail==='string'?data.detail:`HTTP ${r.status}`);return data;}
  const post=(path,obj)=>get(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)});
  const button=(caption,fn)=>{const b=by('button','learn-run',caption);b.type='button';b.addEventListener('click',fn);return b;};
  const numberField=(container,lab,value,min,max)=>{const l=by('label','',lab),inp=by('input');inp.type='number';inp.value=value;inp.min=min;inp.max=max;inp.step=1;append(l,inp);container.appendChild(l);return ()=>Number(inp.value);};
  const selector=(container,label,options)=>{const l=by('label','',label),s=by('select');for(const [v,t] of options){const o=by('option','',t);o.value=v;s.append(o);}append(l,s);container.append(l);return ()=>s.value;};
  function labFrame(description){const lab=by('div','learn-lab'),fields=by('div','learn-fields'),output=by('div','learn-output');if(description)lab.append(note(description));append(lab,fields,output);return {lab,fields,output};}
  function displayAsync(output,fn){output.replaceChildren(note('Obliczanie…'));Promise.resolve().then(fn).then(el=>{output.replaceChildren(el);}).catch(e=>{output.replaceChildren(by('p','learn-error',e.message||'Wystąpił błąd'));});}
  function setStatus(s,err=false){status.textContent=s;status.className='learn-status'+(err?' is-error':'');}
  function makeGrid(points,p,selectedPoint,onChoose){const size=370,margin=28,step=(size-2*margin)/(p-1),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${size} ${size}`);svg.setAttribute('class','learn-grid-svg');svg.setAttribute('role','img');svg.setAttribute('aria-label','Dyskretne punkty na krzywej modulo '+p);
    function line(x1,y1,x2,y2){let e=document.createElementNS(svg.namespaceURI,'line');for(let [k,v] of Object.entries({x1,y1,x2,y2}))e.setAttribute(k,v);e.setAttribute('class','learn-dot-axis');svg.append(e);}
    for(let i=0;i<p;i++){const pos=margin+i*step;line(pos,margin,pos,size-margin);line(margin,pos,size-margin,pos);if(p<=29){for(const [xx,yy,text] of [[pos,size-margin+16,String(i)],[margin-13,size-margin-i*step+4,String(i)]]){let t=document.createElementNS(svg.namespaceURI,'text');t.setAttribute('x',xx);t.setAttribute('y',yy);t.setAttribute('text-anchor','middle');t.setAttribute('class','learn-dot-text');t.textContent=text;svg.append(t);}}}
    for(let pt of points){let circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('cx',margin+Number(pt.x)*step);circle.setAttribute('cy',size-margin-Number(pt.y)*step);circle.setAttribute('r',Math.max(3,Math.min(5,step*.29)));circle.setAttribute('class','learn-dot'+(selectedPoint && String(pt.x)===String(selectedPoint.x) && String(pt.y)===String(selectedPoint.y)?' learn-dot-selected':''));let tt=document.createElementNS(svg.namespaceURI,'title');tt.textContent=fmt(pt);circle.append(tt);if(onChoose){circle.setAttribute('tabindex','0');circle.setAttribute('role','button');circle.setAttribute('aria-label','Wybierz punkt '+fmt(pt));circle.addEventListener('click',()=>onChoose(pt));circle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onChoose(pt);}});}svg.append(circle);}return svg;
  }
  function createCurveLab(){const {lab,fields,output}=labFrame('Krzywa y² = x³ + ax + b (mod p). Kliknij dowolny punkt, aby odczytać współrzędne.');const a=numberField(fields,'a',2,-20,20),b=numberField(fields,'b',2,-20,20),p=selector(fields,'p',[['17','17'],['19','19'],['23','23']]);const run=()=>displayAsync(output,async()=>{const d=await post('/education/curve/points',{a:a(),b:b(),p:Number(p())});let selectedPoint=null;const wrap=by('div');let readout=result(`${d.equation} · ${d.finite_points} punktów skończonych + O`);const graph=by('div');const draw=()=>{graph.replaceChildren(makeGrid(d.points,Number(p()),selectedPoint,pt=>{selectedPoint=pt;readout.textContent=`Wybrany punkt: ${fmt(pt)} · ${(Number(pt.y)**2-Number(pt.x)**3-a()*Number(pt.x)-b())%Number(p())===0?'Spełnia równanie':'Sprawdź równanie'}`;draw();}));};draw();append(wrap,readout,graph,note('To dyskretna siatka punktów, nie ciągła krzywa geometryczna.'));return wrap;});lab.insertBefore(button('Narysuj punkty',run),output);run();return lab;}
  function createModuloLab(){const {lab,fields,output}=labFrame('Zobacz, czym jest reszta modulo oraz odwrotność modularna.');const num=numberField(fields,'Liczba',23,-100000,100000),p=numberField(fields,'Liczba pierwsza p',17,2,100000),inv=numberField(fields,'Odwróć liczbę',3,-100000,100000);const run=()=>displayAsync(output,async()=>{const d=await post('/education/modulo',{number:num(),p:p(),inverse_of:inv()});window.ECCVisuals?.update('modulo',d);return append(by('div'),result(`${d.number} mod ${d.p} = ${d.remainder}`),result(`${d.number} = ${d.quotient} × ${d.p} + ${d.remainder}`),result(d.inverse_exists?`Odwrotność ${d.inverse_of} modulo ${d.p} = ${d.inverse}`:'Odwrotność modularna nie istnieje'));});lab.insertBefore(button('Oblicz',run),output);run();return lab;}
  function createPointLab(){const {lab,fields,output}=labFrame('Mała krzywa: y² = x³ + 2x + 2 (mod 17), punkt P=(5,1), Q=(6,3).');const mode=selector(fields,'Operacja',[['add','P + Q'],['double','2P'],['multiply','kP']]),scalar=numberField(fields,'Skalar k',13,0,1024);const run=()=>displayAsync(output,async()=>{let value=mode(),path=value==='add'?'add':value==='double'?'double':'multiply',data={a:2,b:2,p:17,point:{x:5,y:1}};if(value==='add')data.other={x:6,y:3};if(value==='multiply')data.scalar=scalar();const d=await post('/education/points/'+path,data);const wrap=by('div');append(wrap,result('Wynik: '+fmt(d.result)));if(d.special_case)wrap.append(note(d.special_case));if(d.lambda!==undefined)append(wrap,result(`λ = ${d.numerator} × ${d.denominator_inverse} mod 17 = ${d.lambda}`),result(`x₃ = ${d.x3}   |   y₃ = ${d.y3}`));if(d.steps){append(wrap,result(`k = ${d.scalar} = ${d.binary}₂`));const controls=by('div','learn-fields'),stepShow=by('div'),slider=by('input');slider.type='range';slider.min=1;slider.max=Math.max(1,d.steps.length);slider.value=d.steps.length;const render=()=>{stepShow.replaceChildren();for(const s of d.steps.slice(0,Number(slider.value))){stepShow.append(append(by('div','learn-step'+(s.iteration===Number(slider.value)?' learn-step-current':'')),by('b','',`#${s.iteration}`),by('span','',`k=${s.k}, bit=${s.bit}, ${s.added?'dodaj':'pomiń'} ${fmt(s.addend)} → ${fmt(s.result_after)}`)));}};append(controls,by('label','', 'Pokaż kroki:'),slider);slider.addEventListener('input',render);append(wrap,controls,stepShow);render();}return wrap;});lab.insertBefore(button('Wykonaj operację',run),output);run();return lab;}
  function createKeysLab(){const {lab,fields,output}=labFrame('Tylko do nauki: sekret d jest tutaj jawny, bo pracujemy na małej krzywej.');const scalar=numberField(fields,'Klucz prywatny d',5,1,18);const run=()=>displayAsync(output,async()=>{const d=await post('/education/keys/demo',{private_scalar:scalar()});window.ECCVisuals?.update('keys',d);return append(by('div'),result(`d = ${d.private_scalar}  |  G = ${fmt(d.curve.base_point)}`),result(`Klucz publiczny Q = ${d.private_scalar}G = ${fmt(d.public_point)}`),note('Na krzywej secp256k1 prawdziwy klucz prywatny nie jest pokazywany w taki sposób.'));});lab.insertBefore(button('Oblicz Q = dG',run),output);run();return lab;}
  function createECDHLab(){const {lab,fields,output}=labFrame('Przesuwaj wartości prywatne Alicji i Boba. Backend obliczy punkty publiczne oraz wspólny punkt.');const alice=numberField(fields,'d Alicji',5,1,18),bob=numberField(fields,'d Boba',7,1,18);const run=()=>displayAsync(output,async()=>{const d=await post('/education/ecdh/demo',{alice_private:alice(),bob_private:bob()});window.ECCVisuals?.update('ecdh',d);return append(by('div'),append(by('div','learn-split'),append(by('div','learn-result'),by('b','', 'Alicja'),by('p','',`Qₐ = ${fmt(d.alice.public)}`),by('p','',`dₐQᵦ = ${fmt(d.alice.shared)}`)),append(by('div','learn-result'),by('b','', 'Bob'),by('p','',`Qᵦ = ${fmt(d.bob.public)}`),by('p','',`dᵦQₐ = ${fmt(d.bob.shared)}`))),result(d.same_shared_point?'✓ Wspólny punkt jest identyczny':'Punkty są różne'));});lab.insertBefore(button('Wymień klucze',run),output);run();return lab;}
  function createEncryptionLab(){
    const {lab,fields,output}=labFrame('DEMO: używamy małej krzywej modulo 17. To nie jest bezpieczne szyfrowanie. Nie wpisuj poufnych danych.');
    const receiver=numberField(fields,'Prywatny skalar odbiorcy d (1–18)',7,1,18);
    const ephemeral=numberField(fields,'Efemeryczny skalar nadawcy e (1–18)',5,1,18);
    const label=by('label','','Wiadomość demonstracyjna');
    const message=by('textarea');message.rows=3;message.maxLength=1000;message.value='Witaj, ECC!';
    label.append(message);fields.append(label);
    const actions=by('div','ecc-sim-actions'),run=button('Oblicz i zaszyfruj',calculate),prev=button('← Poprzedni',()=>show(active-1)),next=button('Następny krok →',()=>show(active+1));
    const stages=by('div','ecc-sim-stages'),readout=by('div','ecc-sim-readout'),footer=by('p','ecc-sim-warning');
    const control=by('div','ecc-sim-step-nav');control.append(prev,next);
    actions.append(run);output.append(stages,readout,control,footer);lab.insertBefore(actions,output);
    let data=null,active=0,sequence=0;
    const steps=[
      {title:'Klucz publiczny odbiorcy',description:'Wybieramy d i obliczamy Q = dG.'},
      {title:'Efemeryczny klucz nadawcy',description:'Wybieramy e i obliczamy E = eG. Ten punkt może być publiczny.'},
      {title:'ECDH — wspólny punkt',description:'Nadawca oblicza eQ, odbiorca dE. Obie strony otrzymują S.'},
      {title:'HKDF-SHA256',description:'Z X wspólnego punktu i losowej soli wyprowadzamy 256-bitowy klucz AES.'},
      {title:'AES-256-GCM',description:'Szyfrujemy wiadomość za pomocą AES-GCM i świeżego nonce.'},
      {title:'Odszyfrowanie',description:'Odbiorca wyprowadza ten sam klucz i odzyskuje oryginalną wiadomość.'}
    ];
    const pair=(heading,value)=>append(by('div','ecc-sim-value'),by('strong','',heading),by('code','',String(value)));
    function show(nextIndex){
      if(!data)return;
      active=Math.max(0,Math.min(steps.length-1,nextIndex));
      stages.replaceChildren();
      steps.forEach((item,i)=>{let b=by('button','ecc-sim-stage'+(i===active?' active':''),`${i+1}. ${item.title}`);b.type='button';b.addEventListener('click',()=>show(i));stages.append(b);});
      const w=by('div');w.append(by('h4','',steps[active].title),by('p','',steps[active].description));
      if(active===0){w.append(pair('Punkt bazowy G',fmt(data.curve.base_point)),pair('d',data.receiver.private),pair('Q = dG',fmt(data.receiver.public)));}
      if(active===1){w.append(pair('e',data.sender.ephemeral_private),pair('E = eG',fmt(data.sender.ephemeral_public)),note('Każde kolejne uruchomienie symulacji losuje nowy salt i nonce, choć d i e pozostają ustawiane ręcznie.'));}
      if(active===2){w.append(pair('eQ =',fmt(data.sender.shared)),pair('dE =',fmt(data.receiver.shared)),pair('Czy wspólny punkt jest identyczny?',data.ecdh.equal?'TAK ✓':'NIE'),pair('X punktu (HEX)',data.ecdh.shared_x_hex));}
      if(active===3){w.append(pair('Losowy salt (HEX)',data.hkdf.salt_hex),pair('Wynik HKDF — klucz AES 256 bitów (HEX)',data.hkdf.aes_key_hex),note('Klucz pokazujemy tylko w tym edukacyjnym demonstratorze. Nie wyświetlaj rzeczywistych kluczy AES ani sekretów w interfejsie produkcyjnym.'));}
      if(active===4){w.append(pair('Nonce (HEX)',data.aes_gcm.nonce_hex),pair('AAD',data.aes_gcm.aad),pair('Szyfrogram + tag (Base64)',data.aes_gcm.ciphertext_base64));}
      if(active===5){w.append(pair('Odszyfrowanie i weryfikacja tagu',data.decryption.success?'SUKCES ✓':'BŁĄD'),pair('Odzyskana wiadomość',data.decryption.plaintext));}
      readout.replaceChildren(w);prev.disabled=active===0;next.disabled=active===steps.length-1;
      footer.textContent=data.warning;
    }
    async function calculate(){
      const d=receiver(),e=ephemeral();
      if(!Number.isInteger(d)||d<1||d>18||!Number.isInteger(e)||e<1||e>18){readout.replaceChildren(by('p','learn-error','Skalary muszą być liczbami całkowitymi od 1 do 18.'));return;}
      if(!message.value.trim()){readout.replaceChildren(by('p','learn-error','Wprowadź wiadomość demonstracyjną.'));return;}
      const seq=++sequence;data=null;run.disabled=true;stages.replaceChildren();readout.replaceChildren(note('Obliczanie ECDH, HKDF i AES-GCM…'));
      try{
        const response=await post('/education/encryption/simulate',{receiver_private:d,ephemeral_private:e,message:message.value});
        if(seq!==sequence||!lab.isConnected)return;
        data=response;show(0);
      }catch(err){if(seq===sequence)readout.replaceChildren(by('p','learn-error',err.message||'Błąd API'));}
      finally{if(seq===sequence)run.disabled=false;}
    }
    calculate();return lab;
  }
  // Lekcja 7: ten moduł był wcześniej wywoływany, ale NIE istniał.
  // Brak definicji powodował ReferenceError i zatrzymywał ładowanie całego Learn.
  function createSerializationLab(){
    const {lab,fields,output}=labFrame('Zapis punktu publicznego secp256k1 w SEC 1. Zmieniaj skalar, porównaj 65 i 33 bajty, a następnie odtwórz punkt.');
    const scalar=numberField(fields,'Skalar k',1,1,1000000);
    const run=()=>displayAsync(output,async()=>{
      const d=await post('/education/serialization/demo',{scalar:scalar()});
      window.ECCVisuals?.update('serialization',d);
      const wrap=by('div');
      wrap.append(result('Punkt P = '+fmt(d.point)));
      const uncompressed=append(by('div','learn-result'),by('strong','','Nieskompresowany (65 bajtów)'),by('pre','',d.uncompressed.hex));
      const compressed=append(by('div','learn-result'),by('strong','','Skompresowany (33 bajty)'),by('pre','',d.compressed.hex));
      append(wrap,uncompressed,compressed);
      const check=button('Odtwórz punkt ze skompresowanego HEX',()=>{
        displayAsync(restored,async()=>{
          const x=await post('/education/serialization/deserialize',{hex_point:d.compressed.hex});
          return result(`Odtworzony punkt: ${fmt(x.point)} · format: ${x.compressed?'skompresowany':'nieskompresowany'}`);
        });
      });
      const restored=by('div','learn-output');
      wrap.append(check,restored,note('Prefiks 02 oznacza parzyste Y, a 03 nieparzyste Y. Pozostałe 32 bajty przechowują X.'));
      return wrap;
    });
    lab.insertBefore(button('Serializuj punkt',run),output);
    run();
    return lab;
  }
  const factories={curve:createCurveLab,modulo:createModuloLab,points:createPointLab,keys:createKeysLab,ecdh:createECDHLab,encryption:createEncryptionLab,serialization:createSerializationLab};
  async function openLesson(id){const my=++version;selected=id;menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.lesson===id)));mount.replaceChildren();setStatus('Ładowanie treści…');try{const d=await get(`/education/lessons/${encodeURIComponent(id)}`);if(my!==version)return;setStatus('');const head=by('div','learn-lesson-head');append(head,append(by('div'),by('span','learn-kicker',`Lekcja ${lessons.findIndex(x=>x.id===id)+1} / ${lessons.length}`),by('h2','',d.title)));mount.append(head);mount.append(by('p','learn-intro',d.intro));const glossary=window.ECCAdvanced?.glossary(id);if(glossary)mount.append(glossary);const blocks=by('div','learn-theory');for(const block of d.blocks){const a=append(by('article'),by('h3','',block.heading),by('p','',block.body));if(block.formula)a.append(by('pre','',block.formula));blocks.append(a);}const viz=window.ECCVisuals?.mount(id);if(viz)mount.append(viz);
  if(id==='points' && window.ECCSuccessive) mount.append(window.ECCSuccessive.mount());
  mount.append(heading('Eksperyment — zmieniaj wartości'));
  if(factories[id])mount.append(factories[id]());
  const advanced=window.ECCAdvanced?.mount(id);if(advanced)mount.append(advanced);
  if(d.blocks?.length){const details=by('details','learn-technical'),summary=by('summary','','Wyjaśnienie techniczne i wzory');details.append(summary,blocks);mount.append(details);}const n=lessons.findIndex(x=>x.id===id),nav=by('div','learn-nav-bottom');for(let [label,index] of [['← Poprzednia',n-1],['Następna →',n+1]]){const b=by('button','',label);b.disabled=index<0||index>=lessons.length;b.addEventListener('click',()=>{openLesson(lessons[index].id);document.getElementById('panel-about').scrollIntoView({behavior:'smooth',block:'start'});});nav.append(b);}mount.append(nav);
  }catch(e){if(my===version){setStatus(e.message,true);mount.replaceChildren(note('Sprawdź, czy router education został podłączony do api.py.'));}}}
  get('/education/lessons').then(data=>{lessons=data.lessons;menu.replaceChildren();lessons.forEach((l,i)=>{const b=append(by('button'),by('span','learn-number',String(i+1).padStart(2,'0')),by('span','',l.title));b.type='button';b.dataset.lesson=l.id;b.addEventListener('click',()=>openLesson(l.id));menu.append(b);});openLesson(lessons[0].id);}).catch(e=>setStatus('Nie udało się pobrać lekcji: '+e.message,true));
})();
