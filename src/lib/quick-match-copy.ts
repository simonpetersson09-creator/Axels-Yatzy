import type { Language } from './profile';

type Copy = { online: string; computer: string; search: string; start: string };
const COPY: Record<Language, [string, string, string, string]> = {
  sv: ['Online', 'Dator', 'Sök spelare', 'Starta match'],
  en: ['Online', 'Computer', 'Find players', 'Start match'],
  no: ['Online', 'Data', 'Søk spillere', 'Start kamp'],
  da: ['Online', 'Computer', 'Find spillere', 'Start kamp'],
  fi: ['Verkossa', 'Tietokone', 'Etsi pelaajia', 'Aloita peli'],
  es: ['En línea', 'Ordenador', 'Buscar jugadores', 'Iniciar partida'],
  fr: ['En ligne', 'Ordinateur', 'Chercher des joueurs', 'Lancer la partie'],
  it: ['Online', 'Computer', 'Cerca giocatori', 'Inizia partita'],
  de: ['Online', 'Computer', 'Spieler suchen', 'Spiel starten'],
  nl: ['Online', 'Computer', 'Spelers zoeken', 'Start spel'],
  ca: ['En línia', 'Ordinador', 'Cerca jugadors', 'Comença la partida'],
  ro: ['Online', 'Calculator', 'Caută jucători', 'Începe partida'],
  tr: ['Çevrimiçi', 'Bilgisayar', 'Oyuncu ara', 'Oyunu başlat'],
  pl: ['Online', 'Komputer', 'Szukaj graczy', 'Rozpocznij grę'],
  cs: ['Online', 'Počítač', 'Hledat hráče', 'Začít hru'],
  sk: ['Online', 'Počítač', 'Hľadať hráčov', 'Začať hru'],
  sl: ['Na spletu', 'Računalnik', 'Poišči igralce', 'Začni igro'],
  hr: ['Online', 'Računalo', 'Traži igrače', 'Započni igru'],
  hu: ['Online', 'Számítógép', 'Játékosok keresése', 'Játék indítása'],
  pt: ['Online', 'Computador', 'Procurar jogadores', 'Iniciar partida'],
  'pt-BR': ['Online', 'Computador', 'Buscar jogadores', 'Iniciar partida'],
  id: ['Online', 'Komputer', 'Cari pemain', 'Mulai permainan'],
  ms: ['Dalam talian', 'Komputer', 'Cari pemain', 'Mulakan permainan'],
  vi: ['Trực tuyến', 'Máy tính', 'Tìm người chơi', 'Bắt đầu trận'],
  el: ['Online', 'Υπολογιστής', 'Εύρεση παικτών', 'Έναρξη παιχνιδιού'],
  ru: ['Онлайн', 'Компьютер', 'Найти игроков', 'Начать игру'],
  uk: ['Онлайн', 'Комп’ютер', 'Знайти гравців', 'Почати гру'],
  ja: ['オンライン', 'コンピューター', 'プレイヤーを探す', '対戦開始'],
  ko: ['온라인', '컴퓨터', '플레이어 찾기', '게임 시작'],
  th: ['ออนไลน์', 'คอมพิวเตอร์', 'ค้นหาผู้เล่น', 'เริ่มเกม'],
  hi: ['ऑनलाइन', 'कंप्यूटर', 'खिलाड़ी खोजें', 'खेल शुरू करें'],
  bn: ['অনলাইন', 'কম্পিউটার', 'খেলোয়াড় খুঁজুন', 'খেলা শুরু করুন'],
  gu: ['ઓનલાઇન', 'કમ્પ્યુટર', 'ખેલાડીઓ શોધો', 'રમત શરૂ કરો'],
  kn: ['ಆನ್‌ಲೈನ್', 'ಕಂಪ್ಯೂಟರ್', 'ಆಟಗಾರರನ್ನು ಹುಡುಕಿ', 'ಆಟ ಪ್ರಾರಂಭಿಸಿ'],
  ml: ['ഓൺലൈൻ', 'കമ്പ്യൂട്ടർ', 'കളിക്കാരെ കണ്ടെത്തുക', 'കളി തുടങ്ങുക'],
  mr: ['ऑनलाइन', 'कंप्यूटर', 'खेळाडू शोधा', 'खेळ सुरू करा'],
  or: ['ଅନଲାଇନ', 'କମ୍ପ୍ୟୁଟର', 'ଖେଳାଳି ଖୋଜନ୍ତୁ', 'ଖେଳ ଆରମ୍ଭ କରନ୍ତୁ'],
  pa: ['ਆਨਲਾਈਨ', 'ਕੰਪਿਊਟਰ', 'ਖਿਡਾਰੀ ਲੱਭੋ', 'ਖੇਡ ਸ਼ੁਰੂ ਕਰੋ'],
  ta: ['ஆன்லைன்', 'கணினி', 'வீரர்களைத் தேடு', 'ஆட்டத்தைத் தொடங்கு'],
  te: ['ఆన్‌లైన్', 'కంప్యూటర్', 'ఆటగాళ్లను వెతకండి', 'ఆట ప్రారంభించండి'],
};

export function quickMatchCopy(lang: Language): Copy {
  const [online, computer, search, start] = COPY[lang];
  return { online, computer, search, start };
}