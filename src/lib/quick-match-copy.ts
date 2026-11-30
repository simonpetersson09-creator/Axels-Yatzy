import type { Language } from './profile';

type Copy = { online: string; computer: string; search: string; start: string };
const COPY: Record<Language, [string, string, string, string]> = {
  sv: ['Dator/Online', 'Dator', 'Sök spelare', 'Starta match'],
  en: ['Computer/Online', 'Computer', 'Find players', 'Start match'],
  no: ['Data/Online', 'Data', 'Søk spillere', 'Start kamp'],
  da: ['Computer/Online', 'Computer', 'Find spillere', 'Start kamp'],
  fi: ['Tietokone/Verkossa', 'Tietokone', 'Etsi pelaajia', 'Aloita peli'],
  es: ['Ordenador/En línea', 'Ordenador', 'Buscar jugadores', 'Iniciar partida'],
  fr: ['Ordinateur/En ligne', 'Ordinateur', 'Chercher des joueurs', 'Lancer la partie'],
  it: ['Computer/Online', 'Computer', 'Cerca giocatori', 'Inizia partita'],
  de: ['Computer/Online', 'Computer', 'Spieler suchen', 'Spiel starten'],
  nl: ['Computer/Online', 'Computer', 'Spelers zoeken', 'Start spel'],
  ca: ['Ordinador/En línia', 'Ordinador', 'Cerca jugadors', 'Comença la partida'],
  ro: ['Calculator/Online', 'Calculator', 'Caută jucători', 'Începe partida'],
  tr: ['Bilgisayar/Çevrimiçi', 'Bilgisayar', 'Oyuncu ara', 'Oyunu başlat'],
  pl: ['Komputer/Online', 'Komputer', 'Szukaj graczy', 'Rozpocznij grę'],
  cs: ['Počítač/Online', 'Počítač', 'Hledat hráče', 'Začít hru'],
  sk: ['Počítač/Online', 'Počítač', 'Hľadať hráčov', 'Začať hru'],
  sl: ['Računalnik/Na spletu', 'Računalnik', 'Poišči igralce', 'Začni igro'],
  hr: ['Računalo/Online', 'Računalo', 'Traži igrače', 'Započni igru'],
  hu: ['Számítógép/Online', 'Számítógép', 'Játékosok keresése', 'Játék indítása'],
  pt: ['Computador/Online', 'Computador', 'Procurar jogadores', 'Iniciar partida'],
  'pt-BR': ['Computador/Online', 'Computador', 'Buscar jogadores', 'Iniciar partida'],
  id: ['Komputer/Online', 'Komputer', 'Cari pemain', 'Mulai permainan'],
  ms: ['Komputer/Dalam talian', 'Komputer', 'Cari pemain', 'Mulakan permainan'],
  vi: ['Máy tính/Trực tuyến', 'Máy tính', 'Tìm người chơi', 'Bắt đầu trận'],
  el: ['Υπολογιστής/Online', 'Υπολογιστής', 'Εύρεση παικτών', 'Έναρξη παιχνιδιού'],
  ru: ['Компьютер/Онлайн', 'Компьютер', 'Найти игроков', 'Начать игру'],
  uk: ['Комп’ютер/Онлайн', 'Комп’ютер', 'Знайти гравців', 'Почати гру'],
  ja: ['コンピューター/オンライン', 'コンピューター', 'プレイヤーを探す', '対戦開始'],
  ko: ['컴퓨터/온라인', '컴퓨터', '플레이어 찾기', '게임 시작'],
  th: ['คอมพิวเตอร์/ออนไลน์', 'คอมพิวเตอร์', 'ค้นหาผู้เล่น', 'เริ่มเกม'],
  hi: ['कंप्यूटर/ऑनलाइन', 'कंप्यूटर', 'खिलाड़ी खोजें', 'खेल शुरू करें'],
  bn: ['কম্পিউটার/অনলাইন', 'কম্পিউটার', 'খেলোয়াড় খুঁজুন', 'খেলা শুরু করুন'],
  gu: ['કમ્પ્યુટર/ઓનલાઇન', 'કમ્પ્યુટર', 'ખેલાડીઓ શોધો', 'રમત શરૂ કરો'],
  kn: ['ಕಂಪ್ಯೂಟರ್/ಆನ್‌ಲೈನ್', 'ಕಂಪ್ಯೂಟರ್', 'ಆಟಗಾರರನ್ನು ಹುಡುಕಿ', 'ಆಟ ಪ್ರಾರಂಭಿಸಿ'],
  ml: ['കമ്പ്യൂട്ടർ/ഓൺലൈൻ', 'കമ്പ്യൂട്ടർ', 'കളിക്കാരെ കണ്ടെത്തുക', 'കളി തുടങ്ങുക'],
  mr: ['कंप्यूटर/ऑनलाइन', 'कंप्यूटर', 'खेळाडू शोधा', 'खेळ सुरू करा'],
  or: ['କମ୍ପ୍ୟୁଟର/ଅନଲାଇନ', 'କମ୍ପ୍ୟୁଟର', 'ଖେଳାଳି ଖୋଜନ୍ତୁ', 'ଖେଳ ଆରମ୍ଭ କରନ୍ତୁ'],
  pa: ['ਕੰਪਿਊਟਰ/ਆਨਲਾਈਨ', 'ਕੰਪਿਊਟਰ', 'ਖਿਡਾਰੀ ਲੱਭੋ', 'ਖੇਡ ਸ਼ੁਰੂ ਕਰੋ'],
  ta: ['கணினி/ஆன்லைன்', 'கணினி', 'வீரர்களைத் தேடு', 'ஆட்டத்தைத் தொடங்கு'],
  te: ['కంప్యూటర్/ఆన్‌లైన్', 'కంప్యూటర్', 'ఆటగాళ్లను వెతకండి', 'ఆట ప్రారంభించండి'],
};

export function quickMatchCopy(lang: Language): Copy {
  const [online, computer, search, start] = COPY[lang];
  return { online, computer, search, start };
}