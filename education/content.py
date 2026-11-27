
LESSON_CONTENT = {
 "curve": {
  "intro":"Krzywa eliptyczna to zbiór punktów spełniających określone równanie. W kryptografii pracujemy na skończonym zbiorze punktów modulo liczbę pierwszą p.",
  "blocks":[
   {"heading":"Dwa rodzaje wizualizacji","body":"Wykres ciągły na liczbach rzeczywistych pomaga zrozumieć geometrię. Krzywa kryptograficzna to jednak dyskretne pary (x,y) modulo p.","formula":"y² ≡ x³ + ax + b (mod p)"},
   {"heading":"Punkt w nieskończoności","body":"Specjalny element O działa jak zero w dodawaniu punktów: P+O=P."}],
  "interaction":{"type":"finite-curve-plot","endpoint":"/education/curve/points"},
  "quiz":{"question":"Czy krzywa kryptograficzna modulo p jest ciągłym wykresem?","options":["Tak","Nie"],"correct_index":1,"explanation":"W ciele skończonym punkty mają dyskretne współrzędne."}
 },
 "modulo": {
  "intro":"Działania modulo sprowadzają wyniki do reszty z dzielenia. To podstawa liczenia współrzędnych punktów.",
  "blocks":[{"heading":"Reszta","body":"Przykład: 23 mod 17 = 6.","formula":"23 = 1·17 + 6"},
            {"heading":"Odwrotność modularna","body":"W ciele modulo p dzielenie przez niezerową liczbę zastępujemy mnożeniem przez jej odwrotność.","formula":"3·6 ≡ 1 (mod 17)"}],
  "interaction":{"type":"modulo-calculator","endpoint":"/education/modulo"},
  "quiz":{"question":"Ile wynosi 23 mod 17?","options":["6","17","23"],"correct_index":0,"explanation":"23 = 1×17 + 6."}
 },
 "points": {
  "intro":"Na krzywej definiujemy dodawanie P+Q, podwajanie 2P i mnożenie skalarne kP.",
  "blocks":[{"heading":"Dodawanie","body":"Współczynnik λ obliczamy z różnicy współrzędnych, korzystając z odwrotności modularnej.","formula":"λ=(y₂−y₁)/(x₂−x₁) mod p"},
            {"heading":"Double-and-add","body":"Mnożenie kP wykorzystuje zapis binarny k. W każdej iteracji podwajamy dodawany punkt i opcjonalnie dodajemy go do wyniku.","formula":"13P = 8P + 4P + P"}],
  "interaction":{"type":"point-playground","endpoints":["/education/points/add","/education/points/double","/education/points/multiply"]},
  "quiz":{"question":"Jak wyznaczyć 3P?","options":["Pomnożyć współrzędne przez 3","Obliczyć 2P+P","Obliczyć 2P+2P"],"correct_index":1,"explanation":"Mnożenie skalarne to wielokrotne dodawanie punktu."}
 },
 "keys": {
  "intro":"Prywatny klucz d jest skalarem, a publiczny Q to wynik mnożenia punktu bazowego G.",
  "blocks":[{"heading":"Generowanie","body":"Wyznaczenie Q z d jest szybkie dzięki double-and-add.","formula":"Q=dG"},
            {"heading":"ECDLP","body":"Odzyskanie d ze znanych G i Q jest problemem logarytmu dyskretnego na krzywej eliptycznej. Duża krzywa chroni przed znanymi efektywnymi algorytmami klasycznymi."}],
  "interaction":{"type":"toy-key-generator","endpoint":"/education/keys/demo"},
  "quiz":{"question":"Który element pozostaje tajny?","options":["G","Q","d"],"correct_index":2,"explanation":"d to klucz prywatny; Q=dG to klucz publiczny."}
 },
 "ecdh": {
  "intro":"ECDH pozwala dwóm stronom obliczyć ten sam punkt bez przesyłania prywatnych skalarów.",
  "blocks":[{"heading":"Wymiana","body":"Alicja publikuje Qₐ=dₐG, a Bob Qᵦ=dᵦG."},
            {"heading":"Wspólny punkt","body":"Alicja oblicza dₐQᵦ, a Bob dᵦQₐ; wyniki są takie same.","formula":"dₐ(dᵦG)=dᵦ(dₐG)"}],
  "interaction":{"type":"alice-bob-demo","endpoint":"/education/ecdh/demo"},
  "quiz":{"question":"Czy Alicja przesyła Bobowi swój klucz prywatny?","options":["Tak","Nie"],"correct_index":1,"explanation":"Wymieniane są tylko punkty publiczne."}
 },
 "encryption": {
  "intro":"ECC nie szyfruje tutaj całego pliku. ECDH uzgadnia sekret, HKDF tworzy klucz, a AES-GCM szyfruje bajty.",
  "blocks":[{"heading":"Sekret ECDH","body":"Jednorazowy klucz nadawcy i publiczny klucz odbiorcy prowadzą do tego samego punktu co operacja odbiorcy."},
            {"heading":"AES-GCM","body":"AES-GCM szyfruje treść i dodaje tag uwierzytelniający; błędny klucz lub zmienione dane powodują odrzucenie."}],
  "interaction":{"type":"encryption-flow","endpoint":"/education/encryption/process"},
  "quiz":{"question":"Który algorytm szyfruje bajty pliku?","options":["ECDH","AES-GCM","HKDF"],"correct_index":1,"explanation":"ECDH uzgadnia sekret, HKDF wyprowadza klucz, AES-GCM szyfruje dane."}
 },
 "serialization": {
  "intro":"SEC 1 określa zapis punktów w bajtach. Punkt można zapisać z obiema współrzędnymi albo w postaci skompresowanej.",
  "blocks":[{"heading":"Nieskompresowany","body":"Prefiks 04, potem 32 bajty X i 32 bajty Y.","formula":"04 || X || Y"},
            {"heading":"Skompresowany","body":"Prefiks 02/03 oznacza parzystość Y, dzięki czemu Y można odzyskać z X oraz równania secp256k1.","formula":"02/03 || X"}],
  "interaction":{"type":"sec1-inspector","endpoints":["/education/serialization/demo","/education/serialization/deserialize"]},
  "quiz":{"question":"Ile bajtów ma skompresowany punkt secp256k1?","options":["33","32","65"],"correct_index":0,"explanation":"1 bajt prefiksu + 32 bajty współrzędnej X."}
 }
}
