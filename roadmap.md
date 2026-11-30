# Roadmap – Snabbspel online

## Väntrummet: någon väntar – 30 november
- [x] Antalsmärket ersatt med grön prick och ”Någon väntar” under Spelväntrum på alla 40 språk. Egen väntplats visas som tidigare när ingen annan väntar. Sju tester godkända; telefon och dator kontrollerade utan sidfel, bygge OK.

## Väntrummet: förklaring och översättningar – 30 november
- [x] Förklaringen visas i båda rutorna; alla 40 språkrader granskade och stav-/formuleringsfel rättade. Knappfunktionerna oförändrade. 11 riktade tester godkända och båda rutorna kontrollerade i telefonvyn; inga sidfel, bygge OK.

## Väntrummet: en fråga och röd lämna-knapp – 30 november
- [x] Bakåt-pilen uppe till vänster och "Lämna väntrummet" använder nu exakt samma fråga: "Vill du sitta kvar eller lämna väntrummet?" med knapparna "Sitta kvar" och "Lämna väntrummet". Den gamla separata frågan är borttagen.
- [x] "Lämna väntrummet" är nu en röd knapp i samma storlek som "Jag är redo" (260 × 56 px, samma hörnradie) och ligger direkt under den; notistexten med klockan är flyttad under lämna-knappen.
- [x] 29 väntrumstester godkända (nytt test för delad fråga och att "Sitta kvar" behåller platsen); telefonprov visar båda vägarna, bygge och typkontroll OK. Fysisk telefon kräver nästa appversion.
- [x] "Sitta kvar" heter nu "Behåll min plats", och från bakåt-pilen står det under knappen: "Du går till startsidan men kommer tillbaka hit när någon ansluter." Förklaringen visas nu från både bakåt-pilen och den röda knappen. Texten finns på alla 40 språk.

## Knappnamn i Snabbspel – 30 november
- [x] Online-knappen heter nu Dator/Online (sv), med motsvarande form på alla 40 språk; Dator-knappen, spelarvalet 2–4 och startknappens text oförändrade.
- [x] 8 Snabbspel-tester godkända; telefonproven visar båda knapparna på en rad utan klipning och utan sidfel; bygge OK. Fysisk telefon kräver nästa appversion.

## Bubblor i matchen – 30 november
- [x] Ta bort bubblorna med kombinationsnamn ("kåk", "fyrtal", "tretal", "liten/stor stege") som dök upp i mitten av spelvyn, både mot datorn och online. Poängkortets radnamn, siffror, spelregler och övriga effekter lämnas orörda; Yatzy-firandet (konfetti + ljud) är det enda som återstår i mitten.
- [x] 21 riktade tester godkända (5 nya bubblotester samt 16 poängkortstester); verklig datormatch spelad på telefonproportion utan att någon bubbla dök upp och utan sidfel. Full testsvit 1 213 godkända, 7 fallande (adminprestanda tog 60 s tidsgräns, påminnelsernas notistabell nejas i testmiljön) – båda miljöhopp som inte rör spelvyn; bygge OK. Fysisk telefon kräver nästa appversion.

## Knappnamn i Snabbspel – 29 november
- [x] Dator / Online i stället för Mot datorn / Online, kortast och lika långa med ikonerna kvar; samma korta form i alla 40 språk, startknappens text oförändrad.

## Online-knappen – 29 november
- [x] Användaren valde "Låt det vara": online-knappen i Snabbspel behålls oförändrad; varken levande antal, synlig nedräkning eller mindre online-knapp byggs utan ny begäran. Underlag: 1 451 Snabbspel-starts senaste 30 dagarna, 30 riktiga onlinematcher.

## Startsidan – 29 november
- [x] Håll överdelen stilla även när Dina siffror öppnas och stängs; tidigare 81 px hopp ersatt av högst 0,5 px avrundning i telefon/iPad-proven.
- [x] Förbered exakt samma optimala tabell i en separat worker med överförd buffer; reservvägen delar upp avkodningen i korta pass när worker inte går att använda.
- [x] Inaktiva Snabbspelsval får inte guldfärg av hover, så kvarhängande telefonhover inte ser ut som ett valt läge. Valda lägen/antal och tangentbordsfokus bevarade; avbrutet tryck återställer tryckanimationen.
- [x] 66 riktade tester godkända, alla 2 097 152 tabellvärden identiska och app-/serverval lika. Telefon/iPad stående/liggande, avslutad worker, upprepade/avbrutna tryck samt direkt fyrspelardatormatch och eget kast verifierade utan sidfel. Inga andra app-/serverändringar; fysisk telefon kräver nästa appversion. Root AGENTS.md saknar plats; motorregeln uppdaterad i lib/AGENTS.md.

## Val i Snabbspel – 28 november
- [x] Online och Mot datorn över gemensamt val av 2–4 spelare; vanlig onlinesökning bevarad, datormatch startar direkt. Samma gräns för pågående lokala matcher och översättningar för alla 40 språk.
- [x] 23 riktade tester godkända; direktstart med tre datorer och första kastet verifierade på telefon/iPad stående/liggande, inga sidfel. Avskild onlinesökning skickar tre platser och Avbryt återgår hem; inga riktiga onlinematcher skapade. Bygge OK; fysisk telefon och verklig onlinemotståndare inte verifierade, ändringen kommer i nästa appversion.

## Oanvändbara tärningar – 28 november
- [x] Återskapat sparade tvåor utan giltig ruta. Samma skydd i lokala och serverns datorval, inklusive beräkning av nästa kast; giltiga kombinationer och historiska resultat lämnas orörda.
- [x] 102 tester godkända inklusive båda datorerna, 3 720 prov med flera kvarvarande sifferrutor, alla slutrutans tärningskombinationer och 50 kompletta datormatcher. Avskild verklig spelvy: Emma sparar ettan men inte tvåan, avslutar turen med 6 på treor; tvåor oförändrade, inga sidfel. Bygge OK; onlinefunktionen driftsatt. Fysisk telefon och verklig onlinetur ej spelade i detta prov; lokala ändringen kräver nästa appversion.
- [x] Kodlästa regelvägar: GamePage synlig datortur, useYatzyGame bakgrund/återöppning och dev-bot-turn använder rättad lokal AI; quick-match-bot datorplatser/inaktiva spelare/jobbet använder rättad server-AI. Båda AI-kopiornas kandidater och simulerade omkast skyddade. Databasens aktuella perform_toggle_lock och båda perform_roll_dice-varianter utför givna lås, väljer inte strategi och lämnas oförändrade; inga avslutade resultat ändrade.

## Snabbare adminöppning – 24 november
- [x] Separat servervalidering utan databasarbete visar admin innan siffrorna; samma nyckel/hub-token verifieras på varje statistikbegäran. Utloggning fungerar även under laddning och gamla svar ignoreras.
- [x] 84 tester godkända. Samma läsögonblick: alla 24 dagars värden identiska före/efter och efter upprepad migration; beräkning 15,4 → 6,2 s i regressionstest. Verklig vanlig inloggning visar admin efter 0,26 s och siffror efter 6,73 s. Uppdatering/utloggning och hubramens statistik/diagram verifierade utan sparad inloggning eller kakor, inga sidfel; bygge OK. Totalt spärrad Storage verifierad i komponenttest, inte hela appens webbläsarprov (annan appstartkod avbryts vid sådan spärr). Serverförbättring driftsatt; nya adminvyn behöver publiceras. Root AGENTS.md fullt, ingen ny regel sparad där.

## MrB. Admin-hubbinloggning – 24 november
- [x] Begär HUB_SHARED_SECRET via säkert formulär; lägg till separat minnesbaserad hub-token och serververifiering utan ändrade adminfrågor eller vanlig inloggning.
- [x] 48 tester godkända; driftsatt server godtar giltig token och avvisar fel signatur/utgången token. Hub/vanlig inloggning ger identiskt fullständigt statistiksvar. Separata webbursprung: tabell, uppdatering, diagnostik, diagram och utloggning verifierade utan kakor eller beständig lagring; inga sidfel. Publicerad /admin saknar blockerande X-Frame-Options/CSP; bygge OK. Publicering av nya sidan och slutprov från den verkliga MrB. Admin-hubben återstår inför användning.

## Android Java-kompilering – 24 november
- [x] Diagnostikanropet infogas endast i onAdFailedToLoad efter befintligt skydd för gammal banner; tidigare felpatchad removeBanner repareras även med befintlig markör. Diagnostik, annonslogik och iOS bevarade.
- [x] Exakt rad-356-fel återskapat med Gradle release-Java-kompilering; reparerad installation, ren låst AdMob 8.2.1-installation och upprepad hel patchkedja kompilerar. 19 tester godkända inklusive verklig javac-regression mot release-beroenden. iOS byte-identiskt; full signerad app/AAB ej byggd. Reproduktionsunderlag i .lovable/reviews/android-load-diagnostics-java.md.

## Blinkning vid poängplacering – 23 november
- [x] Dölj övriga poängförslag under placering och bekräftelse, även tills nästa tur lästs; gemensam spelbricka behåller vald ruta och återställer val före nästa bild vid återställning. Bara presentation; poängberäkning/server/avslutade resultat oförändrade.
- [x] Glappet återskapat före rättningen; 54 riktade tester godkända. Avskilt klickprov: 30 i Chans, bara vald markering, inga övriga förslagsglödningar under 73 bildrutor genom sparning/bekräftelse/fördröjt turbyte; inga sidfel eller produktionsskrivningar. Samma bricka används av dator-, vän-, väntrums- och snabbmatcher; bygge OK. Fysisk telefon och verkligt onlineförlopp kräver nästa appversion.
- [x] Följdkontroll: alla markeringar/återkomstvägar samt serverpoäng/bakgrundsdator kodlästa; ytterligare glapp vid rotation efter bekräftelsen återskapat och rättat med sidägd presentationsmarkering. 62 riktade tester godkända; samma rotationsprov visar bara vald poäng genom 74 bildrutor, lokalt poängval/återöppning bevarar datorns markering. Inga sidfel/live-skrivningar, bygge OK. Fysisk telefon och verkligt onlineförlopp återstår i nästa appversion; förteckning i .lovable/reviews/score-placement-flow-sweep.md.

## Matchkort efter datorns tur – 23 november
- [x] Läs kortets tur från den sparade matchen; slutför datorturen även vid Hem och uppdatera kortet vid lokala sparningar, utan ändrad matchutgångstid eller statistik.
- [x] 69 tester godkända inklusive 50 kompletta datormatcher; Hem mitt i datortur ger grönt kort med Din tur, omladdning bevarar kortet och återöppning visar samma datorpoäng/markering. Inga live-skrivningar eller sidfel; bygge OK. Fysisk telefonverifiering kräver nästa appversion.
- [x] Följdkontroll: samtliga kort-/återkomstvägar, onlinekällor och serverjobb kodlästa; 37 riktade tester godkända inklusive tre datorer, annan matchplats, avhopp och redan färdiga resultat. Inget ytterligare bekräftat fel; inga fler beteendeändringar. Native/push/verkligt nät inte nytestade; telefonprov kräver nästa appversion. Förteckning i .lovable/reviews/local-card-flow-sweep.md.

## Poängförslag väntar på verklig landning – 23 november
- [x] Gemensam spelbricka döljer förslag och spärrar poängval medan någon tärning rör sig; gäller datorspel, vänmatcher, väntrum och snabbspel. Normala kastflaggor bevarade; sparade poäng och serverhandlingar oförändrade.
- [x] Lästa spelvyer, start-/återspelsvägar, lokal återkomst och onlinekö; två regressioner återskapade före det gemensamma skyddet. 67 riktade tester godkända. Avskilt skärmprov med verklig 3D-rörelse blockerar val efter spelklockans slut och sparar sedan 21 i Chans utan sidfel eller live-skrivningar. Bygge OK.
- [ ] Bekräfta på fysisk telefon i nästa signerade appversion; verkligt nät och telefonens bildflyt kan inte verifieras i det avskilda skärmprovet.

## Kryss endast efter sista kastet – 22 november
- [x] Ta bort röda nollpoängsramen och strecket; minska krysset från 22 till 20 px. Visa förslagskryss endast med noll kast kvar i gemensam spelbricka, utan ändrade sparade poäng eller valmöjligheter.
- [x] 20 riktade tester godkända; avskilt telefonprov: inga kryss efter kast 1/2, nio mindre kryss utan ram efter kast 3, valt nollpoängsresultat visas som sparat 0. Inga sidfel eller produktionsskrivningar; bygge OK. Gemensam spelbricka gäller lokalt och online; fysisk telefon/onlinehelmatch ej separat verifierad.

## Väntrum – bara frånvarande tas bort efter två minuter
- [x] Driftsatt: endast frånvarande tas bort efter 120 sekunder; närvarande utan Redo behåller platsen, återkomst avbryter fristen och matchstart kräver fortfarande minst två närvarande/redo.
- [x] Privat beständigt återkomstbesked med missade spelares namn, mitt på skärmen; exakt kvittering, skydd mot sena svar, ägarradering och 30 dagars rensning. Välkomst-/frist-/beskedstexter för alla 40 språk.
- [x] Sex felprov återskapades före rättningen; 77 väntrumsprov godkända efteråt inklusive serverstart, identitet, kvitteringsfel och bakgrund. Ett samtidighetsprov kräver uttryckligen separat databas och hoppades över. Telefon-/surfplattevy visar centrerat namnbesked som försvinner efter OK och omladdning, inga runtimefel eller verkliga spelmuteringar. Bygge OK; root AGENTS.md fullt, regel i lib/AGENTS.md.
- [ ] Verifiera på fysisk telefon med nästa signerade appversion; serverregeln gäller redan, nya appbeskedet kräver nytt bygge.

## Grundorsak till serverväntan – 21 november
- [x] Skrivskyddad kontroll: 141 driftsatta kvitton med nya SQL-fält, SQL p50 1,692 ms/p95 7,831 ms/max 12,405 ms; nattens tre 12,6 s-försök korrelerade men har endast äldre mätning. Aktuella gatewaytider och två hälsoprover visar ingen verifierad belastningsbrist. 39 befintliga prov godkända; lokal separat PostgreSQL-instans återskapade poolkö, radlås och väntan efter SQL utan riktiga spelåtgärder. Rapport sparad i Files; ingen app-/serverändring eller publicering.
- [ ] Verifiera grundorsaken och välj latensåtgärd: kräver ett verkligt långsamt försök med nya SQL-/klientgränser och korrelerad gateway-/pool-/commitspårning. Före/efter-p50/p95 för hela klientkedjan kräver representativ mätserie på fysisk telefon; nuvarande snabba klientanrop är inte samtliga loggade.

## Sena poäng- och låskvitton – 21 november
- [x] Gemensam engångsbekräftelse för sena originalkvitton och reservläsningar; tidsgräns behåller spelvy och handlingsägare. Matchlivstid/spelare/tur/kast/handling skyddas; skickad låskö väntar på verkligt anrop även efter reservbekräftelse. Gamla optimistiska lås rensas vid nytt serverkast; terminal nätfelshantering bevarad utan omsändning.
- [x] 22 nya regressioner, varav 10 fallerade mot tidigare kod; hela relevanta gruppen 172 godkända inklusive 50 simulerade helmatcher. Avskilt browserprov: exakt ett låsanrop och ett poänganrop med 12,6 s injicerad svarstid; lås synligt, 30 poäng sparat i provsvaret, motståndarens tur visas utan runtimefel. Bygge OK; inga produktionsdata eller publicering. Arkitektur i hooks/AGENTS.md, root saknar utrymme.
- [ ] Fysisk telefon/OS-suspension och verkligt nät återstår; kräver nästa signerade appversion och telefoner. Helt uteblivet kvitto och okänd reservläsning behåller spärren till bekräftelse/återanslutning; ursprunglig 12–16 s transportorsak inte rättad av denna kvittensändring.

## Hundra hela provmatcher – 21 november
- [x] 50 kompletta datormatcher (verklig AI, 2–4 platser) och 50 kompletta onlinematcher med simulerad server/kommunikation godkända. 3 225 spelarturer, 9 210 observerade kast och 11 183 låskontroller; 17 lokala återöppningar, 10 onlineåterkomster, 1 500 äldre meddelanden. Alla poäng kontrollerade mot oberoende beräkning och resultat räknades endast en gång; inga live-skrivningar eller nya bekräftade spelfel.
- [x] 100 matchprov samt 125 riktade regressionstester godkända. Extra helmatch genom förhandsvisningens knappar: 15 rundor, 45 egna kast, alla slutpoäng och en statistikregistrering, inga runtimefel; 55 externa skrivningar blockerade. En extra accelererad omkörning missade ett knapptryck; inte återskapat med normal animationstid och därför inte klassat som appfel. Ingen ändrad appfunktion; endast provfiler.
- [x] Begränsningar redovisade: onlineproven kör appens hook men simulerar server, transport och andra spelaren; verkligt nät/produktionsserver, annonser och tärningsflyt på fysisk telefon är inte verifierade av dessa hundra matcher. Root AGENTS.md vid storleksgräns, ingen ny arkitekturregel införd.

## Hela anropets väntetid – 21 november
- [x] Befintliga privata kast-, lås- och poängkvitton mäter SQL-start, väntan före handlingen och hela handlingen inklusive lås. Telefonen jämför samma försök med mottagna svarshuvuden/avkodning; ingen omsändning eller ändrad adminfiltrering. Tid före SQL-start är fortfarande oklassificerad, inte bevisad nätfördröjning.
- [x] 59 tester godkända inklusive tre serverhandlingar i temporära tabeller, gammalt kast utan ny mutation, nekad kvittoskrivning från fel enhet, raderingskedja och live-adminfilter. Privata åtkomster verifierade, bygge OK. Root AGENTS.md vid storleksgränsen, därför ingen ny arkitekturregel där.
- [ ] Fastställ den verkliga fördröjningsorsaken från samma anrops server-/telefonmätningar; kräver nästa appversion och nya matcher på fysisk telefon. Servermätningen är införd nu.

## Datorns tur vid stängd app – 20 november
- [x] Pågående datortur slutförs vid bakgrund eller återöppning med befintliga kast och EV-beslut; vald ruta sparas och markeras tills människan kastar. Sen datortimer verifierar aktuell tur synkront; inga ändringar online.
- [x] 49 riktade tester godkända; riktigt lokalt kast/poängval → bakgrund → färdig datortur → nio sekunders väntan → omstart med synlig markering → eget kast rensar markering, utan live-skrivningar eller runtimefel. Bygge OK; fysisk stängning/återkomst kräver nästa appversion och telefon. Arkitekturregel i hooks/AGENTS.md; root vid skyddad storleksgräns.

## Appkontroll – 20 november kväll
- [x] 788 tester godkända med begränsad parallell belastning; 140 databasprov överhoppade för att undvika live-skrivningar. Två annonsprov föll först under belastning, samtliga 80 gick igenom separat och hela omkörningen gick igenom.
- [x] Startsida, statistik med verkliga läsningar och avskild datormatch kontrollerade; eget första kast, låsning, omkast och 12 poängval fungerade utan live-skrivningar. Helmatchens avslut inte verifierat: browserprovet nådde väntetimeout inför nästa tur. Inga appändringar eller bekräftade nya spelfel; fysisk annonsering/telefonflyt och nätfördröjning kvarstår att verifiera.

## Riktad kastdiagnostik – 20 november
- [x] Mät eget onlineresultat till landningssignal, direkt svar/reservhämtning och bakgrunds-/anslutningssignaler; snabba normala svar är tysta, högst åtta extra diagnoser per match, ingen ändrad adminräkning eller kastlogik.
- [x] 62 riktade tester godkända inklusive live-adminräkning via läsande jämförelse, sena svar, reservhämtning, matchbyte och integritet; bygge OK. Mätningen gäller appens landningssignal, inte fysisk GPU-landning; fysisk telefon kräver nästa appversion.

## Större onlinetärningar på A55, Pixel 8 och SE 3 – 20 november
- [x] Förstora endast onlinetärningar i de tre telefonmåtten; behåll Kasta-knappens storlek och lokalt annonsutrymme.
- [x] Alla åtta telefonmått i båda lägena kontrollerade; större tärningar och fria namn/chatt/knappar i tre färska onlinebilder. Sex layouttester godkända, bygge OK. Simulerade skärmar; fysisk telefon kräver nästa appversion.

## Sent eget kastsvar – 20 november
- [x] Behåll det verkliga kastsvar som kommer efter åttasekundersgränsen; samma engångsavgörande mot reservläsningen och samma match-/animationsskydd.
- [x] 79 riktade tester godkända: 10,6-sekunderssvaret avslutar väntan direkt, reservläsning/nyare kast och matchbyte skyddas, uteblivet svar når fortfarande slutgränsen. Bygge OK. Verklig anslutningsfördröjning och fysisk telefon är inte verifierade; rättningen kräver nästa appversion.

## Kontroll efter skärmjusteringar och Androidannonser – 20 november
- [x] Åtta telefonmått kontrollerade i lokalt och online fyrspelarläge; fast lokal spelplan, 13–21 px marginal till bannerplats, online utan banner. 214 annons-/layoutprov och Androidpatchkontroll godkända.
- [x] Läs Androids verkliga annonsloggar; senaste startförsöket hoppades över före första färdiga matchen, riktiga banners fick visningskvitton idag. Ingen generell Androidblockering bevisad; installerat paket och kompisens specifika telefon ej verifierade.
- [x] Behåll nuvarande startannonsförsök enligt användarens val; annonsbeteendet oförändrat.
- [ ] Identifiera kompisens startannonsförsök; väntar på spelarens namn.

## Tipsbubbla och tre Androidskärmar – 20 november
- [x] Ta bort ”Välj tärningar att behålla” i lokalt spel och online.
- [x] Större tärningar på Galaxy S24, Galaxy A55 och Pixel 8 genom tätare mellanrum; namn och knappar fria, lokal bannerplats minst 13 px under spelplan/knappar.
- [x] Sex fyrspelarbilder visuellt granskade i 1080×2340/1080×2400; lokalt kast och onlinevy med avskilda svar kontrollerade, 86 tester godkända. Simulerade modellmått/systemmarginaler; verklig telefon och native-annons kräver nästa appversion. Root AGENTS.md vid skyddad storleksgräns.

## Centrering av lokala tärningar
- [x] Centrerade lokala tärningar mellan sista spelarnamnet och Kasta på telefoner; knappen och bannerplatsen kvar.
- [x] Mittpunkt uppmätt inom 1 px på fyra telefonmått efter kast; 86 tester godkända, S24 Ultra-bild v5 granskad och sparad. Fysiska telefoner kräver nästa appversion.

## S24 Ultra – större tärningar
- [x] Förstorade tärningar på breda, höga telefoner med bibehållen gap-skala; fast spelplan och bannerplats kontrollerade efter kast.
- [x] Fyra simulerade telefonmått kontrollerade, 80 annonstester godkända; S24 Ultra-bild v4 granskad och sparad i 1440 × 3120. Kräver nästa appversion för fysisk telefonkontroll.

## Androidbilder och mindre tomrum – 20 november
- [x] Lokal telefonspelplan använder tillgänglig höjd ovanför bannerplatsen; online och surfplattor oförändrade. 91 tester godkända.
- [x] Fast placering efter kast verifierad på fyra Androidmått; fyra granskade modellbilder sparade som v3. Simulerade systemmarginaler, fysisk telefon kräver nästa appversion. Root AGENTS.md saknar utrymme för ny regel.

## Nya appskärmar för Android – 18 november
- [x] Ersätt de retuscherade bilderna med fyra nyfotade appvyer på vart och ett av de 26 språken; behåll rubriker, landsmappar och ZIP-struktur.
- [x] Kontrollera de riktiga appskärmarna på Androidmått, granska text och layout samt spara en ny ZIP utan att ändra appens kod eller livedata. Samtliga 104 bilder visuellt granskade och verifierade i 1080 × 1920; ZIP med 26 landsmappar och 104 intakta PNG-poster sparad i Files.

## Lokalisering av fyra Android-bilder – 18 november
- [x] Översatt rubriker och all synlig gränssnittstext i de fyra utvalda Android-bilderna till 26 angivna språk, utan att ändra motiv, layout eller övrig design.
- [x] Textpassform och bildkvalitet kontrollerad för samtliga språk; 104 PNG-bilder i 1080 × 1920, en mapp per land med fullständigt svenskt landsnamn, ZIP med 26 mappar och 104 intakta poster sparad i Files.

## Godkänt betygsutskick – 16 november
- [x] Godkänd svensk betygstext skickad 21:13 svensk tid till samtliga 176 nåbara iOS-/Androidenheter med allmänna påminnelser påslagna; 176 accepterade, 0 fel, verifierat i leveransloggen. Sju urvals-/tidsgränsprov godkända. Faktisk telefonvisning kan inte bekräftas. Engångsskydd och stängd kampanj efter kvällen; root AGENTS.md saknar utrymme för ny regel.

## Topplista och mjuk statistik – 16 november
- [x] Markera endast den egna spelarens namn med guldfärgat (Du); befintliga översättningar på alla 40 språk återanvänds.
- [x] Senaste statistik visas direkt vid återbesök samma Stockholmsdag/session; siffrorna tonas försiktigt till nytt värde, hela sidans inhoppsrörelse borttagen, veckolistor/24h visas tillsammans. Första besöket visar reserverade rader tills siffrorna hämtats.
- [x] 13 prov godkända; avskilt telefon-/datorprov visar endast egen markering i båda listor, direkt +2 vid återbesök och därefter +3, inga runtimefel; bygge OK. Inga livedata ändrade; appen behöver nästa version.

## Fast bannerplats i datormatch – 16 november
- [x] Lokal spelplan använder alltid bannerutrymmet även innan laddning och utan annons; sena annonsanrop ändrar inte protokoll/tärningsstorlek.
- [x] 85 annons-/layoutprov godkända; identiska spelplansmått när bannerklassen slås av/på på sex skärmstorlekar, utan sidfel. Native-annons på fysisk telefon kräver nästa appversion. Root AGENTS.md vid skyddad storleksgräns.

## Fyra kvarvarande kastfel – 15 november 21:28 UTC
- [x] Bevara mottagna köade kast vid återanslutning till samma match.
- [x] Stoppa äldre läsningar efter timeout från att återställa kastnummer/lås; serveråterhämtning efter misslyckat eget kast bevarad.
- [x] Kontrollera matchgeneration efter väntad felåterhämtning i båda felvägarna och efter full matchläsning.
- [x] Landa mjukt när ett kast avbryts samtidigt som värdet ändras; landningssignalen kvar tills tärningen är stilla.
- [x] Fem nya felprov misslyckades före rättningen och går igenom efter. 71 befintliga/nya prov godkända. Två lokala kast på 393×706 med synliga tärningar, inga runtimefel; bygge OK. Onlinesekvenser verifierade isolerat utan riktiga matchdata.
- [ ] Verifiera verkligt flyt och onlinesekvenser på två telefoner; kräver nästa signerade appversion och fysiska telefoner.

## Rättningar efter djupdykning – 15 november 21:12 UTC
- [x] Sena värdekorrigeringar landar på plats; köade kast får en separat bekräftad animationskant.
- [x] Köade resultat bevaras vid sena startmeddelanden; sparade rader/full läsning använder gemensam resultatordning och gamla timeoutbuffertar avvisas.
- [x] Matchgeneration isolerar timers, egna kastsvar och felvägar vid matchbyte. Sex nya regressionstester; 77 riktade prov godkända. Ursprungliga isolerade felprov bekräftar rättningarna och tre kast i förhandsvisningen gav inga runtimefel; bygge OK. Grafikbelastning och låg bildfrekvens är inte telefonverifierade och ingen grafikförenkling har införts.
- [ ] Verifiera verkligt flyt på två fysiska telefoner; kräver signerad appversion och telefoner.

## Sista tärningskontroll – 15 november 20:51 UTC
- [x] Rättat återskapat tappat nästa motståndarkast när startmeddelandet saknas under föregående landning. Nytt regressionstest misslyckades före rättningen, godkänt efter; 121 riktade prov i 15 filer godkända, bygge OK. Inget ytterligare bekräftat synkfel hittat.
- [x] Tre kast med låsning och hela spelplanen kontrollerade på 393×706, 768×1024 och 1024×768 utan live-testdata eller runtimefel. Bildpauser cirka 67–83 ms i SwiftShader (simulerad GPU); detta bevisar inte telefonens prestanda. Kaströrelse, grafikdetalj och upplösning oförändrade för att undvika en omätt telefonregression.
- [ ] Verifiera flyt och verklig onlinesynkning på fysiska telefoner; kräver signerad appversion och två telefoner.

## Ytterligare tärningskontroll – 15 november 19:09
- [x] Rättat gamla kastsvar inom turen och landning efter full återhämtningsläsning; två nya regressionstester. 72 riktade och 831 tester i 134 filer godkända. Körande avskilt prov visar bevarat lås/kast vid gammalt svar och korrekt landning efter läsning, utan sidfel; bygge OK.
- [x] Återstående lucka återskapad i separat prov: samma spelare/kastnummer från en tidigare runda accepteras under ny runda eftersom broadcast saknar kontrollerad rundidentitet. Rapporteras för separat rättning; inte bevisad orsak i Alicia-matchen. Sena egna kastsvar och läsningar saknar även genomgående matchlivstidsägare (kodrisk, ej återskapad här).
- [x] Smooth-förslag: mät bildtider på telefon, prova färre separata prick-/AO-meshar och något lägre upplösning om grafik är flaskhalsen; därefter jämför färre varv/kortare inflygning i testversion. Ingen grafik/kaströrelse ändrad. Root AGENTS.md saknar utrymme för ny regel.
- [ ] 16 väntrumsserverprov spärras av skyddet när riktiga spelare väntar; skyddet får inte kringgås. Fysisk grafik-/tvåtelefonverifiering kräver signerad version och telefoner.

## Fördjupad tärningskontroll – 15 november
- [x] Granskat ändringarna 13–15 november: rättat tre återskapade fel. Dubbelt försenat roll_started startar inte om kast; serverrad med lika rolls_left levererar resultat efter låshint när roll_result saknas; avslutad motståndartur stänger diceAwait.
- [x] 79 riktade tester och hela sviten: 845 godkända/1 överhoppat. Tre felvägar samt turbytesvakterna verifierade i avskild körande app utan riktiga matchdata; bygge OK. Root AGENTS.md vid storleksgränsen; kaströrelse, tider och serverregler oförändrade.
- [ ] Full telefonverifiering och väntans grundorsak kräver signerad version och fysiska telefoner.

## Skydd för turbyten – 15 november
- [x] Stoppar äldre spelmeddelanden före animation/turbyte; behåller egen tur och låsta tärningar tills poäng bekräftats. Full avläsning får återhämta en missad poäng endast med sparad kategoripoäng; terminala avhopp och datorövertagande bevaras.
- [x] Stoppade turbyten registreras via mp_issue utan namn/tärningsvärden. 53 tester godkända; avskilt körande prov visar egen tur/lås kvar efter gamla och obekräftade meddelanden, bekräftad poäng medger turbyte. Bygge OK; ingen riktig match skapad eller ändrad. Root AGENTS.md saknar utrymme för ny arkitekturregel.
- [ ] Tvåtelefonprov kräver nästa signerade appversion och fysiska telefoner.

## Granskningsfynd 17:05 – rättningar
- [x] Nya reservskrivningar baseras på aktuellt externt värde, inte en ogiltig gammal reserv. Tidigare skydd mot återställning av gamla värden bevarat.
- [x] Lokal radering fortsätter efter nekad markörskrivning; markerar i minne och båda lagren när möjligt, återförsöker utan ny serverradering och blockerar återställning tills rensning klar.
- [x] Tidig landning köas endast för exakt samma spelarplats/runda/kast/tärningar; visas efter logiskt kastslut. Gamla medaljer och återspelsdedupe rensas vid nytt kast.
- [x] Livstidsägare stoppar sena resultatsidbyten efter Hem eller matchbyte; inbjudningssvar/push/acceptanser kontrollerar livstid efter väntan. Native-lyssnare städas även vid sen registrering; knappar återställs efter kastat fel och dubbeltryck spärras.
- [x] Skickade inbjudningar rensas lokalt vid deadline även vid hängande/felande nätanrop; själva öppna lobbyn bevaras.
- [x] 70 riktade tester godkända; full seriell körning 835 godkända/1 överhoppat i 134 filer. Första parallella körningen drabbades av databasanslutningstimeouter, ingen app- eller schemaändring för dessa. Bygge OK. Avskilda tidigare reproduktioner verifierade: ny reserv D läses/sparas, radering med blockerad markör rensar data, medalj visas vid minskad/vanlig rörelse, skickat kort försvinner offline, Hem står kvar efter sent matchresultat. Bilder granskade, inga runtimefel eller livedataändringar. Root AGENTS.md vid skyddad storleksgräns; fysiska annonsprov återstår enligt releasepunkterna.

## Kvarvarande fyra fynd – 15 november
- [x] Förfallna inbjudningar rensas vid lokal deadline även med hängande nätanrop; giltiga inbjudningar bevaras vid nätfel.
- [x] Startsidan återförsöker spelstatus seriellt efter nätfel; sena svar efter avmontering ignoreras.
- [x] Lokalt avhopp skickar spelarplats; online skickar plats från serverns sessionidentitet. Äldre unika namn stöds, dubbla namn gissas aldrig. Systemmarkörer gäller endast utan spelaridentitet.
- [x] Kombinationsmedalj rensas när nästa kast/ny tur börjar; landningssignal under kast ignoreras.
- [x] 826 tester godkända i 134 filer, 1 överhoppat; bygge OK. SQL-testernas återanvända anslutningar orsakade parameternamnskrockar i stubbar, nu unika namn. Inga migrations- eller livedataändringar. Avskilt körande prov på 393×706: förfallen inbjudan försvinner offline, spelstatus återhämtar utan fokus/omladdning, medalj försvinner under nästa kast, två Anna ger exakt en avhoppsmarkering och vinnare; inga runtimefel. Root AGENTS.md vid skyddad storleksgräns.
- [ ] Annonsprov på fysiska telefoner väntar på signerad appversion och tillgång till telefoner.

## Inbjudningar och sparfel – ny granskning 15 november
- [x] Behåll inkommande inbjudningar vid misslyckade hämtningar och återhämta vid nästa lyckade svar.
- [x] Matchsparning, aktiva spel och matchidentitet använder reservsparning/återförsök. Slutresultat bär sin egen matchidentitet så avbrutet omspel inte dubbelräknar. Gamla tabbreserver skriver aldrig över senare sparningar; borttagningar återförsöks utan att återställa borttaget spel.
- [x] SDK-bekräftade XP-kvitton hålls för leverans med samma identitet även när båda lagren nekar skrivning; bekräftad betalning rensar kön utan dubbelutdelning. Radering stoppar reservåterställning före nästa möjliga felsteg. Helt blockerad lagring plus processdöd kan inte garanteras beständig.
- [x] 30 riktade tester och 782 tester i bredare körning godkända, 1 överhoppat; hela sviten varierar med parameternamnskrockar i tillfälliga SQL-funktioner (senaste helkörning 810 godkända/5 fel). Inga migrations- eller livedataändringar. Storleksbevakning tillagd i testmiljön; bygge OK.
- [x] Körande avskilt telefonprov: Anna kvar efter nätfel, bekräftat tomt svar stänger; skrivfel → 30 poäng → omladdning/exakt en match; blockerade kvittoskrivningar → exakt 1 XP och tom kö. Bilder granskade, inga sidfel. Arkitekturregel kunde inte sparas i root AGENTS.md på grund av skyddad storleksgräns.
- [x] Ny skrivskyddad granskning: förfallna inbjudningar kan ligga kvar; Home-status saknar automatiskt återförsök efter läsfel; namnlikhet ger fel avhoppsmarkering på resultat; gammal medalj kan ligga kvar efter nytt kast. Starkare kombinations undertryckning av svagare kan vara avsiktlig och är inte bekräftad regelbugg. Native sen belöning och oberoende annonsbevis kvar som tidigare kontroll/säkerhetsbegränsning.
- [ ] Verklig annons- och lagringsverifiering på iPhone/Android kräver nästa signerade appversion och fysiska telefoner.

## Två bekräftade fel – 15 november
- [x] Annonsspärren behålls vid misslyckad cacherensning före/efter annonsval, även om UMP tillåter annonser. Formulärfel rensar även efteråt och använder aktuellt UMP-besked först efter båda lyckade cachegränser; nästa lyckade ändringsförsök återhämtar.
- [x] Pågående spel och tidigare status behålls vid misslyckad spel-/spelarhämtning via en gemensam komplett läsögonblicksbild; bekräftat tomma svar får fortsatt städa. Arkitekturregel kunde inte läggas till i root AGENTS.md vid skyddad storleksgräns.
- [x] Sex annonsfel återskapade före rättning; 200 tester godkända i 10 filer, bygge OK. Avskilt körande telefonmått: nätfel → omladdning behåller Anna, återhämtning visar Din tur, fel i spelarhämtning behåller kortet, bekräftad radering tar bort det; bilder granskade, inga runtimefel eller livedata. Riktigt native-annonsprov kräver nästa signerade appversion och telefon.

## Medaljernas placering – 15 november
- [x] Kombinationsmedaljer förankrade vid verkliga mitten av Nedre sektionen med storleksbevakning i gemensamma ScoreBoard; tidigare 60 procent hamnade 67 px för långt ner. Spelregler, översättningar och Yatzy-firande oförändrade.
- [x] Alla fem medaljer mätta i avskilt körande lokalt spel över 375×667, 393×706, 430×932, 768×1024 och 1024×768: sidled 0 px, höjdavvikelse 0,5 px; bilder granskade. 17 tester godkända, bygge OK. Online återanvänder samma placering men dess fulla flöde inte separat provat; installerad app kräver nästa appversion. Root AGENTS.md vid skyddad storleksgräns.

## Bonusläge på spelbrickan
- [x] Varje spelares bonusruta visar + / − mot tre av varje sort i redan ifyllda övre rutor; tomma rutor räknas inte, strukna räknas. Faktisk bonus och totalpoäng oförändrade.
- [x] Åtta tester godkända och bygge OK; avskilt körande spel med Anna +3 och Erik −3 bildkontrollerat på telefon/dator utan livedata. Installerad app behöver nästa appversion.

## Ett startsideskort per skapat spel
- [x] Samlat väntande inbjudningar på spelets kort med mottagarnas namn; vanliga väninbjudningar behåller egna kort. Befintliga översättningar återanvänds.
- [x] Stäng drar tillbaka tillhörande inbjudningar med bekräftade svar innan befintlig serverstängning; fel behåller kontroller för återförsök. Dubbeltryck spärrade och cache uppdaterad.
- [x] 12 tester godkända; isolerat körande prov på 393×706 och 1280×1800 visar ett spelkort för Anna/Erik och separat Lisa-inbjudan, stängning i rätt ordning och bevarad Lisa efter omladdning, inga runtimefel. Bygge OK; inga livedata eller publicering. Root AGENTS.md vid skyddad storleksgräns.

## Databas och admin – uppföljning 15 november
- [x] Databasfelet kunde inte återskapas: 0007 och 0133 har identiska parameternamn; gammal → ny funktion verifieras nu uttryckligen i isolerade SQL-prov. Veckolandets tre tester godkända även före ändring. Tidigare uppgift om tabellordning/parameternamn var felaktig; inga schema- eller livedataändringar behövdes. Fullständig återuppbyggnad av hela databasen inte verifierad.
- [x] Adminprovet saknade den nya aktivitetshjälparen och jämförde mot föråldrade regler från 0114. Samma aktuella funktioner jämförs nu med/utan materialisering inom en gemensam läsögonblicksbild; alla synliga dagar matchar. Inga adminsiffror eller behörigheter ändrade.
- [x] 103 tester godkända i 18 filer, bygge OK. Före release återstår risk för sen kallstartsannons och fysiska iPhone-/Androidprov med signerade paket; dessa ingår inte i denna rättning. Onlineväntans grundorsak fortsatt obevisad.

## Releasegranskning – skadade sparningar och delad förstaplats
- [x] Avvisar ogiltiga index, tärningar, lås, kast/rundor, kategoripoäng och felaktigt färdigstatus kontrollerat; andra sparningar och historik bevarade.
- [x] Lokala och separata resultat visar Oavgjort och delade placeringar (1/1/3); oavgjort ger fortsatt ingen vinst. Befintlig översättning finns på alla 40 språk.
- [x] 12 fel återskapade före rättning; 31 tester godkända och bygge OK. Avskilt körande prov: 5–5 → oavgjort/rank 1/1 → omladdning/exakt en match och noll vinster → omspel; separat rank 1/1/3 och ogiltigt index → spelbar ny match, inga runtimefel. Fysiska telefonprov kvar enligt releasepunkten nedan; ingen publicering. Ny gemensam placeringshjälpare; root AGENTS.md vid skyddad storleksgräns.

## Releasegranskning – prioritet 1–4, 15 november
- [x] Färdiga lokala resultat sparas före visning och överlever misslyckad statistikskrivning/omstart; omspel spärras före sparad statistik, återställda resultat dubbelräknas inte.
- [x] Lokalt protokoll, tärningar och knappar verifierade på 375×667, 360×640, 393×852 samt iPad stående/liggande, även med simulerade säkerhetsmarginaler; ingen banner krävs.
- [x] Befintliga poäng vinner över ursprungliga startuppgifter; äldre sparningar migrerar till stabilt slot med namn, AI och sista kasttid bevarade.
- [x] Matchrapportering köas atomiskt med statistik; Yatzy-kön kräver ok:true och kapas inte. Migration 0133 driftsatt: privata enhetsbundna kvitton för veckorapporter och annons-XP, ägarradering kaskaderar; befintliga saldon/totalsiffror orörda.
- [x] 203 tester godkända, inklusive fyra isolerade SQL-prov; körande sista poängval → skrivfel → omladdning → 30 poäng/exakt en match → omspel → återöppning, samt sparat XP-kvitto → omladdning → saldo 8 verifierade med avskilda svar utan runtimefel. Bygge OK. Arkitektur i docs/release-persistence-fixes.md; root AGENTS.md vid skyddad storleksgräns.
- [ ] Fysisk native-verifiering kräver signerade iOS-/Androidpaket och telefoner; ingen butikspublicering utförd.

## Sena svar – sökningens livscykel
- [x] Återskapade och rättade sena matchöppningar efter Avbryt/bakåt/avmontering; kontroller efter väntade steg stoppar gamla callbacks utan omsändning eller historikändring. 68 tester godkända över sökning, lobby, övertagande, vänt rum, spel och mätningar; bygge OK. Ursprunglig latensorsak fortfarande obevisad. Arkitektur dokumenterad i docs/online-diagnostic-flow-sweep.md; root AGENTS.md saknar utrymme.

## Korrekt utskicksmätning – 14 november
- [x] Kast, markering och poäng skiljer nu enhetskontroll, klientförberedelser och fetch-start. Total väntan och sena svar bevaras; inga historik-, behörighets- eller serverinställningsändringar. 72 tester godkända; avskilt browserprov visar 3501 ms före fetch och 100 ms efter, exakt ett anrop, ingen produktionsmatch. Bygge OK. Fysisk telefonkontroll kräver nästa signerade appversion; ursprunglig fördröjningsorsak fortfarande okänd. Arkitektur dokumenterad i docs/online-diagnostic-flow-sweep.md; root AGENTS.md saknar utrymme.

## Sena svar – utökat flödessvep 14 november
- [x] Återskapade tre överlappningsfel: dubbel namnkontroll/create+join, parallella datorövertagandeläsningar och sent datoranrop efter lämnad match. Spärrar omfattar nu förberedande läsningar och avmontering; 67 tester godkända. Avskilt telefonprov: långsam namnkontroll → ett skapa-anrop → synligt svar; inga riktiga matcher skapade. Bygge OK. Grundorsaken till dagens nät-/svarsväntan är fortfarande okänd; fysisk telefonkontroll kräver nytt signerat bygge.

## Problemhändelser i admin – 14 november, räknarkontroll
- [x] Genomgång av onlinehändelser, beständig leverans/mottagning, tabell, summa, medel, rekord, diagram, serverräknare, rensning och enhetsradering. Händelser är inte antal misslyckade handlingar; 41 riktade tester godkända. Inget bevisat nytt räknarfel, ingen beteendeändring eller historikomskrivning. Se docs/admin-issue-count-audit.md.

## Säker problemrapportering – 14 november
- [x] Flödessvep: poängkvittons CHECK tillåter nu score (tidigare slukades kvittot av exception-skyddet); äldre servervägars timeout-omförsök borttagna, tappade poängsvar läses tillbaka och manuella avhoppsförsök överlappar inte levande anrop. Två funktioner driftsatta, 63 riktade tester godkända. Gamla resultat/kvitton oförändrade.
- [x] Även värdens Starta spel skyddas mot överlappande tryck; 64 tester godkända och bygge OK. Genomgång av skärmar, klientvägar, äldre funktioner, rapportmottagning, admin, städning och radering dokumenterad i docs/online-diagnostic-flow-sweep.md.
- [x] mp_issue sparas genom offline/omstart med samma event-ID; nya leveranser dedupliceras per enhet/händelse utan ändrad äldre historik. Driftsatt kolumn/index/funktion verifierade.
- [x] Verkligt låsanropsägarskap bevaras även efter 15 sekunder; poängens servermätning kopplas till samma försöks-ID och befintlig enhetskontroll.
- [x] 60 riktade tester godkända, inklusive fyra avskilda SQL-prov. Körande app: misslyckad leverans → omstart → samma rapport-ID → rensas först efter mottaget svar. Inga live-testdata; bygge OK. AGENTS.md-regel kunde inte sparas på grund av skyddad storleksgräns.
- [ ] Fysisk iPhone/Android-verifiering kräver signerat appbygge och telefon; transportens grundorsak är fortfarande inte bevisad.

## Spelpåminnelser och adminaktivitet – 13 november
- [x] Serverutsända spel-/tur-/matchpåminnelser och utskick räknas inte som appaktivitet eller appålder. Leveransloggar och utskick bevarade; spelandemått oförändrade. Driftsatt gemensamt SQL-filter, 35 tester godkända, bygge OK. Riktig admininloggning och bildgranskning: dagens Androidantal 1 (tidigare 2), aktiva totalt 31; ingen webb-/butikspublicering.

## Extra kontroll av problemhändelser – 13 november
- [x] 54 tester godkända. Återskapat att mp_issue försvinner vid misslyckad leverans (saknar beständig kö/event-ID) och att 15 s säkerhetsreset släpper låsköns verkliga anropsägarskap så en ny låsning överlappar. Den tidigare rättningen täcker 12 s men inte denna senare reset; ingen spelkod ändrad i granskningen.
- [x] Driftsatt log_analytics_events har ingen event-ID-deduplicering. 310 app-mp_issue-rader senaste rullande 30 dygnen saknar event-ID; tidsdiagnostik har ID. Beständig mp_issue får därför inte slås på ensam: leverans som sparas men tappar svar kan annars dubbelräknas. Problemhändelser inkluderar långsamhet/återhämtningar, inte bara misslyckade handlingar. Bygge OK, inget publicerat.

## Rätta bevisade onlineföljdfel – 13 november
- [x] Inga automatiska parallella lås-/poängomförsök. Låskön behåller verkligt anrop efter 12 s skärmgräns; kaståterhämtning kräver aktuell monterad förgrundsvy och kontrollerar igen efter avläsning. Sparad poäng kontrolleras före fel/återställning med samordnad, tidsbegränsad läsning.
- [x] 63 riktade tester godkända, inklusive fem rättningsprov och tidsmätning för poäng. Dispatch/svar/visibilitetsövergångar och native aktiv-status mäts utan spelvärden/personuppgifter; inga nya serveranrop för mätning. Avskilt körande onlinespel: Fyror → server sparar 12 → tappat svar → 12 syns i protokollet och totalen, motståndarens tur, exakt ett poänganrop och inga sidfel. Bygge OK; inget publicerat.
- [ ] Fysisk iPhone-kontroll kräver signerat appbygge och telefon; transportens grundorsak är ännu okänd.

## Djupfelsökning – åtta problemhändelser, 13 november
- [x] Granskat åtta händelser från tre iPhones 5.7 (1), fyra avslutade matcher, telefonernas verkliga tidsstämplar, serverkvitton och kastloggar. Tre långsamma handlingar tog 0/1/5 ms i spelfunktionen; två misslyckade låsningar saknar serverkvitto. Poängen sparades före rapporterat poängfel. Ett separat uteblivet kastsvar och upprepade sidutgångar finns utanför de åtta mp_issue-raderna. 34 problemrapporterande appenheter/299 händelser senaste 30 kalenderdagarna, webb och undantagna enheter borttagna.
- [x] Tre isolerade reproduktionsprov och befintliga klienttester: 41 godkända. Bekräftat dubbla låsanrop utan avläsning, kastomförsök i dold dokumentvy samt tillfällig poängåterställning/fel trots sparad poäng. Ingen ändrad spelkod, server eller publicering. Utredning i docs/multiplayer-investigation-2026-11-13.md.
- [ ] Exakt transport-/telefonorsak kräver nät-/livscykelspårning på fysisk iPhone; tillgängliga centrala HTTP-/databasloggar gav inga rader och kan inte utesluta serverns anslutningslager. Installerad 5.7 (1) är inte bevis på att dagens ännu opublicerade återanslutningsändringar ingår.

## Onlineåteranslutning – 13 november
- [x] Samordnad närvaro med ägarskap för väntande anrop, ett närvaroanrop vid återkomst och inga periodiska närvaroanrop i bakgrunden. Lås-/poängåterförsök kräver förgrund, aktuell handling och ej passerad tidsgräns; serverkontroller och spelregler bevarade.
- [x] 38 riktade tester godkända, inklusive fem nya prov för bakgrund, sen kontroll, återkomst och väntande närvaro. Isolerat körande prov återansluter samma match med oförändrade tärningar och exakt ett närvaroanrop, utan sidfel; bygge OK, ingen publicering. Orsaken till dagens fel är fortfarande inte bevisad.
- [ ] Fysisk bakgrund/återkomst kräver nästa signerade appversion och telefon.

## Mjukare spelstart – 12 november
- [x] Förbered och återanvänd storlekscache av exakt samma tärningsform under ledig tid på startsidan, utan extra WebGL-kontext; behåll utseende, kasttider, spelregler och annonser. Delad geometri skyddad mot automatisk avmonteringsradering.
- [x] 33 regressionstester godkända, bildgranskad riktig lokal match med synliga tärningar. Samma laboratorieprov: största bildpaus 517 → 467 ms; normalberäkning av fem kroppar borta ur CPU-toppen, men grafik-/shaderuppstart fortfarande märkbar. Ingen garanti om hackfri telefon; inget publicerat.
- [ ] Fysisk iPhone-mätning kräver nytt appbygge och telefon; fortsatt GPU-uppstart kan inte bekräftas på telefon här.

## Genomgång av gårdagens ändringar – 12 november
- [x] 86 tester godkända: direktinbjudningar till samma lobby, identitet/godkända vänner/platser/dubbeltryck, väntetextens tomma tärningsyta och återhämtning, samt fem nya isolerade prov av driftsatt tvåtimmarsregel. Sync/away förlänger inte, heartbeat ger 7200 s, fler spelare ger 120 s redo. Ingen ändrad spelregel eller live-testdata.
- [x] Körande startsida utan sidfel; Spela med vän → Skapa spel → Anna/Erik → ett utskick → två väntande svar bildgranskat i telefon/dator med avskilda svar. Värden stannar i lobbyn. Städning aktiv var femte minut och vid väntrumsanrop; inga annonser/notiser/publicering.
- [ ] Telefonnotiser och fysiskt tvåtelefonflöde kräver signerat nytt appbygge och anslutna telefoner.

## Direktinbjudningar till skapat spel – 11 november
- [x] Värden väljer flera godkända vänner och skickar till samma lobby; servern skyddar identitet, lediga platser och dubbla tryck. Serversidan driftsatt, vanliga korsade inbjudningar hålls separata.
- [x] Acceptera ansluter till befintligt spel utan automatisk start; väntande svar och anslutna spelare visas, koddelning bevarad. Raderad lobby skapar aldrig ny match vid acceptans.
- [x] 22 riktade tester godkända, inklusive två acceptanser mot kopior av verkliga serverfunktioner i tillfälliga tabeller. Telefon-/datorvy bildgranskade: två vänner → ett utskick → två väntande svar, inga sidfel eller riktiga inbjudningar. Bygge OK, ingen webb-/butikspublicering.
- [ ] Verklig notisleverans och tvåtelefonflöde kräver nästa signerade appversion och anslutna telefoner.

## Väntetext utan överlappning – 11 november
- [x] Väntetext kräver avslutad tur, motståndarens första kast kvar och tom tärningsyta efter befintlig utanimation; omstart med synliga tärningar visar ingen text. Tärningsbeteendet orört.
- [x] 18 riktade tester godkända, bygge OK. Avskilt körande prov med riktiga tärningar visar text först efter utanimation, ingen text mellan kast eller efter omladdning med synliga tärningar; inga sidfel eller ändrade livematcher. Fysisk tvåtelefonkontroll kräver nästa appversion; inget publicerat.

## Veckolistor – 9 november
- [x] Döljt 24h enbart i Hall of Fame; riktiga listor bildgranskade på telefon utan sidfel, 16 befintliga tester godkända, bygge OK. Ingen publicering.
- [x] Föregående veckas topp tre i båda listorna har var sitt sparat 3/2/1 XP-kvitto från måndag 00:00 svensk tid; fyra kvitterade, två vinstbesked väntar. Ingen extra utdelning.

## Admin – återvändande spelare
- [x] Visa antal och andel av dagens spelande appenheter som också spelade igår, med samma underlag som spelandekolumnen och svensk dygnsgräns. Skyddad additiv serverfunktion; tidigare räknare bevarade.
- [x] 30 tester godkända inklusive deduplicering, webb/undantag, gårdagen före visningsgränsen och tomma dagar. Oberoende omräkning av ursprungliga spelandekällor matchar alla 7 dagars spelande/återvändande siffror. Riktig admininloggning och uppdatering HTTP 200, dator/telefon bildgranskade utan sidfel; bygge OK, inget publicerat.

## Admin – fyra nya mått
- [x] Visa problemhändelsernas unika appenheter, första registrerade spel från full tillgänglig apphistorik, visade matchannonser/registrerade resultatutgångar och avhopp/avslutade onlinematcher. Befintliga grundräknare bevarade; enhetsundantag och två senaste problemversionerna används även för nya mått.
- [x] 25 tester godkända inklusive isolerade SQL-prov, dubbla matchutgångar, webbexkludering, historik före visningsgränsen och skyddade behörigheter. Verklig admininloggning/uppdatering HTTP 200, telefon/dator bildgranskade utan sidfel; inga testspelaruppgifter eller publicering. Nya spelare betyder första observerade appenhets-ID, inte verifierade nya personer; telefonloggar är inte AdMobs exponeringsrapport.

## Kompletterad feldiagnostik – 7 november
- [x] Återhämtningsläsningar mäts; passerad tidsgräns och sena svar registreras separat med samma försöks-ID, utan extra spelanrop.
- [x] Skyddade serverkvitton driftsatta, oberoende av matchstädning, med 30 dagars rensning och ägarradering. Inga namn/tärningsvärden/anslutningsuppgifter. Hosted anropsloggars retention går inte att ändra med tillgängliga Cloud-kontroller; transaktionsavbrott kan inte lämna serverkvitto.
- [x] Körande isolerat prov: ett kastanrop, uteblivet svar loggat, sent korrekt svar, inga sidfel; ingen publicering.
- [ ] Verkliga telefonmätningar kräver nästa signerade appversion och telefon; nya serverkvitton används bara av den nya klienten.

## Adminprestanda och sena låsanrop – 7 november
- [x] Versionsurval materialiseras före versionsparsning: isolerad jämförelse 8,4 s → 0,6 s med identiska räknare/åldrar/ofullständighetsmarkörer. Admin hämtar endast synliga dagar från 1 november; fullhistorik för appålder bevarad. Serversidan driftsatt.
- [x] Isolerat SQL-prov visar att ett gammalt låsanrop avvisas efter nytt kast eller ny tur utan att röra nyare markeringar. Ny klient skickar runda/spelare/kast kvar till radlåst RPC; äldre RPC:er orörda. Samma-kastordning använder befintlig klientkö, inget nytt beständigt sekvenssystem.
- [x] Gemensamt försöks-ID och server-/klienttider även för långsamma/misslyckade låsningar, utan namn/enhets-ID/tärningsvärden. 94 tester godkända; riktig admininloggning HTTP 200, 7 dagsrader, uppdatering och diagram, inga sidfel. Bygge OK.
- [ ] Låsskydd och utökad tidsdiagnostik på installerad telefon kräver nästa appversion; ingen webb-/butikspublicering gjord.

## Låsningsfel – riktad kontroll 7 november
- [x] Två nya isolerade fall godkända (18 hooktester totalt): nästa kast skickar exakt hela den synliga låsningen även när föregående låsning misslyckats och avläsningen väntar. Servern applicerar fullbatchen atomärt före omkast. Ingen beteendeändring eller publicering.
- [x] Separat risk identifierad i kodgranskning: äldre låsanrop saknar versions-/kastvakt och kan ersätta nyare markeringar inom samma tur; inget bevis att detta inträffade idag. Kräver egen reproduktion före eventuell ändring. Långsam adminhämtning inte optimerad i denna testuppgift.

## Startannons och tomma banners
- [x] Högst tre banneromförsök, 30 s efter varje bekräftat laddningsfel; stopp vid lyckad laddning, sidbyte, bakgrund och ändrade annonsval. Riktig annonsleverans måste verifieras i nästa appversion på telefon; inget publicerat.
- [x] App Open: 45 min giltighet i båda telefonversionerna, inklusive uppgradering av befintliga nativepatchar. 49 tester och båda nativekontrollerna godkända; bygge OK. Installerade appar behöver nästa appversion.
- [x] Bannerlivscykeln undersökt: laddningsfel saknar tidsstyrt omförsök på samma skärm; ny begäran sker vid nästa visning. Rekommendera ett begränsat fördröjt omförsök med befintliga integritets-/navigeringsskydd. Ingen bannerändring eller publicering; faktisk annonsleverans kräver fysisk telefon.

## Admin – från 1 november
- [x] Tabellen, diagrammet och deras beräkningar begränsas till 1 november 2026 och framåt utan att radera lagrade uppgifter.

## Admin – skydda historiken från matchstädning
- [x] Skyddade match- och aktivitetsposter sparas atomärt före rensning; enhetsradering tar bort identiteter/aktivitet, anonymiserade avhoppsmarkörer och uteslutna testenheter bevaras.
- [x] Verifierbar delhistorik återställd utan dubbelräkning; † markerar ofullständiga dagar, medel/summor/rekord/diagram gissar inte. Exakt äldre historik kräver en säkerhetskopia före rensningen som inte finns tillgänglig här.
- [x] Isolerade SQL- och administratörstester körda; riktig admininloggning, 98 dagsrader, uppdatering och diagram kontrollerade utan sidfel. Serversidan driftsatt, webbändringen inte publicerad.

## Söksidans egen iPhone-annonsenhet
- [x] Nytt iOS-banner-ID enbart för söksidans 300×250-annons; matchbanner, Android, samtycke och visningsregler oförändrade.
- [x] 91 annons-/samtyckestester godkända, inklusive söksida → match på båda plattformarna med konkreta ID:n. Ingen publicering.
- [ ] Riktig annonsleverans kräver nästa iPhone-bygge och telefon.

## Städjobbet för gamla matcher – körs igen
- [x] Timjobbet `cleanup-games-hourly` nekdades varje timme (HTTP 401) sedan det skapades: funktionen jämförde bara sitt interna lösenord mot miljövariabeln, medan schemaläggaren skickar kopian från valvet. Samma tvåstegskoll som syskonfunktionerna (miljövariant, annars valvkontroll via `internal_secret_matches`) har lagts till, och själva rensningen körs i omgångar om 200 matcher åt gången eftersom en enda förfrågan med hela högen blev för stor och nekades (400).
- [x] 1 475 avslutade matcher från 5 juni till 5 november togs bort (1 489 → 14). Spelarstatistik och kompisresultat bevarades, men äldre adminunderlag och matchbundna kastloggar försvann; tidigare påstående om orörda kastloggar var felaktigt. Adminrättning och begränsad återställning beskrivs ovan.

## Onlinekast – automatiskt omförsök vid bruten anslutning
- [x] Kast som dör på nätverket ("Load failed"/"Failed to fetch") skickas en gång till automatiskt, först efter att en serveravläsning bevisat att kastet aldrig nådde fram (oförändrat antal kast kvar) — aldrig blint, så inget extra kast kan spenderas. Timeout och serverfel får inget omförsök.
- [x] 16 tester godkända, inklusive nytt: omförsök vid bruten anslutning och aldrig omförsök när kastet redan nått servern. Bygge OK; ingen publicering — syns i installerade appar först med nästa appversion.

## Veckolistans notiser och enstaka knappar – översättningar
- [x] Inträdes-/klättringsnotiser översatta på de 33 kvarvarande språken; svenska Omatch, italienska Inizio och nederländska Later beoordelen rättade. Spelregler, juridiksida och butikssida oförändrade.
- [x] Alla 40 språk kontrollerade i körande app med korrekta placeringar; fransk inträdesnotis → Afficher → Statistik och telugisk klättringsnotis bildgranskade på telefonmått utan runtimefel eller live-teststatistik. Tolv befintliga tester godkända, bygge OK. Installerade appar behöver nästa appversion.

## iPhones behörighetsfrågor – översättningar
- [x] Spårning, kamera och bildbibliotek översatta till appens 40 språk; native-texterna genereras och registreras vid varje iOS-sync utan ändrade behörighets-/annonsregler.
- [x] Sju tester godkända: språktäckning, resursregistrering, idempotens och återgenerering i båda isolerade Capacitor-projektmallarna. Bygge OK; ingen publicering eller live-testdata.
- [ ] Verklig språkupplösning i iPhones systemrutor kräver nytt signerat iOS-bygge och en iPhone.

## Matchannons – tidigare förladdning och leveransdiagnostik
- [x] Förladda från runda 13 lokalt/online; pågående/cachelagrad annons återanvänds, ingen ändrad visningsregel.
- [x] Säkra SDK-feldomäner/koder och aggregerad svarsinformation för banner/interstitial på iOS/Android; båda patchkedjorna verifierade upprepade gånger.
- [x] 139 regressionstester godkända; isolerat körande flöde verifierar runda 12→13 utan visning, färdig match→hem efter stängningsbesked samt filtrerad diagnostik. Bygge OK; ingen publicering eller live-testdata.
- [ ] Riktig SDK-kompilering och fysisk verifiering kräver nya signerade iOS-/Android-byggen och testtelefoner; se docs/post-match-preload-diagnostics.md.

## Kast – tidsdiagnostik
- [x] Migration 0113 returnerar serverbehandling utan extra kast/skrivningar; långsamma/misslyckade klientanrop mäter enhetskontroll och övrig väntan med gemensamt försöks-ID. Behörigheter och kast-/återhämtningsregler bevarade.
- [x] 30 tester godkända, inklusive isolerat SQL-prov utan riktiga matcher/spelaruppgifter. Bygge OK; telefonmätningen kräver nästa appbygge, ingen publicering.

## Veckolistor – saknad landsflagga
- [x] Båda listorna och framtida rapporter återanvänder registrerat spelarland när veckoposten saknar land; migration 0112 driftsatt, poäng/matcher/placeringar bevarade.
- [x] 15 tester godkända; riktiga serverlistor visar Maxence med FR, 265 poäng och 3 matcher i båda. Inga testdata i spelarstatistiken; bygge OK.

## Admin – ordning och 30-dagarsmedel
- [x] Aktiva enheter och iPhone/Android minimerade från början; egna pilar fäller ut/minimerar oberoende. Rekordlinjer mäts om och medel/grundsiffror bevaras; körande avskilt visningsprov, bildgranskning och 17 tester godkända. Bygge OK, ingen publicering.
- [x] Spelande direkt efter aktiva; löpande 30 kalenderdagars dagsmedel i parentes, separat för iOS/Android. Grundsiffror oförändrade; ofullständigt underlag visas som —.
- [x] 17 tester godkända; avskild admininloggning/tabell verifierad och bildgranskad. Bygge OK; inga ändrade livedata eller publicering.

## Godkänt notisutskick – 1 november
- [x] Rättat adminpåverkan: 168 utskicksloggar omklassade till server med mottagarplattform i metadata; riktiga spelhändelser orörda. Fem tester godkända, driftsatt loggning; noll utskicksloggar räknas längre som appaktivitet.
- [x] ”Dags för en Yatzy?”: godkänt engångsutskick klart för 84 appenheter med aktiva notisregistreringar och spelpåminnelser påslagna. Intern behörighet, dedupe och alla 40 språk; tre urvalstester godkända. HTTP 200: 84 accepterade av notistjänsterna, 0 fel; faktisk visning på telefoner ej verifierad. Återkommande påminnelser oförändrade.
- [x] Rättat ofullständigt urval: inställningsläsning begränsad till pushenheter för att undvika 1000-radstaket. Fyra tester godkända. Komplettering HTTP 200: 82 accepterade, 2 Unregistered avstängda, 84 tidigare mottagare hoppades över; totalt 166 accepterade av 168 försök. Simons enhet accepterad 19:54:58 svensk tid; faktisk telefonvisning ej verifierad.

## Överhoppade annonstillfällen – 1 november
- [x] Appstart/återkomst och matchutgång mäts med säkra orsaker och beständiga händelse-ID:n; även kort återkomst/utanför Home. Annonsregler och laddning oförändrade, webben utesluten.
- [x] Riktade annons-/leveransprov godkända; mätningen kräver nästa appbygge. Ingen publicering.

## Recensionsfråga – 1 november
- [x] Första frågan efter fem matcher utan vinst-/Yatzykrav; Senare väntar tio, sedan tjugo ytterligare matcher, därefter stopp. Befintligt Ge betyg-stopp bevaras.
- [x] Sex regeltester och sju mätningstester godkända; körande webbläsarprov verifierar 5 → 15 → 35 och sparat stopp efter omladdning utan riktiga recensioner. Bygge OK; gäller nästa appversion, ingen publicering.
- [x] 10 XP för recension införs inte: Apples regler förbjuder belönade recensioner och faktisk inlämning kan inte bekräftas.

## Veckolistor – lika poäng/matcher
- [x] Hall of Fame: lika poäng skiljs med flest matcher; flitigaste: lika matcher skiljs med högst poäng (redan befintlig regel). Samma ordning i Hall of Fame-rank/notiser och priser; migration 0110 driftsatt.
- [x] Tio isolerade SQL-tester godkända inklusive två konkreta skiljeregel-/prisprov. Serverlistorna verifierade: 329 poäng/170 matcher före 329/6; 89 matcher/326 poäng före 89/298. Bygge OK; inga testutdelningar eller ändrade matchtotaler.

## Gemensamma spelarnamn i veckolistor
- [x] Namndubbletter kontrolleras över samma veckounderlag före topptio-urvalet i båda listorna; poäng/rankning och sparade namn oförändrade. Migration 0109 driftsatt.
- [x] Isolerat SQL-prov godkänt utan live-testdata; serverns riktiga listor visar Spelare 4867 i båda. Bygge OK.

## Hall of Fame – återställ poängvisning
- [x] Återställt bästa poäng som huvudsiffra och matcher under namnet; 24h-kolumn och pristexter bevarade. Körande bildprov visar 301 poäng/123 matcher i Hall of Fame; flitigaste kvar med 123 matcher. Bygge OK.

## Veckolistornas linjer, 24h och pristext
- [x] Diskreta likadana avdelare; fasta 24h-/veckokolumner på samma ställe i båda listorna; uttrycklig översatt text om topp tres XP-vinst vid veckoslut. Bästa poäng kvar under namnet i Hall of Fame, rankning oförändrad.
- [x] Båda listorna bildgranskade på telefon och kontrollerade på stor skärm med avskilda svar; 24h och veckotal i samma lodräta kolumner. Tre belöningstester godkända; bygge OK, inga riktiga statistikändringar eller publicering.

## Tydlig prispall i veckolistor
- [x] Medaljer för placering 1–3 och framhävd möjlig vinst 3/2/1 XP vid spelarnamnet i båda listorna; utdelning och rankning oförändrade.
- [x] Båda listorna bildgranskade på 393 px och kontrollerade på stor skärm med avskilda provsvar; medaljer/priser synliga utan textspill. Tre befintliga belöningstester godkända; bygge OK. Ingen publicering; når telefonerna med nästa appbygge.

## Veckolistor – senaste 24h
- [x] Rullande 24h av accepterade färdigmatchrapporter, separat tidslogg med enhetsradering; veckototaler/rankning oförändrade. Ingen säker äldre dygnshistorik finns: visar — tills 24h samlats från 1 nov 08:49 UTC.
- [x] 24h bredvid veckototal i båda listor; 13 tester godkända, fyra isolerade SQL-prov. Båda listor med 17 senaste 24h/123 veckomatcher verifierade och bildgranskade med avskilda svar. Bygge OK; når telefonerna med nästa appbygge.

## Veckopriser – 1 november
- [x] Serverstyrd utdelning: 3/2/1 XP för topp tre i båda listorna, separat och atomiskt per vecka. Första vecka 26 oktober; två söndagskörningar täcker Stockholm vinter/sommartid. Serverläsning verifierad, inga retroaktiva priser.
- [x] Beständig enhetskontrollerad vinstpopup på startsidan, samordnad med andra notiser, synliga priser i listorna. XP tilldelas även offline; popup väntar till nästa startsidesbesök och kvitteras på servern.
- [x] 22 tester godkända, varav sju isolerade SQL-prov; körande vinstpopup +5 XP från båda listorna → OK → omladdning utan upprepning samt båda listornas priser verifierade med avskilda serveranrop. Bygge OK, inga riktiga testpriser. Telefonens popup kräver nästa appbygge; ingen publicering.

## Uteslut admin-enhet från statistik – 1 november
- [x] Simons bekräftade enhet (b051f4b1) ligger i excluded_stat_devices; admin_daily_stats_v3/v4/v5 utesluter den från aktiva enheter, spelade enheter, appålder och problemhändelser. Matchräknare oförändrade.
- [x] Migration 0105 driftsatt, enheten registrerad, 35 isolerade tester godkända (5 nya uteslutningsprov), bygge OK. Verifierat mot livedata: enheten var 1 av 13 aktiva idag.
- [x] Rättning: 0105 återinförde av misstag den långsamma versionsuppslagningen (statement timeout i admin-analytics); 0106 återställer den snabba distinct-uppslagningen med uteslutningen kvar. Sviten körd två gånger, 35/35 godkända.

## Appstartsannonser under spel
- [x] Kontrollera båda plattformarna: permanent kallstartsavbrott på lämnad Home, central Home-spärr och separat lås för redan skickad native-presentation över båda spelrutter; övriga annonser bevaras.
- [x] Riktade tester för spelrutter, sena svar, Home-avbrott och native-visning efter timeout; telefonsteg i docs/app-open-gameplay-guard.md. Ingen publicering.
- [ ] Fysisk visningsverifiering kräver nya signerade iOS-/Android-byggen och testtelefoner, som inte finns här.

## Återkomstannonser – 31 oktober
- [x] iOS/Android: endast redan initierad/giltig cache, ingen laddningsväntan eller uppskjuten Home-visning; navigation avslutar tillfället permanent. Kallstart/samtycke/frekvens/cache orörda.
- [x] 146 tester i 7 filer godkända, inklusive 18 riktade återkomst-/navigeringsprov. Telefonsteg i docs/app-open-resume-ready.md; ingen publicering.
- [ ] Fysiskt iOS-/Android-prov kräver nya signerade telefonbyggen och testtelefoner; native-annonsvisning kan inte verifieras i webbförhandsvisningen.

## Match-/XP-laddningar och Android-patchkedja – 31 oktober
- [x] SDK-laddningsägarskap kvar över väntetimeout, sena svar och samtyckesgenerationer på iOS/Android; ingen XP-ersättningsladdning efter laddningsfel. Native per-enhetssamordning, generations-/ägargränser och bevarade belöningar/visningsregler.
- [x] Komplett postinstall och patchkedjor verifierade installerat samt två gånger på ren 8.2.1. Android Rewarded-cacheluckan rättad, getters och exakt fyra timmar verifierade; 225 tester godkända i 20 filer, webbbygge OK.
- [x] Filredovisning, aldrig-svarande SDK, exakta byggsteg och båda telefonchecklistorna i docs/fullscreen-load-ownership.md. Ingen publicering.
- [ ] Full native-synkning/kompilering och fysisk verifiering: Android-sync stoppades efter godkända patchar eftersom native-projekt saknas; Java/Gradle/Android SDK/Xcode och signerade telefonbyggen/testtelefoner saknas här. Butiksversionens innehåll ej verifierat.

## iOS App Open – gamla laddningar vid annonsval
- [x] Ogiltigförklarar gamla laddningar före SDK och vid båda svaren; separata laddningsägare och stale-no-fill-skydd utan SDK-avbrott. No-fill, ATT och andra format/regler bevarade.
- [x] 164 tester godkända i 15 filer, inklusive 10 generationsprov, 3 native-patchprov och 19 befintliga no-fill-prov. Ren/omsynkad 8.2.1-patchkedja verifierad. Filredovisning och telefonprovguide i docs/ios-app-open-diagnostics.md. Ingen publicering.
- [ ] Fysisk verifiering kräver nytt signerat iPhone-bygge och testtelefon.

## iOS samtyckeslås och ATT – 31 oktober
- [x] Verkligt UMP-/ATT-ägarskap bevarat efter väntetimeout; ATT väntar på aktiv huvudtråd/presenterare utan UMP-ruta. No-fill och övriga annonsregler bevarade.
- [x] 150 tester godkända i 12 filer, inklusive 19 no-fill-prov; ren 8.2.1-plugin och upprepad patchkedja verifierade. Befintlig V2-cacheobservation krävde enbart kompatibel verifiering för omsynkning, inte ändrad native-annonskod. Webbbygge OK. iPhone-provguide och ändrade filer redovisade i docs/ios-app-open-diagnostics.md.
- [ ] Fysisk verifiering kräver nytt signerat native-bygge och iPhone.

## iOS App Open no-fill – 31 oktober
- [x] Gemensam processlokal no-fill-paus 60 s vid laddningsgränsen, tidiga canShow-kontroller och återförladdning efter presentation, inte laddningsfel; native-lås och sena svar bevarade.
- [x] Kopierbar diagnostik med källa, ursprungligt laddnings-ID, säkra fel, cacheålder/kassering och presentation/impression; adminfält driftsatta. Separata native-risker orörda.
- [x] 151 berörda tester godkända, 19 riktade no-fill-prov; ren 8.2.1-plugin patchad/verifierad och V1→V2/idempotens testade. Isolerad admininloggning→hämtning→kopiering verifierad utan runtimefel. Telefonprovguide uppdaterad.
- [ ] Fysisk SDK-/telefonverifiering kräver signerat nytt iPhone-bygge och telefon; deterministiskt no-fill-telefonprov kräver separat testharness (ingår inte).

## iOS App Open-diagnostik – 31 oktober
- [x] Tillfälliga försöks-ID:n, tekniska ATT/UMP-statusar och versions/builduppgifter vid befintliga native-gränser; SDK-impression separat från visning/betald händelse. Inga IDFA, samtyckessträngar eller fria feltexter; befintlig analytics-enhetskoppling används men visas inte i admin.
- [x] Kopierbar skyddad adminvy, senaste 600 rader inom 30 dagar; driftsatt autentiserad läsning verifierad, ännu inga native-rader. 94 tester godkända, orörd 8.2.1-plugin patchad/verifierad isolerat, kopiering testad i körande admin med avskilda provloggar. Bygge OK. Fysisk provguide finns i docs/ios-app-open-diagnostics.md.
- [ ] Verkligt SDK-/telefonprov kräver nytt signerat iOS-bygge och fysisk iPhone.

## Admins enheter som spelade – 30 oktober
- [x] Uteslut enbart väntan och automatiska stängningar från spelade enheter; bevara registrerade spelstarter och verkliga egna kast på kastdagen även vid senare avhopp. Övriga mått/spelaruppgifter oförändrade.
- [x] 22 isolerade serverprov godkända inklusive webbexkludering, dedupe och skyddade behörigheter. Driftsatt definition verifierad; tillfälliga kopior av v5 → v4 → v3 matchar oberoende beräkning alla 91 dagar utan live-teststatistik. Bygge OK. Skyddad adminvy inte öppnad i detta prov.

## Admins färdigspelade onlinematcher – 30 oktober
- [x] Gemensam serverräknare kräver att båda avhoppsfälten saknas; automatiska stängningar räknas inte som färdigspelade. Tabell, totalsumma och diagram får rättningen direkt, utan ändrade spelaruppgifter eller avhoppskolumn.
- [x] 27 tester godkända, inklusive 10 isolerade serverprov utan live-testmatcher. Driftsatt funktionskopia mot verkliga läsdata: alla 91 dagar matchar oberoende beräkning; v5 → v4 → v3 verifierat; bygge OK. Skyddad adminvy inte öppnad i detta prov.

## Mätning av spelhinder – 30 oktober
- [x] Registrera första val, besökta spelsidor och sista aktivitet per förgrundsperiod utan namn, fritext, admin- eller samtyckesuppgifter. Bakgrund är inte bevis för att spelaren slutat.
- [x] Matchknappar och befintliga annonsbeslut kompletterade med fortsatt navigation; utgång under offline/fel/långsamt svar registreras som samband, inte bevisad orsak. Diagnostik sparas tillfälligt vid nätfel och återförsöks med samma händelse-ID.
- [x] 26 tester godkända; körande startsida → Snabbspel-val → Statistik → bakgrund verifierade med första/sista val och webbmärkning, inga runtimefel eller live-teststatistik. Bygge OK.
- [ ] Verklig telefonregistrering och bakgrund/återkomst kräver nästa signerade appbygge och testtelefon.

## Loggning av matchannonser – 30 oktober
- [x] Registrera hem/replay, beslut och delad interstitial-laddning med korrelations-ID utan ändrade visningsregler eller samtyckesuppgifter. Delade laddningar skiljs från matchannonser; SDK-laddningsfel och tidsgränser syns, UMP-fel registreras inte.
- [x] 77 tester godkända: no-fill, timeout, delad laddning, överhopp, hem/replay och dubbeltryck. Körande isolerat hookprov: Spela igen fortsätter utan native-annons; alla serveranrop avskilda. Bygge OK.
- [ ] Verkliga annonsloggar kräver nästa signerade telefonbygge och testtelefon.

## Matchannons vid Spela igen – 29 oktober
- [x] Spela igen delar matchannonsflödet med hemutgång; nästa match väntar på stängning, oladdad annons hoppas över och dubbeltryck spärras. Låset återställs först med nästa matchnyckel.
- [x] 62 tester godkända: replay/stängning, dubbeltryck mellan knapparna, flera matcher, hemutgång och annonsfel. Isolerat körande appprov: Spela igen → ny matchnyckel/runda 1 utan runtimefel eller live-statistik; bygge OK.
- [ ] Riktig annonsvisning vid Spela igen kräver nästa signerade telefonbygge och testtelefon.

## Linjediagram i admin – 29 oktober
- [x] Diagram-knapp, egen sida och tio valbara linjer för alla tabellmått med samma skyddade dagssiffror; iPhone/Android visas separat.
- [x] Inloggad navigation, individuella val, dölj alla, två linjer, direkt omladdning och återgång till 90-dagarstabellen verifierade utan runtimefel; 12 statistiktester godkända och bygge OK.

## Medianappålder i admin – 29 oktober
- [x] Medianappålder mellan Enheter som spelade och Medelappålder från 1 augusti med samma enhetsunderlag och rekordstjärna.
- [x] Inloggad tabell: 90 dagar, rätt ordning, 10,5 idag och 8,5 den 1 augusti matchar oberoende rådataberäkning; 12 tester och fem medianformelfall godkända. Direkt funktionsprov saknade servicebehörighet; inga behörigheter eller spelstatistik ändrade.

## Medelappålder i admin – 29 oktober
- [x] Lägg till dagligt medel sedan första appaktivitet, från 1 augusti, utan att ändra befintliga räkneregler.
- [x] Inloggad /admin visade kolumnen efter Enheter som spelade, värden på alla 90 dagar och 1 augusti sist; 11 tester godkända.

## Android Rewarded-kompilering – 28 oktober
- [x] Privata Showed/FailedToShow/Dismissed ersatta med Kotlin-objektets publika getters; befintliga patchar repareras utan att cacherensning ersätts. Android Rewarded körs vid postinstall och befintlig Android-sync.
- [x] 67 tester godkända i fyra filer; färsk patch, gammal patch, idempotens, varje privat fält och ändrat Kotlin-API testade. postinstall samt iOS-/Android-verifiering körda; senaste webbbygge OK.
- [ ] Java-/Gradle-kompilering kräver användarens Android-byggmiljö: här saknas Java, javac, Gradle, Android SDK och genererad android-app. Ingen native-kompilering eller telefonvisning verifierad.

## Säker återhämtning vid Ge upp – 27 oktober
- [x] Kontrollera serverns match/plats vid förlorat svar och före manuellt återförsök; håll matchen synlig med separat fel och återförsök på alla 40 språk. Sena svar och matchläsningar återöppnar inte godkänt avhopp.
- [x] Registrerat avhopp, datorövertagande, läsfel, sena svar och dubbeltryck testade utan live-matchändringar. Isolerat skärmprov: anslutningsfel → synlig match + Försök igen → serverbekräftat avhopp på resultatsidan; exakt två anrop, inga runtimefel eller riktiga matchändringar.
- [ ] Verkligt telefonprov kräver nästa signerade appbygge och telefon.

## Samordnad annonsstart – 27 oktober
- [x] Samma pågående uppstart delas av alla annonsformat, även efter en väntande anrops tidsgräns; samtycke, ATT och frekvensregler bevaras.
- [x] 69 tester godkända, inklusive 11 nya för samtidighet, tidsgräns, fel/återförsök, samtyckesspärrar och ATT-väntan över 10 s. Bygge OK.
- [ ] Riktig annonsstart på iPhone/Android kräver nästa signerade telefonbygge och testtelefon.

## Färre dubbla väntrumshämtningar – 26 oktober
- [x] Samordnade revisionshändelser med en efterföljande läsning vid ändring under pågående hämtning; nedräkning läser vid serverns slutpunkt i stället för varje sekund. Närvaro var 5 s och startsidans reservkontroll var 10 s bevarade.
- [x] 28 riktade tester godkända; isolerat sidprov Redo → serverbekräftad matchväg med exakt en sync, inga riktiga väntplatser ändrade. Bygge OK. Verklig telefon/realtime-kontroll återstår i nästa appbygge enligt befintliga telefonprov.

## Samtyckesrättning – 25 oktober
- [x] UMP-fel/timeout läser aktuell native canRequestAds utan ny refresh/reset: endast true tillåter annonser. 113 tester godkända inklusive info-/formfel, timeout, true/false och saknad/felande läsare på båda plattformarna. Inga ATT-ändringar; verkligt iPhone-prov kvar enligt punkten nedan.
- [x] Befintlig UMP-rättning verifierad i installerad källa; båda sync-kommandona inkluderar native-cachebryggan. Interstitial, rewarded, App Open och banners töms före/efter ändrade val; gamla laddningar spärras. Inga ATT-ändringar eller UMP-återställningar.
- [x] 96 relevanta tester godkända, inklusive 18 klientprov för båda plattformarna och idempotens/trasig native-brygga. Senaste webbbygge OK. Native kompilering och verklig SDK-visning kan inte köras här; kräver telefonbygge.
- [ ] Ad Inspector på fysisk telefon: godkänn/neka/omstart, samt jämförbara AdMob-prissiffror; kräver signerat telefonbygge, testtelefon och AdMob-underlag.

## Kontroll av nya versionen – 25 oktober 16:34
- [x] 227 säkra tester godkända, 32 serverprov överhoppade för att inte röra live-data; senaste bygge OK. Återskapade och rättade att notisernas timers avbröts av matchsvar samt att befintliga spelare med färdiga matcher fick nybörjarbubblan. Sju nya regressionstester täcker 2/4 sekunder, uppdateringar under landsläsning, byte av match, avmontering och engångsvisning.
- [x] Körande app på 393×706: bubblan synlig, första Snabbspel-tryck döljer permanent även efter omladdning; statistik, inställningar och vänner öppnade; alla 15 poängrader, slutresultat, exakt en lokalt registrerad färdig match och hemutgång verifierade utan runtimefel. Webbanalys skickar web, inte ios/android. Alla server-/funktionssvar isolerade, ingen live-teststatistik. Riktig online-realtime inte verifierad i detta prov.
- [ ] Telefonprov av riktiga annonser, push och tvåtelefonmatch; kräver signerade telefonbyggen och anslutna telefoner.

## Slutkontroll – 25 oktober
- [x] Körande genomgång 25 okt: 251 tester godkända. Startsidans knappar navigerar (Statistik, Inställningar, Vänner, butik, språkbyte till engelska), hel lokal match spelades till slutresultat och hem utan runtimefel, väntrummet öppnades med välkomstruta och lämnades igen utan kvarvarande provplats, och den röda siffran i väntrumsknappen stämde med serverns verkliga plats. Konsolvarningarna om ”refs” kommer bara från förhandsvisningens komponentmärkare (lovable-tagger, utvecklingsläge) och finns inte i skickad app. Riktiga annonser, push och tvåtelefonprov kräver fortfarande signerade telefonbyggen.
- [x] Uppföljning på ”Testa det då”: två separata webbläsarvyer gick genom väntrum, samtidig redo, matchstart, låsning/omkast, 30 poängval mot tillfälliga kopior av aktuella serverfunktioner, båda resultatsidorna och hemutgång utan runtimefel. Motspelaruppdateringar utlösta med pageshow, alltså inte verifierad produktions-realtime. 101 riktade och 229 samlade säkra tester godkända. Första helkörningen blockerades av provets långa väntrumslås; omkörning efter stängd brygga godkänd, gemensamma live-väntrumsprov undantagna. Tre tomma QA-matcher från initialt missade lokala anrop identifierades och togs bort med exakta ID-/poängskydd. Annonsernas riktiga visning, pushleverans och fysiska tvåtelefonprov återstår: saknar signerade native-byggen och anslutna telefoner. Ingen publicering gjord.
- [x] Extra väntrumsprov: 16 scenarier/59 påståenden mot driftsatta SQL-funktioner i transaktionslokala tabeller, 8 isolerade återinträdes-/pushprov och 34 klienttester godkända. Körande app: inträde, redo/ångra, sitta kvar/återinträde, lämna/avbryt och 3–2–1 → matchväg verifierade med avskilda serveranrop, utan runtimefel. Testbryggans klocka anpassades till löpande tid eftersom en lång transaktion annars fryser now(). Ett tidigare prov missade lokalt proxade anrop och nådde det riktiga bordet; den identifierade kvarvarande provplatsen togs bort. Verklig samtidighet, pushleverans och tvåtelefonmatch återstår; ingen publicering gjord.
- [x] Startsidesnycklar granskade: brandTagline kompletterad på 10 språk och servernyheten på 32 språk; OK-knappar översatta. En gemensam prioritet hindrar Androidnyhet/notisfråga från att visas samtidigt; långa nyhets-/frågerutor kan rullas, kortnotiser tar hänsyn till säker nederkant. Topplisterutan verifierad på 40 språk × 2 telefonmått utan textspill; vännotis och frågeruta med långt namn verifierade isolerat. 14 relevanta tester godkända; telefonernas riktiga notisleverans och språklig expertgranskning återstår.
- [x] Startsidesnavigation, språkbyte, statistikens utfällning, butik, tärningsinformation samt väntrums-/annonsbekräftelsens Avbryt verifierade utan att ändra riktiga väntplatser. Isolerad datormatch: låsning, kast, alla 15 poängrader, slutresultat och Till menyn → startsidan med lokal statistik; inga runtimefel. Inga nya programfel hittade.
- [x] 211 tester godkända, 32 server-/databastester säkert överhoppade; senaste bygge OK. Riktiga onlineflöden, annonser, samtycke, push och bakgrund/återkomst behöver fortsatt signerade telefonbyggen och telefonprov enligt nedan.

## Kontroll inför ny version – 24 oktober
- [x] Granskat knappar, matcher, nätfel, väntrum, vänner och 40 språk. Rättat obekräftade kast/poäng, avhopp före godkännande, botars klientväg, lokalt slots aktivitetsdatum, köade väntrumsanrop/återförsök och väninbjudans tillbaka/avbokning/kort-race. 68 butiksnamn täcker nu alla språk; språklig expertgranskning inte gjord.
- [x] Poängens expected-dice-kontroll använder samma serverlås som poängregistreringen (0089), verifierat med lästest och behållna service-behörigheter. Väntrumsplatsordningen verifierad korrekt i driftsatt funktion, ingen ny ordningsändring behövdes.
- [x] Slutlig säker testsamling: 226 godkända, inklusive sen väntrumsjoin → cleanup-away. Väntrummets gemensamma DB-scenarier undantagna för att inte röra riktiga väntplatser; det skrivande konkurrenstestet kräver uttryckligen disponibel testdatabas. Körande isolerad provmatch: misslyckat kast → återhämtning → fem serversexor → Yatzy 50 sparat → tur P2; misslyckat avhopp stannar på matchvägen med Försök igen. Väntrumsåterförsök upprepar join; lokalt spel, inställningar och vänsidor öppnas utan runtimefel. Bygge OK.
- [ ] Fysiska telefonprov: signerade iPhone-/Android-byggen behövs för annonser/samtycke, push/kallstart, bakgrund/återkomst, Android tillbaka och tvåtelefonmatch. Gamla klienttärningsvägen hålls öppen tills kompatibel version och telefonprov är klara; ingen stängning gjord här.

## Helskärmsannons efter färdig match – 24 oktober
- [x] Vid hemknappen från färdiga online- och lokala matchresultat används befintliga interstitial-ID:n, utan XP eller extra App Open. Enbart förladdade annonser visas; avhopp/laddningsfel går direkt hem, dubbeltryck spärras.
- [x] 57 tester godkända: stängning, långsam native-visning, fel, dubbeltryck, matchdedupe och XP-regressioner. Resultatknappar för lokal match, färdigt resultat och avhopp går hem i körande app med isolerade testsvar, inga runtimefel; bygge OK.
- [ ] Riktig iPhone-/Android-annonsvisning kräver nästa appbygge och telefonprov.

## Vänta på telefonens identitetskontroll – 24 oktober
- [x] Kast, låsning, poäng, matchstart och avhopp väntar på lyckad registrering; misslyckad registrering får återförsök utan att skicka spelhandlingen. Även skapa/ansluta, snabbsök, inbjudningar och resultatbackfill inväntar kontrollen.
- [x] 26 tester godkända och bygge OK. Körande provmatch med isolerade svar: fyra sekunders kontroll → exakt ett serverkast; nekad kontroll → inget kast; nytt försök → lyckad kontroll före kastet, fem serversexor och Kast 2 synliga, inga runtimefel. Ingen riktig match ändrad; äldre appstöd och serverns spärrar oförändrade.
- [ ] Telefonprov kräver nästa appbygge; stängning av gamla klienttärningsvägen ingår inte här.

## Försiktig förstoring på stora skärmar – 24 oktober
- [x] Endast onlinetärningar över 880 px skärmhöjd förstoras cirka 5 %; mindre skärmar och tärningsmellanrum oförändrade.
- [x] Åtta simulerade telefonstorlekar med fyra långa namn och låsta tärningar: fria namn/chatt; på de stora skärmarna minst 27 px mellanrum och linjerad nederkant. Två stora bilder granskade; fem regressionstester och bygge OK. Isolerade matchsvar, inga riktiga matcher ändrade.
- [ ] Fysisk telefonkontroll kräver nästa appbygge. Den tidigare 9 px-skillnaden på 320×568 är borta: ny mätning (24 okt, efter luftfixen nere) visar 0 px mellan brickans och knapparnas nederkant; markerad bild sparad i spelskarmar_v8.

## Rätta överlappning och klippning – 24 oktober
- [x] Återskapat: aktiv namnrads skalning gick över brickan och höjdbudgeten klippte nederkant. Rättad höjdbudget, krympbara namn utan radskalning och turtext inuti kastknappen; spel/annonser oförändrade.
- [x] 39 simulerade telefonvyer (13 mått × 2–4 spelare) med långa namn och markerade tärningar: namn inom sidokolumnen, fria tärningar/chatt, linjerade nederkanter ovanför säker zon. Åtta regressionstester och bygge OK.
- [ ] Fysisk iPhone-/Android-kontroll kräver nästa appbygge; bildproven använder isolerade matchsvar, inte riktiga matcher.

## Centrera onlinetärningar och balansera knappar – 24 oktober
- [x] Flexcentrerad tärningsgrupp mellan sista namnet/chatten och brickans högerkant/skärmens säkerhetsmarginal; proportionell kastknapp, spel och annonser oförändrade.
- [x] Tretton simulerade telefonmått med fyra spelare och markerade tärningar: centrum inom 0,01 px, bricka/Hem/Ge upp linjerade och inom säker nederkant. Tolv regressionstester godkända, bygge OK. Fysiskt iPhone-/Android-prov kräver nästa appbygge.

## Rätta trånga tärningar – 24 oktober
- [x] Öka endast onlinetärningarnas faktiska 3D-mellanrum inom samma höjdbudget; namn, chatt, spelregler och annonser oförändrade.
- [x] Sex simulerade iPhone-/Android-vyer (320×568 till 440×956) bildgranskade: fem separerade tärningar, fria namn/chatt och linjerad nederkant; 12 regressionstester och bygge OK. Fysisk telefonkontroll kräver nästa appversion.

## Större onlinetärningar – 24 oktober
- [x] Större onlinetärningar med luftigare faktisk 3D-delning och reserverad namnyta/chatt; lokala spel och annonser oförändrade.
- [x] Tretton simulerade iPhone-/Android-mått verifierade med fyra spelare och låsta tärningar: linjerad nederkant, minst 12 px till namn och 8 px till chatt. Tolv tester godkända, bygge OK; fysisk telefonkontroll kräver nästa appversion.

## Hela telefonbilder och linjerad nederkant – 24 oktober
- [x] Onlinevyn anpassad endast i CSS: tolv telefonmått med simulerade safe areas ger identiska nederkanter för bricka och Hem/Ge upp, helt ovanför nederkant. Inga runtimefel; tre annonstester godkända, bygge OK. Telefonkontroll kräver nästa appbygge.
- [x] Tolv nya oskalade PNG-bilder granskade individuellt, pixelmått verifierade och sparade i spelskarmar_v2 med isolerade fyrspelarsvar; inga riktiga matcher eller spelaruppgifter ändrade.

## Onlinematcher utan banner – 24 oktober
- [x] Bannern och annonskrympningen avstängda i alla onlinematcher; spelet mot datorn behåller bannern. Små skärmar får egna mått utan annonsutrymme.
- [x] Tre annonstester godkända; bilder av 2/3/4 spelare, Snabbspel online och datorn tagna med isolerade testsvar. 320×706, 393×706 och 440×956 kontrollerade utan klippning; inga runtimefel. Native annonsdöljning och telefonprov återstår efter ny appversion.

## Högra platsens text – 24 oktober
- [x] Sidoplatserna får reserverat utrymme och långa namn förkortas; flaggor hålls samman i horisontell emoji-text. Fyra simulerade platser kontrollerade på 320/393/440 px: alla etiketter inom skärmen, inga runtimefel, 20 tester godkända och bygge OK. Ingen server-/annonsändring; telefonvisningen behöver nästa appbygge.

## Felsök väntrummet – 24 oktober
- [x] Återskapat: sparad väntplats returnerade en avslutad match och kunde fånga återinträdet. Serverrättningen 0087 släpper endast avslutade matchkopplingar; aktiva matchövergångar, andra väntplatser, spel och statistik bevaras. Gäller utan ny appversion.
- [x] 26 tester godkända, inklusive tre isolerade prov mot driftsatt SQL (avslutad koppling, ny plats, aktiv match). Körande app verifierad med isolerade svar: utgången plats → Sätt dig vid bordet → Redo, inga runtimefel; inga live-testplatser eller push skapades. Telefonens återinträde behöver bekräftas av användaren.

## Begränsa väntrumsnotiser – 23 oktober
- [x] Serverstyrd atomisk spärr: högst en väntrumsnotis per enhet var 15:e minut, oavsett väntplats/session. Undertryckta återkomstnotiser konsumeras och skickas aldrig senare. Matchnotiser, spelpåminnelser, platser och spelregler oförändrade. Migrering verifierad live och notify-waiting-room driftsatt med samma enhetsbindning.
- [x] 23 tester godkända, varav 5 isolerade prov av den driftsatta SQL-funktionen: dubbelt uttag, ny plats/session, 14:59/15:00, separata enheter/notistyper och ogiltiga mottagare. Inga riktiga platser ändrade eller push skickade. Bygge OK; riktig telefonleverans inte testad här.

## Välkomstrutans text – 23 oktober
- [x] "Matchen startar när alla är här och redo" kunde uppfattas som att fyra krävs. Rutan säger nu att minst två krävs: "Matchen startar när ni är minst två och alla har tryckt Redo." Uppdaterad på alla 40 språk.
- [x] 3 nya tester (minst två i alla 40 språk, förbjuden formulering, engelsk reserv) och 23 väntrumstester godkända; bygge OK. Rutan verifierad i körande app.

## Väntrummets in- och utgång – 23 oktober
- [x] Bekräftelse före ny väntplats, tillbaka-fråga med sitta kvar/lämna och serverkontrollerad platsindikator på startsidan; alla 40 språk. Sitta kvar återgår hem med behållen frånvarande plats; befintliga tidsregler och annonser oförändrade.
- [x] 20 tester och rent bygge. In/avbryt, kvar/återkomst, misslyckat och lyckat lämna verifierade i körande app med isolerade svar; utgången och matchstartad plats kontrollerade i tester utan riktiga spelarändringar.
- [x] "Lämna väntrummet" i väntrummet frågar först: "Vill du lämna väntrummet?" med "Ja, lämna väntrummet" och "Sitta kvar"; avbryten knapp rör platsen inte. Texterna på alla 40 språk i navigationstextmodulen.
- [x] 21 väntrumstester godkända och bygge OK. Bekräftelsen, "Sitta kvar" (kvar i rummet med redo-knappen) och bekräftat lämna (hem utan platsindikator) verifierade i körande app; en kvarvarande testplats från ett avbrutet prov togs bort ur databasen.
- [ ] Telefonprov av tillbaka/svep och sparad plats kräver nästa appbygge.

## Frivillig annons: en visning för 1 XP – 23 oktober
- [x] En SDK-bekräftad annons ger ett XP-anrop, aldrig automatisk andra annons. Avbrott/fel ger inget XP, sena/dubbla besked dedupliceras, gammal tvåannonsprogress rensas utan automatisk belöning. Servern verifierad: +1 XP, 15 s spärr, inget dagstak; ingen serverändring behövdes.
- [x] Dialogen och sex berörda texter på alla 40 språk uppdaterade. 48 tester och bygge godkända; dialog/Avbryt och en visning/en belöning verifierade i körande app utan riktiga XP-utdelningar.
- [ ] Riktig frivillig SDK-annons och XP-leverans på telefon kräver nästa appbygge. Övriga annonsvisningstider oförändrade.

## Väntrummets landsflaggor – 23 oktober
- [x] Visa befintligt offentligt spelarland vid namnet, eget land från profilen; okänt land gissas inte. Platser, redo, matchstart och annonser oförändrade. 17 tester och bygge godkända.
- [x] Riktig frasöverföring mellan svenska och koreanska vyer verifierad med simulerade platser utan live-bordsändringar: ”환영해요!” hos avsändaren och ”Välkommen!” hos mottagaren. Flaggor synliga i båda vyerna, inga runtimefel.

## Tärningar vid appbyte – 23 oktober
- [x] Förhindra upprepning av gamla turanimationer och återställ avbrutna kast med explicit cleared-state; serverkast, turregler och annonser oförändrade.
- [x] Väcka befintlig tärningsbild vid DOM/native-återkomst och undvika omstart vid vanlig storleksändring; verklig rotation behåller layoutskyddet.
- [x] 9 nya regressionstester och 53 befintliga tester godkända. Körande lokalt provspel: låst tärning, bevarad canvas vid resize, WebGL-återställning före/efter turbyte och fem synliga korrekta tärningar utan runtimefel. Bygge OK. Ingen live-onlinematch skapad.
- [ ] Tvåtelefonprov av onlinematch och native-appbyte mitt i kast, med låst tärning och vid turbyte; kräver nästa appbygge. Närvarons nätuppdateringar har lämnats oförändrade för att begränsa risken.

## Spelpåminnelser (inaktiva spelare) — klart 22 okt
- [x] Migration: play_reminders + timezone i notification_preferences, play_reminder_state, claim_play_reminder_targets (advisory lock, atomisk claim).
- [x] Edge-funktion notify-play-reminder + timcron (jobb 20, minut 2 varje timme); gamla veckopåminnelsen (jobb 12) avschemalagd.
- [x] Klient: inställning Spelpåminnelser (40 språk), tidszonssync vid varje appstart, notis-tap öppnar startsidan.
- [x] Tester: 9 nya (tidsgränser, återställning, paus efter 3, dubbelutskick) + 152 totalt gröna; provanrop med cron-hemlighet gav 200.
- [ ] Telefonprov efter nästa appversion: tidszon synkas först när spelaren öppnat nya versionen — innan dess skickas inget (avsiktligt).

## Slutkontroll 22 oktober
- [x] På uttrycklig begäran testades sista stolen med två samtidiga separata anslutningar till produktionsfunktionen och tre QA-identiteter jämte Simons ej redo-plats: exakt en fick stolen och en fick full, fyra unika platser, ingen nedräkning. QA-platser borttagna och Simons identitet/stol/redo-status jämförda före/efter utan ändring. Samtidiga redo/start-anrop ej testade i detta prov.
- [x] På Simons begäran kördes aktuella serverfunktioner med tillfälliga tabeller/funktioner i transaktioner: 16 scenarier godkända (120 s, obegränsad ensam väntan, redo/start, frånvaro, gamla notiser, räknare och enhetskontroll). Ursprunglig väntplats verifierad bevarad och noll QA-platser sparade. Samtidighet över flera anslutningar ej körd eftersom tillfälliga tabeller är anslutningslokala; live-samtidighetsprovet kräver fortsatt tomt bord. Tillfälliga kopior saknar produktionssidans triggers/RLS, vilka granskades separat.
- [x] Extra serverkontroll: live-RLS och funktionsbehörigheter verifierade; befintligt cleanup-unjoined-lobbies-jobb kör även internal_waiting_room_reconcile var femte minut, senaste fem körningar lyckade. Ingen error-logg hittad för notifications-write; boot/shutdown bevisar inte notisleverans. Alla 17 live-scenarier stoppades av spelarplatsskyddet innan QA-data skapades; bordet har en riktig väntande plats och tom notiskö.
- [x] 124 tester godkända i 22 filer. 40 språk × 459 nycklar utan luckor eller platshållarfel; språkvisning i körande app godkänd. Pratbubbla, grön Redo efter färgövergång, 3–2–1, matchöppning och datorns kast kontrollerade med isolerade testsvar utan runtimefel. Fyra faktiska serverfunktioner lästa; inga nya fel hittade. Nya live-serverprov blockerade av en väntande spelare; riktiga notiser/annonser och nativekallstart kräver två telefoner. Ingen publicering.

## Översättningskontroll 22 oktober
- [x] Väntrummets texter, tio snabbfraser och återkomstnotis översatta till alla 40 språk; 459 nycklar per språk utan luckor eller platshållarfel. 18 befintliga tester godkända, språkvisning kontrollerad i körande app på alla 40 språk utan live-platser. Notisfunktionen driftsatt; riktig leverans kräver tidigare planerat telefonprov.

## Spelväntrum
- [x] Vald utförlig välkomstruta på alla 40 språk, beständig engångsvisning per enhet. 20 tester godkända; första besök, OK, omladdning och återbesök verifierade i körande app på 393 × 706 med simulerade svar utan live-platser och utan runtimefel.
- [x] Fria platstexter, kompakt redo och notistext, närvarosymboler och tio snabbfraser vid figurerna. 18 tester godkända; riktig meddelandeöverföring mellan två webbläsare med simulerade platser och layout på 320/393 px verifierade utan att röra live-bordet.
- [x] Obegränsad ensam väntan, 120 sekunder att bli redo när sällskap finns; sittande figurer, fria namn och matchande knappar. 15 regel-/klienttester och visuell kontroll godkända.
- [x] Platstexter synkade på alla fyra stolar: samma ordning (namn vid stolsryggen, status, nedräkning ytterst), samma 8 px-avstånd och samma textstorlekar; överstolen vänder stapeln och sidostolarna använder appens normala storlekar. Mätt i testkopia på 320 och 393 px, bygget OK.
- [ ] Kör de 17 uppdaterade servertesterna när bordet är tomt; skyddet stoppade körningen eftersom en riktig spelare väntar. Ingen spelarplats rördes.
- [x] Mindre bord/stolar, förbättrade figurer och fri stol bakom ledig-plats-text; ersätt notisknapp med påminnelse och ta bort väninbjudan.
- [x] Separat knapp och fyrplatsbord, serverstyrda platser, redo och gemensam onlinematch.
- [x] Obegränsad ensam väntan och 120 sekunders redo-frist vid sällskap, befintlig femminuters serverstädning och realtidsindikator.
- [x] Återanvänd push med giltighetskontroll, deduplicering och skydd mot returannons; serverfunktion driftsatt.
- [x] Automatiska server-/regeltester och tvåspelarkontroll; ingen publicering.
- [ ] Verifiera riktiga APNs/FCM-notiser, kallstart och annonsåterkomst på två telefoner; kräver nya signerade native-byggen.

## iOS-annonser – 22 oktober
- [x] Rätta UMP-presenter före annonsinitiering med beständig sync-patch; alla tre UMP-ingångar binds före anrop utan att starta Mobile Ads.
- [x] Kassera App Open-annonser vid fyra timmar före återbruk, statuskontroll och visning; 54 tester godkända och båda patcharna körda upprepade gånger på installerad plugin. Visningstider, banner och XP-logik oförändrade.
- [ ] Kontrollera kallstart, återkomst, samtyckesändring, banner och XP på fysisk iPhone; kräver nytt Mac-bygge och telefon.

## Rättningar efter samlad granskning
- [x] Översätt bästa poäng och senaste sju dagarna på alla 40 språk; 427 nycklar per språk, inga luckor eller platshållarfel och inget kvarvarande ”best” utanför engelskan.
- [x] Svensk tidszon i periodrubriker och stabila placeringar vid exakta lika värden; Stockholm-årsskifte i annan tidszon verifierat, 201 serverplaceringar kontrollerade utan avvikelser.
- [x] Skydda avslutsloggen mot dubbla rapporter och verifiera utan historikändring; 101 tester godkända, avslutad lokal match och återöppning verifierade utan live-teststatistik.
- [ ] Telefonernas text-, datum- och loggrättningar behöver nästa appversion; placeringsrättningen gäller direkt på servern.

## Samlad granskning av 22 oktober
- [x] Kontrollera dagens statistikändringar och perioder mot aktuella serverfunktioner: 97 tester godkända; aktuella års-/månadssummor kontrollerade, 1715 matcher och placering 1 bekräftade.
- [x] Kontrollera översättningar, butikspåminnelse och skärmflöden: 40 språk × 427 nycklar, inga saknade nycklar eller felaktiga platshållare; landlistorna infällda och avhopp med oförändrade gamla siffror verifierade utan live-teststatistik.
- [x] Sammanställ verifierade resultat och kvarstående avvikelser utan att ändra tidigare statistik: ”best” oöversatt i 33 språk, flera veckorubriker säger föregående vecka i stället för rullande 7 dagar, lokal tidszon i periodrubriker, instabil placering vid exakta lika värden, möjlig dubbel analytics-rapport vid återöppnat resultat. Världsledare följer år trots äldre sparat all-time-val; periodval behöver hållas konsekvent.

## Dina siffror – framåt från 22 oktober
- [x] Avhopp påverkar inga rutor; tidigare totalsiffror lämnas orörda.
- [x] Beständiga matchnycklar och skydd mot dubbelräkning även efter fler än 300 matcher.
- [x] 19 tester godkända; avhopp → resultat → startsida verifierat med oförändrade totalsiffror, utan live-teststatistik.
- [ ] Rättningen når installerade telefoner i nästa appversion.

## Statistikgranskning 22 okt – åtgärder
- [x] 1000-matchers taket bort i års-/månadsstatistik (verifierat: spelare med 1715 matcher visar 1715 för 2026).
- [x] Veckans placering: svensk midnatt + nya spelares första matcher räknas (verifierat live på servern).
- [x] Avhopp mot datorn räknas inte längre i "Spelade" (samma som online); 3 tester godkända.
- [x] Världsledarna räknas per år på servern, matchar rubriken "Världsledare 2026".
- [ ] Avhoppsfixen är klientkod – når telefonerna först i nästa appversion.


## Veckans flitigaste – placeringsnotiser
- [x] Samma upplägg som Hall of Fame: inträde/klättring med Visa och popup vid tappad placering; 9 tester godkända, notis/Visa/popup kontrollerade i förhandsvisningen med simulerade svar utan live-testmatcher.
- [ ] Kontrollera på fysisk telefon; kräver ny appversion.

## Radera mina uppgifter
- [x] Lägg till knappen under Återställ statistik med samma färg och extra bekräftelse.
- [x] Radera egna server- och telefonuppgifter säkert utan att radera andra spelares uppgifter; verifierat med separat testspelare och 5 tester.
- [x] Förklara och visa annonsinställningar i webbförhandsvisningen utan påhittade samtycken; kontrollerat på 393 × 706.
- [ ] Kontrollera native-lagringsradering på fysisk telefon; kräver ny appversion. Serverradering, motspelarskydd och hela webbflödet verifierade.

## Sparade annonsval i Inställningar
- [x] Utred versionsvisning 1.0: fast text, inte installerad version. Säkra native-läsarens registrering och lägg till felkontroll utan samtyckesvärden.
- [ ] Bekräfta orsaken på användarens iPhone med nytt native-bygge; installerad metod och sparade värden kan inte kontrolleras här.
- [x] Läs befintliga UMP-samtycken på telefonen och visa dem separat; uppdatera efter ändringar utan att gissa utifrån annonsstatus.
- [ ] Verifiera accepterade, nekade och anpassade val efter omstart på fysisk iPhone/Android; kräver nytt native-bygge.

## Kvalitetsgranskning 19 okt – åtgärder
- [x] P1 botövertagande: tysta spelares turer spelas nu av servern (quick-match-bot play:true, distribuerad); klienten kör bara rena datorplatser.
- [x] P1 avhopp: vid serverfel återställs spelaren till matchen med felmeddelande i stället för tyst avslut.
- [x] P1 fastnat laddningsläge: efter slut på återförsök visas fel i stället för evig laddning.
- [x] P1 kaståterhämtning: hård 5 s-timeout per databasläsning så kastet aldrig hänger förbi 20 s-gränsen.
- [x] P2 belöningspar: första annonsens framsteg sparas beständigt (överlever omstart), hård 120 s-timeout per annons, XP-anropet försöks 3 gånger vid serverfel.
- [ ] P0 kvar: stäng klienttärningsvägen (client_dice) och slå på REQUIRE_DEVICE när gamla appversioner fasats ut.
- [ ] Testa botövertagande med två fysiska enheter i snabbspel.
- 59 tester godkända, bygge OK efter alla ändringar.

## Samlad annonskontroll
- [x] Kontrollera kedjan med två annonser, belöning, avbrott, bannerformat och startannons: 38 tester godkända; serverns belöning bekräftad till +1 XP, 15 s cooldown, inget dagstak. Ingen bekräftad normalflödesbugg hittad.
- [x] Kontrollera informationsrutan och Avbryt i den körande appen utan att ge test-XP eller skapa matcher; inga runtimefel.
- [ ] Verifiera riktiga annonser och sparat XP i ny iPhone-/Android-version; blockerad av att native-annonser inte kan visas här.
- [ ] Verifiera Android-releasekontrollen efter native-bygge; här saknas genererad Android-app, så installationskontrollen kan inte slutföras.
- Observerat: första annonsens framsteg sparas bara under pågående appsession; en fullständig appomstart nollställer det. Servern verifierar enhet och cooldown men inte AdMob-kvitton; två visningar kontrolleras i klienten, inte med serververifierade annonskvitton.

## Dubbla frivilliga annonser
- [x] Två bekräftat slutförda videoannonser ger totalt 1 XP i den nya appen; information före start och skydd mot dubbelbelöning.
- [x] 37 tester godkända för annonser, avbrott, sena besked och belöning; informationsrutan kontrollerad på mobil i förhandsvisningen.
- [ ] Kontrollera båda riktiga annonserna och sparat XP på fysisk iPhone och Android; kräver ny appversion. Äldre appar behåller tidigare belöningsflöde.

## Sökskärmens annons
- [x] Flytta sökstatus och Avbryt uppåt; placera native Medium Rectangle 300 × 250 nedanför med samma plattforms-ID:n.
- [x] Testa formatbyte (33 annonstester) och små skärmar/safe areas (320 × 568, 375 × 667, 393 × 706); Avbryt kontrollerad utan riktig match.
- [ ] Kontrollera native-annonsens placering på fysisk iPhone och Android; kräver nytt native-bygge, särskilt Androids navigationsfält.

- [x] Utan internet: direkt datormatch (ingen 10 s väntan)
- [x] Datorikon vid datorspelare i onlinematcher
- [x] "Lägg till vän" efter onlinematch; främlingar hamnar inte automatiskt i vänlistan
- [x] Online 3–4 spelare, tomma platser fylls med datorn

## Vängodkännande
- [x] Visa bara serverbekräftade accepterade vänner och deras statistik, även efter gamla sparade medspelare.
- [x] Kontrollera avbrytande av väntande vänförfrågningar och testa flödet (automatiska tester och simulerat sidflöde; riktig telefon återstår).

## Mina tärningar i Inställningar
- [x] Samla köpta tärningar, firanden och ramar i Mina tärningar; behåll butiken på startsidan.
- [x] Kontrollera att bara ägda val visas och kan användas från Inställningar (3 tester och simulerat iPhone-flöde; fysisk telefon återstår).

## Bannerkontroll
- [x] Felsök utebliven iPhone-banner: återvisningsfel återskapat och rättat (31 tester); orsaken på telefonen är ännu inte bevisad.
- [x] Registrera SDK-besked separat från appens visa/dölj-kommandon.
- [x] Testa återvisning efter laddningsfel och snabba sidbyten automatiskt (31 annonstester godkända).
- [ ] Testa första/nästa match, bakgrund och snabbsök på fysisk telefon (kräver nytt native-bygge).

## Mindre luft ovanför onlinespelet – 24 oktober
- [x] Placera matchkoden utan extra flödesmarginal, behåll säker zon och minska avståndet till brickan.
- [x] Alla 18 simulerade telefonmått kontrollerade: fria namn/tärningar/chatt och synlig nederkant; iPhone 15 överkant minskad från 94,5 till 79 px. Bygge OK; fysisk telefon kräver nytt appbygge.

## iPad – alla sidor
- [x] Anpassa sidbredder, dialoger, butik och väntrum för stående och liggande iPad utan att ändra telefonlayout.
- [x] Förstora protokoll, tärningar och knappar i lokala och online-matcher; bevara matchtillstånd vid rotation.
- [x] Kontrollera Mini/Air/Pro stående/liggande och iPhone: sidbilder, lokalt poängval, simulerad fyrspelar-onlineplan med fria namn/tärningar/chatt/knappar, resultat, butik och Mina tärningar. Rotationsprov bevarade registrerad poäng; 11 relevanta tester godkända, inga runtimefel i online-/rotationsprov. Bygge OK.
- [ ] Kontrollera på fysisk iPad efter nytt appbygge; native-annonser och verkliga safe areas kan inte verifieras här.
- [x] Onlinetärningar: motståndarens sparade tärningar stilla från kaststart; misslyckat kast landar på bekräftat läge; servergräns 3 → 8 s. Telefonprov i nästa appversion återstår.
- [x] Tärningar 15 nov kväll: gammalt svar kan inte ersätta nytt kast, gamla läsningar/låsväntan släpps efter matchbyte, omsänt kast kan inte förbruka två kast (server), avbruten animation räknas inte som landning, rotation/grafikåterställning ger inget nytt inkast, låg bildfrekvens ritar klart landningen. Kräver ny appversion + telefonprov.

## RPC-fördröjning 12,5 s – diagnostik v3 (21 nov)
- [x] timing_version 3 skiljer huvuden, svarskropp, nätfel, tidsgräns och färdigt resultat; HTTP-status, serverns Date-huvud, nätbyten; tak 2/försök och 40/session.
- [x] Gatewayns sb-request-id är dold för appen (CORS); läses om den blir exponerad.
- [ ] Verifiera i nästa signerade iOS-/Androidbygge (kräver nytt bygge).

## Datorns beslut – 26 november
- [x] Beräkna sista kastet exakt, tillåt delade fyrtal och väg kåk mot säker bonus.
- [x] 65 tester godkända, inklusive 50 fullständiga datormatcher; samma 100 simuleringsfrön gav snitt 240,78 mot 227,49 och bonus 78 mot 58. Inga suboptimala sista kast med en ruta kvar; alla 12 gamla felval och båda bonusfallen återprovade. Synligt bonusval sparat och visat på spelbrickan utan spelarstatistik.

## Google Play-notis bort – 30 november
- [x] Rutan "Nu finns Mr.B. Yatzy för Android" borttagen från startsidan; övriga rutor (Snabbspel online, tärningsbutiken, betygsätt, notisfrågan) och butikslänkarna är orörda.
