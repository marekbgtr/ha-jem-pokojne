# Jem pokojne · 1.2.2

V časti Moje potraviny môžeš cez Upraviť zmeniť názov, jednotku aj hodnoty podľa etikety. Zmeny platia len pre nové zápisy.
Slovenský plánovač jedál, nákupov a denník pre Home Assistant. Mobilná PWA a samostatná karta pre kuchyňu. Jeden spoločný profil pre správcov. Aplikácia neurčuje diagnózu ani liečbu. Cieľ a trvanie eliminačnej fázy si dohodni s odborníkom.

## Kalorický denník

V časti Dnes vyber dátum a stlač + pri jedle. Vyhľadávanie funguje aj bez diakritiky. Vyber potravinu, uprav množstvo a čas, potom ulož. Ťuknutím na riadok upravíš alebo odstrániš porciu. Cieľ v Nastaveniach je nepovinný.

Základ tvorí 48 orientačných položiek na 100 g jedlej časti alebo 100 ml nápoja. Ide o všeobecné odhady, nie overenú databázu konkrétnych značiek. Rozlišuj suchú a uvarenú surovinu. Pre konkrétny výrobok vyber Moje potraviny, zadaj značku a hodnoty z etikety. Neznáme živiny nechaj prázdne. Pri chýbajúcej hodnote sa za danú živinu nezobrazí neúplný súčet. Položka si uchová pôvodné hodnoty aj po odstránení výrobku z katalógu.

Pri prvom zápise do dňa s pôvodným odhadom zvoľ, či ho pripočítať ako ďalšiu energiu alebo nahradiť. Pôvodný text zostáva. Cez Príznaky a váha upravíš ďalšie kcal mimo položiek. Zápis percent plánovanej porcie pridáva ručnú energiu bez makier. Rovnaké jedlo zapisuj iba raz. Zmazanie celého denného záznamu odstráni aj jeho položky. CSV obsahuje denné súčty, JSON aj jednotlivé porcie a súkromné potraviny. Pred aktualizáciou exportuj JSON, po aktualizácii nepoužívaj staré klienty na zápis. Stále platí limit 2 MB na synchronizovanú kópiu. Nové záznamy sa nezdieľajú cez kuchynskú kartu.

## Prechod z 1.0.0 alebo 1.1.0

1. Na telefóne exportuj JSON cez Nastavenia a vytvor zálohu Home Assistanta. Pred aktualizáciou ukonči úpravy na iných zariadeniach.
2. Zo ZIP skopíruj celý priečinok custom_components/fodmap_planner do /config/custom_components/ a prepíš súbory. Ponechaj existujúcu integráciu a .storage/fodmap_planner.data. Reštartuj HA.
3. Na pôvodnej adrese otvor /fodmap_planner/index.html a obnov stránku. Pri starej verzii zavri všetky okná PWA a znovu otvor. Nemaž údaje webu. Skontroluj profil, denník a verziu zariadenia v HA.
4. Pri zmene adresy vrátane prechodu z HTTP na HTTPS sa lokálne dáta nezdieľajú. Na novej adrese najprv pripoj HA a zvoľ Načítať z HA, ak je tam aktuálna kópia. Pri rozdieloch najprv exportuj obe verzie a zlúč zmeny ručne. Načítanie nahrádza miestne dáta. Starý klient nepozná nové režimy.
5. Pre novú inštaláciu po reštarte pridaj Jem pokojne v Nastaveniach → Zariadenia a služby. Nastav meno a počet jedál. V Jedálnom lístku zvoľ Zostaviť týždeň. Obnova týždňa nahradí jeho plán a odškrtnutia nákupu.

## Telefón

Na súkromnom telefóne otvor priamo https://ADRESA_HA/fodmap_planner/index.html s platným certifikátom a príslušným portom. V Chrome použi Inštalovať aplikáciu. Po prvom načítaní funguje lokálne aj bez spojenia. Na HTTP zostáva manuálne pripojenie, bez garantovanej offline prevádzky. Správcovské údaje posielaj iba po zabezpečenom spojení.

V Nastaveniach použi Prihlásiť cez HA a zapamätať na HTTPS alebo pôvodný ručne vložený token správcu iba v pamäti. Zapamätanie uloží obnovovací token do localStorage danej adresy. Používaj iba na dôveryhodnom zariadení s dôveryhodnými skriptmi. Odpojiť odstráni token a pokúsi sa ho odvolať. Relácie môžeš odvolať v profile HA. Lokálna kópia denníka ostáva aj po odpojení. Všetci správcovia HA majú prístup k spoločným údajom. Štyri pôvodné senzory sú viditeľné podľa oprávnení HA.

Po kontrole revízie zapni Automaticky odosielať uložené zmeny do HA. Uložené zmeny sa odošlú po krátkej pauze počas otvorenia aplikácie. Offline čakajú na pripojenie. Nahratie z HA na ďalší telefón je ručné. Pri konflikte exportuj JSON a skontroluj verzie. Bez potvrdeného prenosu nevymazávaj lokálnu kópiu.

## Denník a fázy

V časti Fázy diéty vyber režim. Starý profil si zachová fázu. Bežná strava umožňuje voľný zápis. Upokojenie používa pôvodnú elimináciu. Reintrodukcia eviduje jednu skúšku s ručne zadanými dávkami. Všetky návrhy stále používajú pôvodné knižné limity AKV z roku 2020, strany 32–33. Výber režimu nemení porcie automaticky. V personalizovanom režime generátor navyše vynechá posledné hodnotenia Nejem a Netolerujem pri presnej zhode názvu suroviny. Použi našepkávač. Pri ručnej výmene jedla skontroluj suroviny. Trvalé vylúčenia nastav v profile.

V Denníku otvor Tolerancia potravín. Pozorovania sa ukladajú samostatne. Tlačidlá percent pripočítavajú odhad kcal za každé stlačenie. Skontroluj súčet a ulož záznam. Sedemdňové priemery používajú dostupné záznamy do vybraného dňa. JSON obsahuje celý denník vrátane pozorovaní, CSV iba denné záznamy.

## Kuchynský dashboard

1. V osobnom pláne zapni zdieľanie, ulož nastavenia a odošli do HA. Jedlá s postupom sú potom dostupné všetkým prihláseným účtom HA. Do názvov a receptov neuvádzaj súkromné údaje.
2. Na tablete používaj samostatný nesprávcovský účet. V HA pridaj zdroj dashboardu ako JavaScript modul s URL /fodmap_planner/kitchen.js?v=1.2.2 a obnov dashboard.
3. Pridaj manuálnu kartu, najlepšie v zobrazení Panel.

```yaml
type: custom:jem-kitchen
```

Karta kontroluje plán každých 30 sekúnd. Prepočet 1–6 porcií upravuje len zobrazenie množstiev. Pôvodný recept a nákup zostanú rovnaké. Použi WebView s podporou JavaScript modulov a Shadow DOM. Prístup vypni zrušením zdieľania a opätovným odoslaním.

## GitHub a HACS

Navrhnutý repozitár je marekbgtr/ha-jem-pokojne. Pri inom názve uprav documentation, issue_tracker a codeowners v manifest.json. Rozbaľ archív do koreňa čistého repozitára vrátane .github a .gitignore. Nenahrávaj zálohy, .storage ani prístupové údaje. Po push na main skontroluj Actions → Tests. Potom vytvor Release s tagom v1.2.2. V HACS pridaj URL repozitára medzi vlastné repozitáre typu Integrácia. Nepotrebuješ GitHub Pages. Balík nebol overený v HACS ani na fyzickom tablete.

Lokálne testy vyžadujú Node 22 a Python 3.13 alebo kompatibilné verzie. Príkazy sú v .github/workflows/tests.yml. Test šablón simuluje prostredie stránky a prenos. Po nasadení over zmenu revízie, odpojenie, prístup nesprávcu len k zdieľaným jedlám, zmenu dňa a obnovu PWA.

## 1.2.2 · Časová os

V pôvodnom denníku na GitHub Pages použi Exportovať dáta (šípka nadol). Na tom istom telefóne a v rovnakom prehliadači ako obvykle over, že v denníku vidíš svoju históriu. V Jem pokojne otvor Nastavenia → Stravovací denník z GitHub Pages a vyber denik-export-…json. Funkcia Obnoviť JSON je iba pre zálohy Jem pokojne. Pred potvrdením skontroluj počty. Import sa pokúsi stiahnuť zálohu pôvodného stavu. Zálohy sú súkromné, nedávaj ich do repozitára.

Existujúce ID, váženia a kalórie majú prednosť. Import pridáva nové udalosti a chýbajúce váženia, nespája neskoršie úpravy ani vymazania. Na karte Dnes vyber Dni so záznamami. Textové záznamy sa nezapočítajú do kcal. Denné príznaky a udalosti sú samostatné. Zmazanie denného súhrnu nevymaže udalosti. Úplná záloha vrátane časovej osi je v JSON. Pri prenose do HA vidia údaje správcovia. Ak sa blíži limit 2 MB, import sa zastaví. Pôvodný denník aj jeho lokálne úložisko ostávajú nezmenené.
