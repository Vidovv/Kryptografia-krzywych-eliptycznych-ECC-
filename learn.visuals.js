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
function makePoints(){
  const w=shell('Geometria dodawania punktów: sieczna i pięć stycznych',
    'Najpierw P + Q (sieczna), potem pięć podwojeń wyniku (styczne). W obu osiach jedna jednostka ma zawsze identyczną długość.');
  const svg=createSvg(620,300);
  svg.style.touchAction='none';
  svg.setAttribute('aria-label','Wykres krzywej eliptycznej z możliwością przesuwania i przybliżania');
  const nav=make('div','ecc-step-controls');
  const caption=make('p','ecc-visual-caption');
  const progress=make('p','ecc-visual-caption');
  const info=make('p','ecc-visual-caption');
  const zoomNav=make('div','ecc-step-controls');
  const prev=make('button','ecc-small-btn','← Wstecz');
  const next=make('button','ecc-small-btn','Dalej →');
  const reset=make('button','ecc-small-btn','↺ Od początku');
  const zoomIn=make('button','ecc-small-btn','＋ Przybliż');
  const zoomOut=make('button','ecc-small-btn','− Oddal');
  const fit=make('button','ecc-small-btn','◎ Dopasuj');
  [prev,next,reset,zoomIn,zoomOut,fit].forEach(b=>b.type='button');
  nav.append(prev,next,reset);
  zoomNav.append(zoomIn,zoomOut,fit);

  // Krzywa nad R: y²=x³−x+1. Wszystkie konstrukcje używają tych samych a,b.
  const a=-1,b=1;
  const f=x=>x*x*x+a*x+b;
  const P={x:0,y:1},Q={x:1,y:1},T0={x:-1,y:1},R0={x:-1,y:-1};
  const doubles=[];
  let current=R0;
  for(let i=0;i<5;i++){
    const slope=(3*current.x*current.x+a)/(2*current.y);
    const x3=slope*slope-2*current.x;
    const y3=slope*(current.x-x3)-current.y;
    const result={x:x3,y:y3};
    doubles.push({from:current,slope,intersection:{x:x3,y:-y3},result});
    current=result;
  }
  // 4 fazy dodawania i 5 * 4 fazy podwajania = 24 klatki.
  const total=24;
  let stage=0;
  const plot={x:26,y:12,w:568,h:276};
  const aspect=plot.w/plot.h;
  const fmtN=n=>Number(n.toPrecision(6)).toLocaleString('pl-PL',{maximumFractionDigits:6});
  const fmtPt=p=>`(${fmtN(p.x)}, ${fmtN(p.y)})`;
  const getPhase=()=>stage<4?{initial:true,sub:stage}:{initial:false,index:Math.floor((stage-4)/4),sub:(stage-4)%4};
  const basePoints=[P,Q,T0,R0];
  const viewportFor=(points,initial=false)=>{
    if(initial)return {cx:0,cy:0,halfY:3.25};
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const cx=(xmin+xmax)/2,cy=(ymin+ymax)/2;
    const halfY=Math.max(1.7,(ymax-ymin)*0.75,(xmax-xmin)*0.75/aspect);
    return {cx,cy,halfY};
  };
  function targetForStage(){
    const phase=getPhase();
    if(phase.initial)return viewportFor(basePoints,true);
    const d=doubles[phase.index];
    // Nie zmieniaj kadru w trakcie czterech faz tego samego podwojenia.
    return viewportFor([d.from,d.intersection,d.result]);
  }
  let view=targetForStage();
  let animationId=null;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const ease=t=>1-Math.pow(1-t,3);
  function gotoView(target,animate=true){
    if(animationId!==null){cancelAnimationFrame(animationId);animationId=null;}
    if(!animate||reduced){view={...target};paint();return;}
    const from={...view},begin=performance.now(),duration=420;
    const tick=now=>{
      const t=ease(Math.min(1,(now-begin)/duration));
      view={cx:from.cx+(target.cx-from.cx)*t,cy:from.cy+(target.cy-from.cy)*t,
        halfY:Math.exp(Math.log(from.halfY)+(Math.log(target.halfY)-Math.log(from.halfY))*t)};
      paint();
      if(t<1)animationId=requestAnimationFrame(tick);else animationId=null;
    };
    animationId=requestAnimationFrame(tick);
  }
  const geometry=()=>{
    const scale=plot.h/(2*view.halfY);
    return {scale,
      X:x=>plot.x+plot.w/2+(x-view.cx)*scale,
      Y:y=>plot.y+plot.h/2-(y-view.cy)*scale,
      xMin:view.cx-plot.w/(2*scale),xMax:view.cx+plot.w/(2*scale),
      yMin:view.cy-view.halfY,yMax:view.cy+view.halfY};
  };
  const cut=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function niceStep(span){
    const raw=span/7;
    if(!Number.isFinite(raw)||raw<=0)return 1;
    const magnitude=Math.pow(10,Math.floor(Math.log10(raw)));
    const m=raw/magnitude;
    return (m<=1?1:m<=2?2:m<=5?5:10)*magnitude;
  }
  function paint(){
    svg.replaceChildren();
    const phase=getPhase(),g=geometry();
    const X=g.X,Y=g.Y;
    const clipId='ecc-l3-viewport';
    const defs=el('defs');
    const clip=el('clipPath',{id:clipId});
    clip.append(el('rect',{x:plot.x,y:plot.y,width:plot.w,height:plot.h}));
    defs.append(clip);svg.append(defs);
    const background=el('g',{'clip-path':`url(#${clipId})`});
    const curves=el('g',{'clip-path':`url(#${clipId})`});
    const overlay=el('g',{'clip-path':`url(#${clipId})`});
    svg.append(background,curves,overlay);

    function seg(container,x1,y1,x2,y2,cls){
      container.append(el('line',{x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),class:cls}));
    }
    const step=niceStep(Math.min(g.xMax-g.xMin,g.yMax-g.yMin));
    for(let i=Math.ceil(g.xMin/step);i*step<=g.xMax&&i<1e7;i++){
      seg(background,i*step,g.yMin,i*step,g.yMax,'ecc-axis-grid');
    }
    for(let i=Math.ceil(g.yMin/step);i*step<=g.yMax&&i<1e7;i++){
      seg(background,g.xMin,i*step,g.xMax,i*step,'ecc-axis-grid');
    }
    if(g.yMin<=0&&g.yMax>=0)seg(background,g.xMin,0,g.xMax,0,'ecc-axis-main');
    if(g.xMin<=0&&g.xMax>=0)seg(background,0,g.yMin,0,g.yMax,'ecc-axis-main');

    // Wykres jednej, niezmiennej krzywej. SVG przycina także bardzo długie łuki.
    // Dla miejsc zerowych dodajemy punkt y=0 przez bisekcję, by nie robić szczelin.
    function root(x0,x1){let l=x0,r=x1,fl=f(l);for(let n=0;n<36;n++){
      const mid=(l+r)/2;
      if((fl>=0)===(f(mid)>=0)){l=mid;fl=f(mid);}else r=mid;
    }return (l+r)/2;}
    const num=3600;
    const xStep=(g.xMax-g.xMin)/num;
    for(const sign of [-1,1]){
      let path='';let open=false;
      const push=(x,y)=>{const xx=X(x),yy=Y(y);if(!Number.isFinite(xx)||!Number.isFinite(yy))return;
        path+=(open?'L':'M')+xx.toFixed(3)+','+yy.toFixed(3)+' ';open=true;};
      const flush=()=>{if(path){curves.append(el('path',{d:path,class:'ecc-curve-line'}));path='';open=false;}};
      let lastX=g.xMin,lastF=f(lastX);
      if(lastF>=0)push(lastX,sign*Math.sqrt(lastF));
      for(let i=1;i<=num;i++){
        const x=g.xMin+i*xStep,v=f(x);
        if((lastF<0&&v>=0)||(lastF>=0&&v<0)){
          const r=root(lastX,x);
          if(lastF>=0){push(r,0);flush();}
          else push(r,0);
        }
        if(v>=0){
          // Ogranicz składanie tysięcy pikseli poza ekranem bez zmiany matematyki.
          const y=sign*Math.sqrt(v);
          push(x,y);
        }else if(lastF>=0)flush();
        lastX=x;lastF=v;
      }
      flush();
    }

    function point(p,label,cls){
      if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;
      const x=X(p.x),y=Y(p.y);
      if(x<plot.x+4||x>plot.x+plot.w-4||y<plot.y+4||y>plot.y+plot.h-4)return;
      overlay.append(el('circle',{cx:x,cy:y,r:5.7,class:cls}));
      let dx=x>plot.x+plot.w-80?-65:9,dy=y<plot.y+28?17:-11;
      overlay.append(el('text',{x:x+dx,y:y+dy,class:'ecc-point-label'},label));
    }
    function lineThrough(pt,slope){
      seg(overlay,g.xMin,pt.y+slope*(g.xMin-pt.x),g.xMax,pt.y+slope*(g.xMax-pt.x),'ecc-construction-line');
    }
    if(phase.initial){
      point(P,'P','ecc-point-primary');point(Q,'Q','ecc-point-primary');
      if(phase.sub>=1)lineThrough(P,0);
      if(phase.sub>=2)point(T0,'T','ecc-point-intersection');
      if(phase.sub>=3){seg(overlay,T0.x,T0.y,R0.x,R0.y,'ecc-reflection-line');point(R0,'R = P+Q','ecc-point-result');}
      caption.textContent=[
        '1. P=(0, 1) i Q=(1, 1) leżą na tej samej krzywej y² = x³ − x + 1.',
        '2. Ponieważ P ≠ Q, rysujemy SIECZNĄ przez P i Q — to nie jest styczna.',
        '3. Sieczna przecina krzywą w trzecim punkcie T=(−1, 1).',
        '4. Odbijamy T względem osi X i otrzymujemy R=P+Q=(−1, −1).'
      ][phase.sub];
    }else{
      const d=doubles[phase.index],n=phase.index+1;
      const name=phase.index===0?'R':`R${phase.index}`;
      point(d.from,name,'ecc-point-primary');
      if(phase.sub>=1)lineThrough(d.from,d.slope);
      if(phase.sub>=2)point(d.intersection,`T${n}`,'ecc-point-intersection');
      if(phase.sub>=3){
        seg(overlay,d.intersection.x,d.intersection.y,d.result.x,d.result.y,'ecc-reflection-line');
        point(d.result,`R${n}`,'ecc-point-result');
      }
      caption.textContent=[
        `Podwojenie ${n}/5 · Punkt ${name}=${fmtPt(d.from)}. Chcemy obliczyć ${name}+${name}.`,
        `Podwojenie ${n}/5 · Rysujemy STYCZNĄ w ${name}. Jej nachylenie λ=${fmtN(d.slope)}.`,
        `Podwojenie ${n}/5 · Ta styczna ma jeszcze przecięcie z krzywą w T${n}=${fmtPt(d.intersection)}.`,
        `Podwojenie ${n}/5 · Odbijamy T${n} względem osi X. Wynik: R${n}=${fmtPt(d.result)}.`
      ][phase.sub];
    }
    prev.disabled=stage===0;
    next.disabled=stage===total-1;
    progress.textContent=`Krok ${stage+1} z ${total} · ${phase.initial?'Dodawanie P + Q — sieczna':`Podwojenie ${phase.index+1}/5 — styczna`} · skala X = Y`;
    info.textContent='Przeciągnij wykres, aby go przesunąć; kółko myszy lub przyciski służą do przybliżania. „Dopasuj” przywraca widok bieżącego etapu.';
  }
  function setStage(value){
    stage=cut(value,0,total-1);
    gotoView(targetForStage());
  }
  prev.addEventListener('click',()=>setStage(stage-1));
  next.addEventListener('click',()=>setStage(stage+1));
  reset.addEventListener('click',()=>setStage(0));
  fit.addEventListener('click',()=>gotoView(targetForStage()));
  const zoom=(factor,anchorX=view.cx,anchorY=view.cy)=>{
    const h=cut(view.halfY*factor,0.06,5e7),ratio=h/view.halfY;
    gotoView({cx:anchorX+(view.cx-anchorX)*ratio,cy:anchorY+(view.cy-anchorY)*ratio,halfY:h},false);
  };
  zoomIn.addEventListener('click',()=>zoom(0.7));
  zoomOut.addEventListener('click',()=>zoom(1.45));
  svg.addEventListener('wheel',e=>{
    e.preventDefault();
    const rect=svg.getBoundingClientRect(),g=geometry();
    const sx=(e.clientX-rect.left)*620/rect.width,sy=(e.clientY-rect.top)*300/rect.height;
    const px=view.cx+(sx-(plot.x+plot.w/2))/g.scale;
    const py=view.cy-((sy-(plot.y+plot.h/2))/g.scale);
    zoom(e.deltaY<0?0.86:1.16,px,py);
  },{passive:false});
  let drag=null;
  svg.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(animationId!==null){cancelAnimationFrame(animationId);animationId=null;}
    drag={x:e.clientX,y:e.clientY,cx:view.cx,cy:view.cy};
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove',e=>{
    if(!drag)return;
    const rect=svg.getBoundingClientRect(),g=geometry();
    view.cx=drag.cx-(e.clientX-drag.x)*(620/rect.width)/g.scale;
    view.cy=drag.cy+(e.clientY-drag.y)*(300/rect.height)/g.scale;
    paint();
  });
  const release=()=>{drag=null;};
  svg.addEventListener('pointerup',release);
  svg.addEventListener('pointercancel',release);
  w.append(visualPlotWithLabels(svg),nav,zoomNav,caption,progress,info,makePointRepeats());
  paint();
  return w;
}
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
