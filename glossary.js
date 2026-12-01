/* Słowniczek pojęć ECC — osobna zakładka. Nie koliduje z widgetem w learn.advanced.js. */
'use strict';
(() => {
  const container = document.getElementById('glossaryContainer');
  if (!container) return;

  const items = [
    // === Podstawy ===
    { id:'krzywa', term:'Krzywa eliptyczna', alias:'krzywa', category:'Podstawy',
      definition:'Zbiór punktów spełniających równanie y² = x³ + ax + b. W kryptografii pracujemy z punktami nad ciałem skończonym, a nie na gładkim wykresie.' },
    { id:'ecc', term:'ECC', alias:'kryptografia krzywych eliptycznych', category:'Podstawy',
      definition:'Rodzina algorytmów kryptograficznych opartych na operacjach na punktach krzywej eliptycznej. Oferuje bezpieczeństwo porównywalne z RSA przy znacznie krótszych kluczach (256 bitów ECC ≈ 3072 bity RSA).' },
    { id:'p', term:'Moduł p', alias:'p', category:'Podstawy',
      definition:'Liczba pierwsza określająca zbiór możliwych wartości współrzędnych. Wyniki działań sprowadzamy modulo p.' },
    { id:'modulo', term:'Modulo', alias:'mod', category:'Podstawy',
      definition:'Reszta z dzielenia przez określoną liczbę. Przykład: 23 mod 17 = 6.' },

    // === Punkty i operacje ===
    { id:'punkt', term:'Punkt P lub Q', alias:'punkt', category:'Punkty i operacje',
      definition:'Para współrzędnych (x, y) leżąca na krzywej. Istnieje też specjalny punkt O, zwany punktem w nieskończoności.' },
    { id:'o', term:'Punkt O', alias:'punkt w nieskończoności', category:'Punkty i operacje',
      definition:'Element neutralny dodawania punktów: P + O = P. Nie ma zwykłych współrzędnych (x, y).' },
    { id:'g', term:'Punkt bazowy G', alias:'G', category:'Punkty i operacje',
      definition:'Z góry ustalony punkt krzywej, od którego zaczynamy wyznaczanie kluczy publicznych.' },
    { id:'skalar', term:'Mnożenie przez skalar', alias:'kP', category:'Punkty i operacje',
      definition:'kP oznacza k-krotne dodanie punktu P do samego siebie, a nie mnożenie jego współrzędnych przez k.' },
    { id:'double', term:'Double-and-add', alias:'algorytm podwajania', category:'Punkty i operacje',
      definition:'Algorytm obliczający kP przez analizę bitów skalara i podwajanie punktów; jest szybszy od k kolejnych dodawań.' },
    { id:'lambda', term:'Lambda λ', alias:'λ', category:'Punkty i operacje',
      definition:'Współczynnik używany we wzorach dodawania i podwajania punktów. W ciele skończonym zamiast zwykłego dzielenia stosujemy odwrotność modularną.' },
    { id:'odwrotnosc', term:'Odwrotność modularna', alias:'a⁻¹ mod p', category:'Punkty i operacje',
      definition:'Liczba a⁻¹, dla której a × a⁻¹ ≡ 1 (mod p). Na przykład odwrotność 2 modulo 17 wynosi 9.' },

    // === Klucze ===
    { id:'d', term:'Skalar d', alias:'klucz prywatny', category:'Klucze',
      definition:'Liczba całkowita pełniąca rolę prywatnego klucza. Publiczny punkt obliczamy jako Q = dG. Wartość d musi pozostać tajna.' },
    { id:'q', term:'Klucz publiczny Q', alias:'Q', category:'Klucze',
      definition:'Punkt krzywej uzyskany przez pomnożenie G przez prywatny skalar d. Q można bezpiecznie udostępniać — bez d nie da się go wykorzystać do odszyfrowania.' },
    { id:'ecdlp', term:'ECDLP', alias:'problem logarytmu dyskretnego', category:'Klucze',
      definition:'Elliptic Curve Discrete Logarithm Problem. Trudność odzyskania d z publicznego Q = dG stanowi fundament bezpieczeństwa ECC. Dla secp256k1 najlepsze znane algorytmy klasyczne wymagają ok. 2¹²⁸ operacji.' },
    { id:'pem', term:'PEM', alias:'format kluczy', category:'Klucze',
      definition:'Privacy-Enhanced Mail — tekstowy format zapisu kluczy i certyfikatów. Klucze są kodowane w Base64 i otoczone nagłówkami BEGIN/END. Używany w tym projekcie do zapisywania kluczy ECC (PKCS#8 dla klucza prywatnego, SubjectPublicKeyInfo dla publicznego).' },

    // === Wymiana kluczy ===
    { id:'ecdh', term:'ECDH', alias:'Elliptic Curve Diffie-Hellman', category:'Wymiana kluczy',
      definition:'Mechanizm uzgodnienia wspólnego punktu: dₐQᵦ = dᵦQₐ. Z punktu można wyprowadzić materiał na klucz szyfrujący. Same punkty publiczne nie pozwalają obliczyć wspólnego sekretu.' },
    { id:'sekret', term:'Wspólny sekret', alias:'shared secret', category:'Wymiana kluczy',
      definition:'Wspólny punkt ECDH, którego współrzędna x jest używana jako materiał wejściowy do HKDF. W projekcie nie jest przesyłany — obie strony liczą go niezależnie.' },
    { id:'ephemeral', term:'Klucz efemeryczny', alias:'ephemeral key', category:'Wymiana kluczy',
      definition:'Jednorazowy klucz nadawcy, używany do uzgodnienia sekretu dla konkretnego szyfrowania. Zapewnia poufność do przodu (forward secrecy) — złamanie klucza długoterminowego nie odsłania starych sesji.' },

    // === Szyfrowanie ===
    { id:'hkdf', term:'HKDF', alias:'HMAC-based Key Derivation Function', category:'Szyfrowanie',
      definition:'Funkcja wyprowadzająca klucz z materiału wejściowego i soli. Nie zwiększa entropii słabego sekretu. W projekcie: HKDF-SHA256 z 16-bajtową solą, daje 32-bajtowy klucz AES.' },
    { id:'aes', term:'AES-GCM', alias:'AES w trybie Galois/Counter', category:'Szyfrowanie',
      definition:'Szyfr symetryczny uwierzytelniający: szyfruje dane i wykrywa nieuprawnione modyfikacje. Odszyfrowanie z błędnym tagiem kończy się wyjątkiem InvalidTag.' },
    { id:'nonce', term:'Nonce', alias:'number used once', category:'Szyfrowanie',
      definition:'Wartość używana przy szyfrowaniu AES-GCM, która musi być niepowtarzalna dla tego samego klucza. Nie musi być tajna. W projekcie: 12 losowych bajtów na każde szyfrowanie.' },
    { id:'salt', term:'Salt (sól)', alias:'sól HKDF', category:'Szyfrowanie',
      definition:'Losowa wartość wejściowa HKDF, która pomaga uzyskiwać różne wyniki wyprowadzania klucza. Nie jest tajna. W projekcie: 16 losowych bajtów.' },
    { id:'aad', term:'AAD', alias:'Additional Authenticated Data', category:'Szyfrowanie',
      definition:'Dodatkowe dane uwierzytelniane przez AES-GCM, które nie są szyfrowane, ale ich modyfikacja unieważnia tag. W projekcie AAD to nagłówek formatu pliku ECC (magic ECCF + wersja).' },

    // === Format ===
    { id:'sec1', term:'SEC 1', alias:'zapis punktu', category:'Format',
      definition:'Standard zapisu punktu ECC: nieskompresowany 04|X|Y lub skompresowany 02/03|X. W projekcie używany przy serializacji kluczy efemerycznych.' },
    { id:'compressed', term:'Kompresja punktu', alias:'compressed point', category:'Format',
      definition:'Przechowuje X i jeden bit informacji o Y (parzystość). W secp256k1 zapis zajmuje 33 bajty zamiast 65. Y odtwarzamy z równania krzywej i bitu parzystości.' },
  ];

  const ORDER = ['Wszystko', 'Podstawy', 'Punkty i operacje', 'Klucze', 'Wymiana kluczy', 'Szyfrowanie', 'Format'];
  const state = { category: 'Wszystko', query: '' };

  const search = document.getElementById('glossarySearch');
  const filters = document.getElementById('glossaryFilters');

  // — filtry kategorii —
  if (filters) {
    ORDER.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'glossary-filter';
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', String(cat === state.category));
      btn.addEventListener('click', () => {
        state.category = cat;
        filters.querySelectorAll('button').forEach(b => {
          b.setAttribute('aria-pressed', String(b.textContent === cat));
        });
        render();
      });
      filters.appendChild(btn);
    });
  }

  // — wyszukiwarka —
  if (search) {
    search.addEventListener('input', () => {
      state.query = search.value;
      render();
    });
  }

  function matches(item) {
    if (state.category !== 'Wszystko' && item.category !== state.category) return false;
    const q = state.query.trim().toLowerCase();
    if (!q) return true;
    const hay = (item.term + ' ' + (item.alias || '') + ' ' + item.definition + ' ' + item.category).toLowerCase();
    return hay.includes(q);
  }

  function makeCard(item) {
    const card = document.createElement('article');
    card.className = 'glossary-card';
    card.id = 'glossary-' + item.id;
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.setAttribute('aria-label', 'Otwórz szczegóły: ' + item.term);
    card.addEventListener('click', () => window.openGlossaryDetail?.(item.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.openGlossaryDetail?.(item.id); } });

    const cat = document.createElement('span');
    cat.className = 'glossary-cat';
    cat.textContent = item.category;
    card.appendChild(cat);

    const h = document.createElement('h3');
    h.textContent = item.term;
    card.appendChild(h);

    if (item.alias) {
      const a = document.createElement('span');
      a.className = 'glossary-alias';
      a.textContent = item.alias;
      card.appendChild(a);
    }

    const p = document.createElement('p');
    p.textContent = item.definition;
    card.appendChild(p);

    const more = document.createElement('span');
    more.className = 'glossary-more';
    more.textContent = 'Zobacz wyjaśnienie i przykłady →';
    card.appendChild(more);
    return card;
  }

  function render() {
    container.replaceChildren();
    const visible = items.filter(matches);
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'glossary-empty';
      empty.textContent = 'Brak pojęć pasujących do filtra. Zmień kategorię lub wyczyść wyszukiwanie.';
      container.appendChild(empty);
      return;
    }
    const frag = document.createDocumentFragment();
    visible.forEach(item => frag.appendChild(makeCard(item)));
    container.appendChild(frag);
  }

  render();
})();