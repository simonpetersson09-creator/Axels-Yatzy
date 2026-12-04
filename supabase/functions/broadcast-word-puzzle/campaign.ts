export const CAMPAIGN = 'word_puzzle_20261204';
export function deliveryEvent(deviceId: string, platform: string, accepted: boolean) {
  return {event_name:'broadcast_notification_sent',device_id:deviceId,platform:'server',metadata:{campaign:CAMPAIGN,accepted,recipient_platform:platform}};
}
export interface Target { device_id: string; token: string; platform: string; enabled: boolean }
export interface Preference { device_id: string; play_reminders: boolean; lang: string | null }
export function recipients(tokens: Target[], prefs: Preference[]) {
  const preferences = new Map(prefs.map(p => [p.device_id, p]));
  const seen = new Set<string>();
  return tokens.filter(t => {
    if (seen.has(t.device_id)) return false;
    seen.add(t.device_id);
    return t.enabled && ['ios', 'android'].includes(t.platform) && preferences.get(t.device_id)?.play_reminders === true;
  }).map(t => ({ ...t, lang: preferences.get(t.device_id)?.lang }));
}
const N = 'Mr.B. Word puzzle';
const COPY: Record<string, [string, string]> = {
  sv: ['Tack för att du spelar 💛', `Nu har vi släppt ${N}, ett nytt ordspel från oss. Finns gratis i App Store och Google Play.`],
  en: ['Thanks for playing 💛', `We've just released ${N}, a new word game from us. Free on the App Store and Google Play.`],
  da: ['Tak fordi du spiller 💛', `Nu har vi udgivet ${N}, et nyt ordspil fra os. Gratis i App Store og Google Play.`],
  no: ['Takk for at du spiller 💛', `Nå har vi lansert ${N}, et nytt ordspill fra oss. Gratis i App Store og Google Play.`],
  fi: ['Kiitos että pelaat 💛', `Julkaisimme juuri ${N} -sanapelin. Ilmainen App Storessa ja Google Playssa.`],
  de: ['Danke fürs Spielen 💛', `Wir haben ${N} veröffentlicht, unser neues Wortspiel. Kostenlos im App Store und bei Google Play.`],
  nl: ['Bedankt voor het spelen 💛', `We hebben ${N} uitgebracht, een nieuw woordspel van ons. Gratis in de App Store en Google Play.`],
  fr: ['Merci de jouer 💛', `Nous venons de lancer ${N}, notre nouveau jeu de mots. Gratuit sur l’App Store et Google Play.`],
  es: ['Gracias por jugar 💛', `Hemos lanzado ${N}, nuestro nuevo juego de palabras. Gratis en App Store y Google Play.`],
  ca: ['Gràcies per jugar 💛', `Hem llançat ${N}, el nostre nou joc de paraules. Gratis a l’App Store i Google Play.`],
  it: ['Grazie per giocare 💛', `Abbiamo lanciato ${N}, il nostro nuovo gioco di parole. Gratis su App Store e Google Play.`],
  pt: ['Obrigado por jogares 💛', `Lançámos ${N}, o nosso novo jogo de palavras. Grátis na App Store e no Google Play.`],
  ptBR: ['Obrigado por jogar 💛', `Lançamos ${N}, nosso novo jogo de palavras. Grátis na App Store e no Google Play.`],
  pl: ['Dziękujemy za grę 💛', `Wydaliśmy ${N}, naszą nową grę słowną. Za darmo w App Store i Google Play.`],
  cs: ['Díky, že hraješ 💛', `Vydali jsme ${N}, naši novou slovní hru. Zdarma v App Store a Google Play.`],
  sk: ['Vďaka, že hráš 💛', `Vydali sme ${N}, našu novú slovnú hru. Zadarmo v App Store a Google Play.`],
  sl: ['Hvala, ker igraš 💛', `Izdali smo ${N}, našo novo besedno igro. Brezplačno v App Store in Google Play.`],
  hr: ['Hvala što igraš 💛', `Objavili smo ${N}, našu novu igru riječi. Besplatno na App Storeu i Google Playu.`],
  hu: ['Köszönjük, hogy játszol 💛', `Megjelent a ${N}, az új szójátékunk. Ingyenes az App Store-ban és a Google Playen.`],
  ro: ['Mulțumim că joci 💛', `Am lansat ${N}, noul nostru joc de cuvinte. Gratuit în App Store și Google Play.`],
  ru: ['Спасибо, что играете 💛', `Мы выпустили ${N} — нашу новую игру в слова. Бесплатно в App Store и Google Play.`],
  uk: ['Дякуємо, що граєте 💛', `Ми випустили ${N} — нашу нову гру в слова. Безкоштовно в App Store і Google Play.`],
  el: ['Ευχαριστούμε που παίζεις 💛', `Κυκλοφορήσαμε το ${N}, το νέο μας παιχνίδι λέξεων. Δωρεάν στο App Store και στο Google Play.`],
  tr: ['Oynadığın için teşekkürler 💛', `Yeni kelime oyunumuz ${N} çıktı. App Store ve Google Play’de ücretsiz.`],
  ja: ['遊んでくれてありがとう 💛', `新しい言葉ゲーム「${N}」をリリースしました。App StoreとGoogle Playで無料です。`],
  ko: ['플레이해 주셔서 감사해요 💛', `새로운 단어 게임 ${N}을 출시했어요. App Store와 Google Play에서 무료예요.`],
  hi: ['खेलने के लिए धन्यवाद 💛', `हमने अपना नया शब्द खेल ${N} लॉन्च किया है। App Store और Google Play पर मुफ़्त।`],
  bn: ['খেলার জন্য ধন্যবাদ 💛', `আমরা আমাদের নতুন শব্দের খেলা ${N} প্রকাশ করেছি। App Store ও Google Play-তে বিনামূল্যে।`],
  ta: ['விளையாடியதற்கு நன்றி 💛', `எங்கள் புதிய சொல் விளையாட்டு ${N} வெளியாகிவிட்டது. App Store மற்றும் Google Play-இல் இலவசம்.`],
  te: ['ఆడుతున్నందుకు ధన్యవాదాలు 💛', `మా కొత్త పద ఆట ${N} విడుదలైంది. App Store మరియు Google Playలో ఉచితం.`],
  kn: ['ಆಡುತ್ತಿರುವುದಕ್ಕೆ ಧನ್ಯವಾದಗಳು 💛', `ನಮ್ಮ ಹೊಸ ಪದ ಆಟ ${N} ಬಿಡುಗಡೆಯಾಗಿದೆ. App Store ಮತ್ತು Google Playನಲ್ಲಿ ಉಚಿತ.`],
  ml: ['കളിക്കുന്നതിന് നന്ദി 💛', `ഞങ്ങളുടെ പുതിയ വാക്ക് ഗെയിം ${N} പുറത്തിറങ്ങി. App Store-ലും Google Play-ലും സൗജന്യം.`],
  mr: ['खेळल्याबद्दल धन्यवाद 💛', `आमचा नवीन शब्दखेळ ${N} आला आहे. App Store आणि Google Play वर मोफत.`],
  gu: ['રમવા બદલ આભાર 💛', `અમારી નવી શબ્દ રમત ${N} રજૂ થઈ છે. App Store અને Google Play પર મફત.`],
  pa: ['ਖੇਡਣ ਲਈ ਧੰਨਵਾਦ 💛', `ਸਾਡੀ ਨਵੀਂ ਸ਼ਬਦ ਖੇਡ ${N} ਆ ਗਈ ਹੈ। App Store ਅਤੇ Google Play 'ਤੇ ਮੁਫ਼ਤ।`],
  or: ['ଖେଳିଥିବାରୁ ଧନ୍ୟବାଦ 💛', `ଆମର ନୂଆ ଶବ୍ଦ ଖେଳ ${N} ଆସିଗଲା। App Store ଓ Google Playରେ ମାଗଣା।`],
  id: ['Terima kasih sudah bermain 💛', `Kami merilis ${N}, game kata baru dari kami. Gratis di App Store dan Google Play.`],
  ms: ['Terima kasih kerana bermain 💛', `Kami telah melancarkan ${N}, permainan perkataan baharu kami. Percuma di App Store dan Google Play.`],
  vi: ['Cảm ơn bạn đã chơi 💛', `Chúng tôi vừa ra mắt ${N}, trò chơi chữ mới. Miễn phí trên App Store và Google Play.`],
  th: ['ขอบคุณที่เล่นกับเรา 💛', `เราเปิดตัว ${N} เกมคำศัพท์ใหม่ของเราแล้ว ฟรีบน App Store และ Google Play`],
};
export function campaignText(lang: string | null | undefined) {
  const key = (lang ?? '').trim();
  const [title, body] = COPY[key] ?? COPY[key.slice(0, 2)] ?? COPY.en;
  return { title, body };
}
