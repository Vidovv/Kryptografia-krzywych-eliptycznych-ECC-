"use strict";
(() => {
  const events = [
    {year:"Przed 1970",group:"poczatki",name:"Problem przekazywania sekretnego klucza",tag:"Punkt wyjścia",brief:"Aby móc bezpiecznie rozmawiać, trzeba było najpierw bezpiecznie dostarczyć drugiej osobie tajny klucz.",details:["W wielu dawnych rozwiązaniach nadawca i odbiorca używali tego samego sekretu. Problemem był jego transport: przechwycenie klucza mogło umożliwić odczytanie wiadomości.","Gdy kryptografii używały przede wszystkim niewielkie, zamknięte grupy, fizyczne przekazywanie kluczy było wykonalne. Rozwój publicznych sieci komputerowych znacznie utrudnił taką praktykę."],meaning:"Potrzebowano sposobu uzgodnienia bezpieczeństwa bez wcześniejszego przekazywania wspólnego sekretu."},
    {year:"1965",group:"poczatki",name:"James Ellis i pomysł klucza publicznego",tag:"Brytyjskie badania",brief:"Pojawiła się koncepcja, w której nie trzeba ukrywać wszystkich informacji potrzebnych do bezpiecznej komunikacji.",details:["W dokumencie wskazano Jamesa Ellisa jako autora wczesnej koncepcji kryptografii z kluczem publicznym.","Prace brytyjskiego GCHQ rozwijały się później w tajemnicy. Według opisu dokumentu doprowadziły do funkcjonalnych rozwiązań w 1973 roku, lecz informacje o tych badaniach ujawniono dopiero w 1997 roku."],meaning:"Idea kryptografii asymetrycznej istniała przed jej publicznym rozpowszechnieniem."},
    {year:"1973",group:"poczatki",name:"Rozwój tajnych rozwiązań GCHQ",tag:"Niepubliczne badania",brief:"Brytyjskie prace nad szyfrowaniem asymetrycznym doprowadziły do praktycznych rozwiązań.",details:["Dokument opisuje ten etap jako powstanie funkcjonalnego rozwiązania w ramach poufnych prac GCHQ.","Publiczna historia kryptografii przez długi czas nie uwzględniała tych prac, ponieważ zostały odtajnione w 1997 roku."],meaning:"W historii nauki nie wszystkie odkrycia od razu trafiają do publicznych publikacji."},
    {year:"1976",group:"przelom",name:"Diffie i Hellman: uzgodnienie wspólnego sekretu",tag:"Publiczny przełom",brief:"Dwie osoby mogą uzgodnić wspólny sekret, nawet gdy komunikują się przez publiczną sieć.",details:["Whitfield Diffie i Martin Hellman przedstawili publicznie rozwiązanie oparte na trudności pewnych działań matematycznych.","Najważniejsza intuicja: obie strony wymieniają informacje, które nie muszą być tajne, ale na ich podstawie potrafią osobno uzyskać zgodny sekret.","Był to kluczowy krok w rozwoju publicznie znanej kryptografii asymetrycznej."],meaning:"Nie trzeba przesyłać gotowego sekretu, by obie strony mogły go otrzymać."},
    {year:"1977",group:"przelom",name:"RSA: kolejny ważny system",tag:"Kryptografia asymetryczna",brief:"Rivest, Shamir i Adleman opracowali rozwiązanie wykorzystujące inne własności liczb niż późniejsze ECC.",details:["Nazwa RSA pochodzi od nazwisk twórców: Ron Rivest, Adi Shamir i Leonard Adleman.","Działanie opiera się na odpowiednio dobranych dużych liczbach i trudności niektórych operacji wykonywanych w odwrotnym kierunku.","RSA stał się jednym z najważniejszych przykładów wykorzystania klucza publicznego."],meaning:"Kryptografia asymetryczna może mieć różne podstawy matematyczne — ECC jest jedną z nich."},
    {year:"1985",group:"ecc",name:"Victor Miller proponuje krzywe eliptyczne",tag:"Narodziny ECC",brief:"Pojawia się pomysł wykorzystania punktów specjalnych krzywych zamiast klasycznych działań na liczbach.",details:["Victor S. Miller zaproponował wykorzystanie krzywych eliptycznych w kryptografii.","W takim podejściu łatwo obliczyć punkt publiczny na podstawie punktu bazowego i tajnej liczby, ale odzyskanie tajnej liczby z samych punktów jest bardzo trudne przy prawidłowo dobranych parametrach.","Dokument przedstawia ECC jako rozwiązanie pozwalające osiągać wysoki poziom bezpieczeństwa przy odpowiednim doborze parametrów."],meaning:"W Twojej aplikacji to właśnie zależność Q = d · G jest sercem generowania klucza publicznego."},
    {year:"1997",group:"ecc",name:"Ujawnienie wcześniejszych prac GCHQ",tag:"Odtajnienie",brief:"Świat poznaje część wcześniejszych brytyjskich badań nad kryptografią asymetryczną.",details:["Według dokumentu osiągnięcia GCHQ pozostawały poufne aż do 1997 roku.","Ujawnienie tych prac zmieniło sposób opowiadania historii klucza publicznego: nie wszystkie pomysły pojawiły się najpierw w otwartych publikacjach."],meaning:"Daty publicznych publikacji nie zawsze są datami pierwszego opracowania pomysłu."},
    {year:"Rozwój ECC",group:"ecc",name:"Wdrażanie ECC i spory patentowe",tag:"Upowszechnianie",brief:"Obok zalet matematycznych ważne stały się dostępność implementacji i prawa patentowe.",details:["Dokument wspomina patenty i spory wokół rozwiązań firmy Certicom oraz istnienie otwartych implementacji, np. OpenSSL.","Patent na konkretną technikę implementacyjną to nie to samo co wyłączne prawo do całej idei krzywych eliptycznych.","To wątek historyczny opisany w źródle. Status prawny poszczególnych rozwiązań zmieniał się w czasie i nie jest tu oceniany."],meaning:"Upowszechnienie technologii zależy również od możliwości jej wdrożenia w praktyce."},
    {year:"Współcześnie",group:"dzis",name:"ECC w bezpiecznej komunikacji",tag:"Praktyczne zastosowanie",brief:"ECC pomaga stronom komunikacji uzyskać wspólny sekret, z którego można wyprowadzić klucze szyfrujące dane.",details:["Dokument podkreśla wykorzystanie ECC do uzgadniania kluczy szyfrowania symetrycznego.","W praktyce mechanizm z użyciem ECC może pomóc ustalić sekret, a szybki algorytm symetryczny zabezpiecza następnie wiadomości i pliki.","Takie połączenie różnych technik możesz zaobserwować również w swojej aplikacji demonstracyjnej."],meaning:"ECC służy często do bezpiecznego uzgodnienia klucza, a nie bezpośredniego szyfrowania całych plików."},
    {year:"Polska",group:"dzis",name:"Szyfrator Narodowy",tag:"Przykład z Polski",brief:"Dokument przedstawia urządzenie kryptograficzne opracowane z myślą o polskich zastosowaniach cywilnych i administracyjnych.",details:["Szyfrator Narodowy opisano jako rozwiązanie oparte na ECC, związane z Instytutem Matematyki i Kryptologii Wydziału Cybernetyki Wojskowej Akademii Technicznej oraz WASKO S.A.","To przykład, że zagadnienia krzywych eliptycznych nie są tylko teorią omawianą na uczelniach, lecz znajdują zastosowanie w konkretnych projektach."],meaning:"ECC ma także praktyczne przykłady wykorzystania rozwijane w Polsce."}
  ];
  const labels=[['all','Wszystkie'],['poczatki','Początki'],['przelom','Przełom lat 70.'],['ecc','Rozwój ECC'],['dzis','Zastosowania']];
  const filters=document.getElementById('history-filters');
  const timeline=document.getElementById('history-timeline');
  if(!filters||!timeline) return;
  let current='all';
  const create=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;};
  function render(){
    filters.replaceChildren();timeline.replaceChildren();
    labels.forEach(([id,label])=>{const b=create('button',`history-filter${current===id?' active':''}`,label);b.type='button';b.setAttribute('aria-pressed',String(current===id));b.onclick=()=>{current=id;render()};filters.appendChild(b)});
    events.filter(e=>current==='all'||e.group===current).forEach((event,index)=>{
      const item=create('details','history-event');
      const heading=create('summary','history-event-head');
      const year=create('span','history-year',event.year);
      const main=create('span','history-event-main');
      const tag=create('span','history-event-tag',event.tag);
      main.append(create('strong','',event.name),create('span','history-brief',event.brief));
      heading.append(year,main,tag,create('span','history-expand','+'));
      const detail=create('div','history-event-detail');
      event.details.forEach(t=>detail.appendChild(create('p','',t)));
      const why=create('div','history-why');why.append(create('strong','','Dlaczego to ważne? '),document.createTextNode(event.meaning));detail.appendChild(why);
      item.append(heading,detail);
      if(index===0)item.open=true;
      timeline.appendChild(item);
    });
  }
  render();
})();
