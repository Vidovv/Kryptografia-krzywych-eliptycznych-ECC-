'use strict';
(() => {
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;};
  const add=(parent,...children)=>{children.forEach(c=>parent.append(c));return parent;};
  const point = p => !p || p.infinity ? 'O (punkt w nieskończoności)' : `(${p.x}, ${p.y})`;
  function graph(step) {
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 380 370');svg.setAttribute('role','img');svg.setAttribute('aria-label','Punkty krzywej modulo 17, aktualny wynik '+point(step.result));svg.classList.add('edu-successive-graph');
    const make=(name,attrs)=>{const a=document.createElementNS(ns,name);Object.entries(attrs).forEach(([k,v])=>a.setAttribute(k,String(v)));svg.append(a);return a;};
    const at=(x,y)=>[38+x*18,337-y*18];
    for(let i=0;i<=16;i++) {
      make('line',{x1:38+i*18,y1:49,x2:38+i*18,y2:337,class:'edu-successive-grid'});
      make('line',{x1:38,y1:337-i*18,x2:326,y2:337-i*18,class:'edu-successive-grid'});
      if(i%4===0){const a=make('text',{x:38+i*18,y:354,'text-anchor':'middle',class:'edu-successive-axis'});a.textContent=i;const b=make('text',{x:29,y:341-i*18,'text-anchor':'end',class:'edu-successive-axis'});b.textContent=i;}
    }
    make('line',{x1:38,y1:337,x2:326,y2:337,class:'edu-successive-mainaxis'});
    make('line',{x1:38,y1:49,x2:38,y2:337,class:'edu-successive-mainaxis'});
    const xLabel=make('text',{x:334,y:330,class:'edu-successive-axistitle'});xLabel.textContent='x';
    const yLabel=make('text',{x:45,y:40,class:'edu-successive-axistitle'});yLabel.textContent='y';
    for(let x=0;x<17;x++)for(let y=0;y<17;y++)if(((y*y-x*x*x-2*x-2)%17+17)%17===0){const [cx,cy]=at(x,y);make('circle',{cx,cy,r:4,class:'edu-successive-dot'});}
    const labels=[['P',step.added,'edu-successive-base'],['Poprzedni',step.previous,'edu-successive-previous'],['Wynik',step.result,'edu-successive-current']];
    for(const [caption,p,klass] of labels){if(p?.infinity || !p)continue;const [cx,cy]=at(Number(p.x),Number(p.y));make('circle',{cx,cy,r:9,class:klass});const t=make('text',{x:Math.min(cx+12,328),y:Math.max(cy-10,48),class:'edu-successive-pointlabel'});t.textContent=caption;}
    return svg;
  }
  function mount(){
    const root=el('section','edu-widget edu-successive'),title=el('h3','', 'Najpierw zrozum dodawanie: skąd się bierze 2P, 3P, 4P i 5P?');
    add(root,title,el('p','edu-muted','P = (5,1) na krzywej y² = x³ + 2x + 2 (mod 17). Każdy następny punkt otrzymujemy jako poprzedni punkt + P — NIE przez mnożenie współrzędnych.'));
    const toolbar=el('div','edu-successive-toolbar'),label=el('label','','Ile kolejnych punktów?'),count=el('input');count.type='number';count.min='1';count.max='18';count.step='1';count.value='5';label.append(count);
    const run=el('button','edu-btn','Przelicz'),back=el('button','edu-btn','← Poprzedni'),next=el('button','edu-btn','Następny →');
    toolbar.append(label,run);root.append(toolbar);
    const status=el('p','edu-muted'),selector=el('div','edu-successive-choices'),view=el('div','edu-successive-main'),canvas=el('div','edu-successive-canvas'),details=el('div','edu-successive-details');view.append(canvas,details);
    const nav=el('div','edu-actions');nav.append(back,next);root.append(status,selector,view,nav);
    let steps=[],index=0,token=0;
    function item(label,value){return add(el('div','edu-successive-row'),el('span','',label),el('strong','',value));}
    function draw(){
      if(!steps.length)return;const s=steps[index];status.textContent=`Krok ${s.k} z ${steps.length} · ${s.k}P = ${point(s.result)}`;
      selector.replaceChildren();steps.forEach((st,i)=>{const btn=el('button','edu-successive-chip'+(i===index?' active':''),`${st.k}P`);btn.type='button';btn.setAttribute('aria-pressed',String(i===index));btn.addEventListener('click',()=>{index=i;draw();});selector.append(btn);});
      canvas.replaceChildren(graph(s));details.replaceChildren(el('h4','',`${s.k}P = ${s.k===1?'O + P':`${s.k-1}P + P`}`),item('Wynik poprzedni',point(s.previous)),item('Dodajemy P',point(s.added)),item('Nowy wynik',point(s.result)));
      if(s.k===1){details.append(el('p','edu-successive-explain','Punkt O to element neutralny: O + P = P. Na razie niczego nie obliczamy.'));}
      else if(s.special_case){details.append(el('p','edu-successive-explain',s.special_case+' — tutaj nie stosujemy zwykłych wzorów na λ.'));}
      else{
        const kind=s.operation==='doubling';
        const previous=`(${s.previous.x}, ${s.previous.y})`;
        const formula=kind?'λ = (3·x₁² + a) · (2·y₁)⁻¹ mod 17':'λ = (y₂ − y₁) · (x₂ − x₁)⁻¹ mod 17';
        details.append(el('p','edu-successive-explain',kind?`Powiększamy P do 2P: dodajemy punkt ${previous} do niego samego. Korzystamy ze wzoru na podwajanie.`:`Dodajemy ${previous} i P = (5,1). Używamy wzoru na dwa różne punkty.`));
        const math=el('div','edu-successive-formulas');
        const x1=Number(s.previous.x),y1=Number(s.previous.y),x2=5,y2=1,L=s.lambda;
        const numeratorText=kind?`(3 × ${x1}² + 2) mod 17 = ${s.numerator}`:`(${y2} − ${y1}) mod 17 = ${s.numerator}`;
        const denominatorText=kind?`(2 × ${y1}) mod 17 = ${s.denominator}`:`(${x2} − ${x1}) mod 17 = ${s.denominator}`;
        math.append(item('Wzór na λ',formula),item('Licznik',numeratorText),item('Mianownik',denominatorText),item('Odwrotność mianownika',`${s.denominator}⁻¹ mod 17 = ${s.denominator_inverse}`),item('Współczynnik λ',`${s.numerator} × ${s.denominator_inverse} mod 17 = ${L}`),item('Nowa współrzędna X',`(${L}² − ${x1} − ${x2}) mod 17 = ${s.x3}`),item('Nowa współrzędna Y',`(${L} × (${x1} − ${s.x3}) − ${y1}) mod 17 = ${s.y3}`));
        const exp=el('details','edu-successive-equations'),summary=el('summary','','Pokaż wszystkie obliczenia λ, X i Y');exp.append(summary,math);details.append(exp);
        if(s.k===5)details.append(el('p','edu-successive-explain','Dlatego 5P = (9,16): nie mnożymy (5,1) razy 5, tylko dodajemy 4P = (3,1) do P = (5,1) według wzorów ECC.'));
      }
      back.disabled=index===0;next.disabled=index===steps.length-1;
    }
    back.addEventListener('click',()=>{index=Math.max(0,index-1);draw();});next.addEventListener('click',()=>{index=Math.min(steps.length-1,index+1);draw();});
    async function refresh(){const k=Number(count.value);if(!Number.isInteger(k)||k<1||k>18){status.textContent='Wybierz liczbę całkowitą od 1 do 18.';return;}const current=++token;run.disabled=true;status.textContent='Obliczanie punktów przez FastAPI…';try{
       const response=await fetch('/education/points/successive',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a:2,b:2,p:17,point:{x:5,y:1},count:k})});const data=await response.json();if(!response.ok)throw Error(typeof data.detail==='string'?data.detail:`HTTP ${response.status}`);if(current!==token||!root.isConnected)return;steps=data.steps;index=Math.min(steps.length-1,4);draw();
     }catch(e){status.textContent='Błąd pobierania obliczeń: '+e.message;}finally{if(current===token)run.disabled=false;}}
    run.addEventListener('click',refresh);queueMicrotask(refresh);return root;
  }
  window.ECCSuccessive={mount};
})();
