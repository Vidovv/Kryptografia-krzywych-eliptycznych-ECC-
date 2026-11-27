/* ECC Learn — autonomiczne wizualizacje; brak obliczania kryptografii po stronie przeglądarki. */
'use strict';
(() => {
const NS='http://www.w3.org/2000/svg';
const make=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=String(txt);return e;};
const el=(tag,attrs={},txt)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(txt!=null)n.textContent=String(txt);return n;};
const fmt=p=>p?.infinity?'O':p?`(${p.x}, ${p.y})`:'—';
function shell(title,desc){let w=make('section','ecc-visual'),h=make('div','ecc-visual-head');h.append(make('strong','',title),make('p','',desc));w.append(h);return w;}
function createSvg(w=620,h=310){return el('svg',{viewBox:`0 0 ${w} ${h}`,class:'ecc-vsvg',role:'img'});}
function pill(txt){return make('span','ecc-pill',txt);}
function visualPlotWithLabels(svg){
  // HTML overlay: labels remain visible independently of SVG paint order and styles.
  const frame=make('div','ecc-plot-frame');
  const x=make('span','ecc-plot-axis-tag ecc-plot-axis-x','X');
  const y=make('span','ecc-plot-axis-tag ecc-plot-axis-y','Y');
  x.setAttribute('aria-hidden','true');
  y.setAttribute('aria-hidden','true');
  frame.append(svg,x,y);
  return frame;
}
function drawAxisLabels(svg, x, y){
  // Nakładka rysowana NA KOŃCU, żeby krzywa ani siatka nie zakryły napisów.
  for (const [label, left, top] of [['X',x[0],x[1]], ['Y',y[0],y[1]]]) {
    const g=el('g',{class:'ecc-axis-badge'});
    g.append(el('rect',{x:left-13,y:top-17,width:26,height:26,rx:6,class:'ecc-axis-badge-bg'}));
    g.append(el('text',{x:left,y:top+1,'text-anchor':'middle',class:'ecc-axis-badge-text'},label));
    svg.append(g);
  }
}

function makeCurve(){const w=shell('Krzywa: od ciągłej linii do punktów','Zmieniaj współczynniki. Wykres po lewej jest geometryczną ilustracją nad liczbami rzeczywistymi.');let row=make('div','ecc-range-row'),a=-1,b=1,sv=createSvg(620,300),caption=make('p','ecc-visual-caption');const valA=make('output','',a),valB=make('output','',b);
for(const [lab,val,cb,out] of [['a',a,v=>a=v,valA],['b',b,v=>b=v,valB]]){let field=make('label','ecc-range-field',lab+' = '),input=make('input');input.type='range';input.min=-3;input.max=3;input.step='.25';input.value=val;input.addEventListener('input',()=>{cb(Number(input.value));out.textContent=input.value;draw();});field.append(out,input);row.append(field);}
function draw(){sv.replaceChildren();const X=x=>310+x*70,Y=y=>150-y*44;for(let gx=-4;gx<=4;gx++){sv.append(el('line',{x1:X(gx),y1:12,x2:X(gx),y2:288,class:'ecc-axis-grid'}));}for(let gy=-3;gy<=3;gy++)sv.append(el('line',{x1:20,y1:Y(gy),x2:600,y2:Y(gy),class:'ecc-axis-grid'}));sv.append(el('line',{x1:20,y1:Y(0),x2:600,y2:Y(0),class:'ecc-axis-main'}),el('line',{x1:X(0),y1:12,x2:X(0),y2:288,class:'ecc-axis-main'}));for(const sign of [1,-1]){let chunks=[],segment=[];for(let t=-4;t<=4;t+=.008){let r=t*t*t+a*t+b;if(r<0){if(segment.length>1)chunks.push(segment);segment=[];continue;}let y=sign*Math.sqrt(r);if(Math.abs(y)>3.2){if(segment.length>1)chunks.push(segment);segment=[];continue;}segment.push(`${segment.length?'L':'M'}${X(t).toFixed(1)},${Y(y).toFixed(1)}`);}if(segment.length>1)chunks.push(segment);for(const c of chunks)sv.append(el('path',{d:c.join(' '),class:'ecc-curve-line'}));}caption.textContent=`y² = x³ ${a<0?'−':'+'} ${Math.abs(a)}x ${b<0?'−':'+'} ${Math.abs(b)}  ·  krzywa nad liczbami rzeczywistymi`;}
w.append(row,visualPlotWithLabels(sv),caption);draw();return w;}
function makeModulo(){const w=shell('Zegar modulo','Wynik modulo wskazuje pozycję na cyklicznym zegarze. Zmień liczbę w kalkulatorze poniżej.');let s=createSvg(420,300),out=make('p','ecc-visual-caption');w.append(s,out);w.setValue=(n,p)=>{s.replaceChildren();const cx=210,cy=148,r=105,rem=((n%p)+p)%p;for(let i=0;i<p;i++){let ang=2*Math.PI*i/p-Math.PI/2,x=cx+r*Math.cos(ang),y=cy+r*Math.sin(ang);s.append(el('circle',{cx:x,cy:y,r:i===rem?17:13,class:i===rem?'ecc-clock-current':'ecc-clock-dot'}));s.append(el('text',{x,y:y+4,'text-anchor':'middle',class:i===rem?'ecc-clock-active-text':'ecc-clock-text'},i));}const ang=2*Math.PI*rem/p-Math.PI/2;s.append(el('line',{x1:cx,y1:cy,x2:cx+73*Math.cos(ang),y2:cy+73*Math.sin(ang),class:'ecc-clock-hand'}),el('circle',{cx,cy,r:6,fill:'#2c66ab'}));out.textContent=`${n} mod ${p} = ${rem} · ${Math.floor(n/p)} pełnych obiegów i ${rem} kroków`;};w.setValue(23,17);return w;}
function makePoints(){const w=shell('Geometria: skąd bierze się P + Q?','Jedno dodawanie nad liczbami rzeczywistymi: wybór punktów, prosta i odbicie. Poniżej możesz wykonać do 100 kolejnych dodawań na prawdziwej grupie punktów modulo 17.');let s=createSvg(620,300),controls=make('div','ecc-step-controls'),txt=make('p','ecc-visual-caption'),stage=0;
const stages=['1. Wybieramy dwa punkty P i Q na krzywej.','2. Prowadzimy prostą przez P i Q. Trzecie przecięcie to T=(-1,1).','3. Odbijamy T względem osi X. Otrzymujemy P+Q=(-1,-1).'];
function draw(){s.replaceChildren();const X=x=>310+x*76,Y=y=>150-y*45;for(let x=-3;x<=3;x++)s.append(el('line',{x1:X(x),y1:5,x2:X(x),y2:295,class:'ecc-axis-grid'}));for(let y=-3;y<=3;y++)s.append(el('line',{x1:25,y1:Y(y),x2:595,y2:Y(y),class:'ecc-axis-grid'}));s.append(el('line',{x1:25,y1:Y(0),x2:595,y2:Y(0),class:'ecc-axis-main'}),el('line',{x1:X(0),y1:5,x2:X(0),y2:295,class:'ecc-axis-main'}));for(const sign of [1,-1]){let path=[];for(let x=-2;x<3;x+=.006){const t=x*x*x-x+1;if(t>=0&&Math.sqrt(t)<3.2){path.push(`${path.length?'L':'M'}${X(x).toFixed(1)},${Y(sign*Math.sqrt(t)).toFixed(1)}`);}else if(path.length){s.append(el('path',{d:path.join(' '),class:'ecc-curve-line'}));path=[];}}if(path.length)s.append(el('path',{d:path.join(' '),class:'ecc-curve-line'}));}
const pt=(x,y,name,cls)=>{s.append(el('circle',{cx:X(x),cy:Y(y),r:6,class:cls}));s.append(el('text',{x:X(x)+9,y:Y(y)-10,class:'ecc-point-label'},name));};pt(0,1,'P','ecc-point-primary');pt(1,1,'Q','ecc-point-primary');if(stage>=1){s.append(el('line',{x1:X(-2.2),y1:Y(1),x2:X(2.6),y2:Y(1),class:'ecc-construction-line'}));pt(-1,1,'T','ecc-point-intersection');}if(stage>=2){s.append(el('line',{x1:X(-1),y1:Y(1),x2:X(-1),y2:Y(-1),class:'ecc-reflection-line'}));pt(-1,-1,'P+Q','ecc-point-result');}txt.textContent=stages[stage];}
let prev=make('button','ecc-small-btn','← Wstecz'),next=make('button','ecc-small-btn','Dalej →');prev.type=next.type='button';prev.onclick=()=>{stage=Math.max(stage-1,0);draw();};next.onclick=()=>{stage=(stage+1)%3;draw();};controls.append(prev,next);w.append(visualPlotWithLabels(s),controls,txt,makePointRepeats());draw();return w;}
function makePointRepeats(){
  const wrap=make('div','ecc-repeat'),title=make('h4','','Powtarzaj dodawanie: P, 2P, 3P, ... 100P');
  const help=make('p','ecc-visual-caption','Punkt P = (5,1), krzywa y² = x³ + 2x + 2 (mod 17). Każdy krok to wynik poprzedni + P. To już nie prosta na zwykłym wykresie, tylko działanie modularne.');
  const row=make('div','ecc-repeat-controls'), lab=make('label','','Liczba dodawań (1–100) '),
  maxInp=make('input'), prepare=make('button','ecc-small-btn','Przelicz'),
  nav=make('div','ecc-step-controls'),prev=make('button','ecc-small-btn','← Poprzedni'),
  next=make('button','ecc-small-btn','Następny →'),play=make('button','ecc-small-btn','▶ Odtwórz'),
  reset=make('button','ecc-small-btn','↺ Od początku'),
  slider=make('input','ecc-repeat-slider'),readout=make('div','ecc-repeat-readout'),
  chart=createSvg(420,420),caption=make('p','ecc-visual-caption'),trail=make('div','ecc-repeat-trail');
  maxInp.type='number';maxInp.min='1';maxInp.max='100';maxInp.value='100';
  slider.type='range';slider.min='0';slider.max='100';slider.step='1';slider.value='0';
  [prepare,prev,next,play,reset].forEach(b=>b.type='button');
  lab.append(maxInp);row.append(lab,prepare);nav.append(prev,next,play,reset);
  wrap.append(title,help,row,slider,nav,readout,chart,caption,trail);
  let steps=[],position=0,timer=null,busy=false,order=null;
  const fmtPoint=p=>!p||p.infinity?'O':`(${p.x}, ${p.y})`;
  const isSame=(a,b)=>a&&b&&!a.infinity&&!b.infinity&&a.x===b.x&&a.y===b.y;
  function stop(){if(timer){clearInterval(timer);timer=null;}play.textContent='▶ Odtwórz';}
  function grid(active){chart.replaceChildren();const margin=34,step=(420-2*margin)/16;
    for(let i=0;i<=16;i++){
      const pos=margin+i*step;
      chart.append(el('line',{x1:pos,y1:margin,x2:pos,y2:420-margin,class:'ecc-axis-grid'}));
      chart.append(el('line',{x1:margin,y1:pos,x2:420-margin,y2:pos,class:'ecc-axis-grid'}));
      const xlbl=el('text',{x:pos,y:405,'text-anchor':'middle',class:'ecc-repeat-axis-label'},i);
      const ylbl=el('text',{x:15,y:420-margin-i*step+3,'text-anchor':'middle',class:'ecc-repeat-axis-label'},i);
      chart.append(xlbl,ylbl);
    }
    chart.append(el('line',{x1:margin,y1:420-margin,x2:420-margin,y2:420-margin,class:'ecc-axis-main'}));
    chart.append(el('line',{x1:margin,y1:margin,x2:margin,y2:420-margin,class:'ecc-axis-main'}));
    chart.append(el('text',{x:420-margin+8,y:420-margin-8,class:'ecc-axis-label'},'x'));
    chart.append(el('text',{x:margin+8,y:margin-8,class:'ecc-axis-label'},'y'));
    for(let x=0;x<17;x++)for(let y=0;y<17;y++){
      if((y*y-x*x*x-2*x-2)%17!==0)continue;
      const p={x:String(x),y:String(y)};
      let cls='ecc-repeat-dot';
      if(isSame(p,active.previous))cls+=' is-previous';
      if(isSame(p,{x:'5',y:'1'}))cls+=' is-base';
      if(isSame(p,active.result))cls+=' is-result';
      chart.append(el('circle',{cx:margin+x*step,cy:420-margin-y*step,r:isSame(p,active.result)?8:5,class:cls}));
    }
    if(active.result&&!active.result.infinity){
      const r=active.result,x=margin+Number(r.x)*step,y=420-margin-Number(r.y)*step;
      chart.append(el('text',{x:x+12,y:y-10,class:'ecc-point-label'},`${active.iteration}P`));
    }
    drawAxisLabels(chart,[399,382],[44,26]);
  }
  function paint(){if(!steps.length)return;position=Math.max(0,Math.min(position,steps.length-1));
    slider.value=String(position);const a=steps[position];grid(a);
    readout.replaceChildren(make('strong','',`${position}P = ${fmtPoint(a.result)}`));
    readout.append(make('p','',position===0?'Start: 0P = O, element neutralny.':
      `${position}P = ${position-1}P + P = ${fmtPoint(a.previous)} + (5, 1) = ${fmtPoint(a.result)}`));
    if(a.lambda!==undefined && a.lambda!==null)readout.append(make('small','',`Nachylenie modularne λ = ${a.lambda} (mod 17)`));
    if(a.special_case)readout.append(make('small','',`Przypadek szczególny: ${a.special_case}`));
    caption.textContent=`Krok ${position} z ${steps.length-1}. Niebieski: P, pomarańczowy: poprzedni punkt, zielony: wynik. ${order?`Punkt wraca do O po ${order} dodaniach, więc 100P nie oznacza 100 różnych punktów.`:''}`;
    const from=Math.max(0,position-7);trail.replaceChildren();
    for(const z of steps.slice(from,position+1)){trail.append(make('span','ecc-repeat-chip'+(z.iteration===position?' active':''),`${z.iteration}P = ${fmtPoint(z.result)}`));}
    prev.disabled=position===0;next.disabled=position>=steps.length-1;
  }
  async function load(){stop();if(busy)return;let n=Number(maxInp.value);
    if(!Number.isInteger(n)||n<1||n>100){readout.textContent='Wybierz liczbę całkowitą od 1 do 100.';return;}
    busy=true;prepare.disabled=true;readout.textContent='Pobieranie kolejnych dodawań z backendu ECC…';
    try{const response=await fetch('/education/points/repeat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:2,b:2,p:17,point:{x:5,y:1},count:n})});
      const data=await response.json();if(!response.ok)throw Error(typeof data.detail==='string'?data.detail:`HTTP ${response.status}`);
      if(!Array.isArray(data.steps)||data.steps.length!==n+1)throw Error('Nieprawidłowa odpowiedź backendu');
      steps=data.steps;order=data.order;position=0;slider.max=String(n);paint();
    }catch(error){steps=[];chart.replaceChildren();readout.textContent='Nie udało się pobrać symulacji: '+error.message;caption.textContent='Sprawdź, czy zaktualizowano education/routes.py.';}
    finally{busy=false;prepare.disabled=false;}
  }
  prepare.addEventListener('click',load);
  prev.addEventListener('click',()=>{stop();position--;paint();});
  next.addEventListener('click',()=>{stop();position++;paint();});
  reset.addEventListener('click',()=>{stop();position=0;paint();});
  slider.addEventListener('input',()=>{stop();position=Number(slider.value);paint();});
  play.addEventListener('click',()=>{
    if(timer){stop();return;}if(!steps.length)return;
    if(position>=steps.length-1)position=0;
    play.textContent='⏸ Zatrzymaj';
    timer=setInterval(()=>{if(!wrap.isConnected){stop();return;}position++;paint();if(position>=steps.length-1)stop();},350);
  });
  load();return wrap;
}
function makeKeys(){const w=shell('Od klucza prywatnego do publicznego','Zależność Q = dG: mnożenie punktu bazowego przez prywatny skalar. Wartości pochodzą z Twojego backendu.');let line=make('div','ecc-flow-row'),priv=make('div','ecc-flow-node'),base=make('div','ecc-flow-node'),res=make('div','ecc-flow-node ecc-flow-accent');base.append(make('small','','Punkt bazowy'),make('strong','','G = (5, 1)'));line.append(priv,make('span','ecc-flow-arrow','×'),base,make('span','ecc-flow-arrow','→'),res);w.append(line);w.setValue=d=>{priv.replaceChildren(make('small','','Prywatny d'),make('strong','',d.private_scalar));res.replaceChildren(make('small','','Publiczny Q'),make('strong','',fmt(d.public_point)));};w.setValue({private_scalar:5,public_point:{x:'?',y:'?'}});return w;}
function makeECDH(){const w=shell('Alicja ⇄ Bob: wymiana publicznych punktów','Prywatne skalary nie są przesyłane. Obie strony wyliczają ten sam punkt S.');let flow=make('div','ecc-ecdh-board'),a=make('div','ecc-ecdh-person'),mid=make('div','ecc-ecdh-exchange'),b=make('div','ecc-ecdh-person'),shared=make('div','ecc-shared-point');flow.append(a,mid,b);w.append(flow,shared);w.setValue=d=>{a.replaceChildren(make('strong','','Alicja'),make('small','',`dₐ = ${d.alice.private}`),make('span','',`Qₐ = ${fmt(d.alice.public)}`));b.replaceChildren(make('strong','','Bob'),make('small','',`dᵦ = ${d.bob.private}`),make('span','',`Qᵦ = ${fmt(d.bob.public)}`));mid.replaceChildren(make('span','ecc-exchange-arrow','Qₐ →'),make('span','ecc-exchange-arrow','← Qᵦ'));shared.replaceChildren(make('strong','',d.same_shared_point?'✓ Wspólny punkt jest identyczny':'Punkty są różne'),make('span','',`S = ${fmt(d.alice.shared)}`));};w.setValue({alice:{private:'?',public:{x:'?',y:'?'},shared:{x:'?',y:'?'}},bob:{private:'?',public:{x:'?',y:'?'},shared:{}},same_shared_point:false});return w;}
function makeEncryption(){
  const w=shell('Symulator szyfrowania — od d i e do odszyfrowania',
    'Ustaw wartości, uruchom obliczenia i przechodź przez wyniki z backendu. To edukacyjna krzywa modulo 17 — nie używaj jej do ochrony danych.');
  const hint=make('p','ecc-visual-caption','Poniżej znajduje się interaktywny symulator. Każdy etap pokazuje faktyczne liczby obliczone przez FastAPI.');
  w.append(hint);return w;
}
function makeSerialization(){const w=shell('Dlaczego 65 bajtów może stać się 33?','Porównaj rzeczywisty SEC 1. Prefiks 02/03 przechowuje parzystość Y; samo Y można odtworzyć.');let cols=make('div','ecc-serialize-pair'),raw=make('div','ecc-serial-block'),comp=make('div','ecc-serial-block'),foot=make('p','ecc-visual-caption');cols.append(raw,comp);w.append(cols,foot);const bar=(host,label,prefix,x,y)=>{host.replaceChildren(make('strong','',label));const line=make('div','ecc-byte-bar');line.append(make('span','ecc-byte-prefix',prefix),make('span','ecc-byte-x',x));if(y)line.append(make('span','ecc-byte-y',y));host.append(line);};w.setValue=d=>{bar(raw,'Nieskompresowany — 65 B','04','X · 32 B','Y · 32 B');bar(comp,'Skompresowany — 33 B',d.compressed.prefix,'X · 32 B','');foot.textContent=`Oszczędność 32 bajtów (${(32/65*100).toFixed(1)}%). Prefiks ${d.compressed.prefix} oznacza ${d.compressed.prefix==='02'?'parzyste':'nieparzyste'} Y.`;};w.setValue({compressed:{prefix:'02'}});return w;}
const builds={curve:makeCurve,modulo:makeModulo,points:makePoints,keys:makeKeys,ecdh:makeECDH,encryption:makeEncryption,serialization:makeSerialization};
window.ECCVisuals={mount(id){const f=builds[id];if(!f)return null;const node=f();node.id='ecc-visual-active';return node;},update(id,d){const n=document.getElementById('ecc-visual-active');if(!n)return;if(id==='modulo')n.setValue?.(Number(d.number),Number(d.p));if(id==='keys'||id==='ecdh'||id==='serialization')n.setValue?.(d);if(id==='encryption')n.setSteps?.(d.steps);}};
})();
