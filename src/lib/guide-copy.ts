// Yatzy guide copy. Swedish and English are written; other languages fall back to English.
export type GuideSection = { title: string; items: string[] };
export type GuideCopy = { button: string; title: string; intro: string; sections: GuideSection[] };

const sv: GuideCopy = {
  button: 'Guide',
  title: 'Guide till Yatzy',
  intro: 'Yatzy spelas med fem tärningar. Målet är att få så många poäng som möjligt genom att fylla i alla 15 rader på poängkortet.',
  sections: [
    { title: 'Så går en tur till', items: [
      'Tryck på Kasta för att slå alla fem tärningarna.',
      'Tryck på de tärningar du vill spara – de låses och följer inte med i nästa kast.',
      'Du får kasta högst tre gånger per tur.',
      'Välj sedan en rad på poängkortet. Varje rad kan bara användas en gång.',
      'Passar ingen rad måste du stryka en – den ger 0 poäng.',
    ]},
    { title: 'Övre delen', items: [
      'Ettor till sexor: summan av tärningarna med just det värdet.',
      'Bonus: når du 63 poäng eller mer i övre delen får du 50 extra poäng.',
      'Tips: tre av varje (t.ex. tre femmor) räcker precis till bonusen.',
    ]},
    { title: 'Undre delen', items: [
      'Ett par: två lika – summan av paret.',
      'Två par: två olika par – summan av båda.',
      'Tretal: tre lika – summan av de tre.',
      'Fyrtal: fyra lika – summan av de fyra.',
      'Liten stege: 1-2-3-4-5 ger 15 poäng.',
      'Stor stege: 2-3-4-5-6 ger 20 poäng.',
      'Kåk: ett tretal och ett par – summan av alla fem.',
      'Chans: vilka tärningar som helst – summan av alla fem.',
      'Yatzy: fem lika ger 50 poäng.',
    ]},
    { title: 'Spellägen', items: [
      'Snabbspel – Dator: spela direkt mot 1–3 datorspelare.',
      'Snabbspel – Dator/Online: möt andra spelare. Saknas någon fyller datorn tomma platser.',
      'Vänner: bjud in en vän och spela i egen takt. Ingen tur hoppas över automatiskt.',
    ]},
    { title: 'Tips', items: [
      'Satsa tidigt på bonusen – 50 poäng avgör ofta matchen.',
      'Spara Chans till en tur som gått dåligt.',
      'Stryk hellre Ettor eller Yatzy sent i matchen än en rad som ger många poäng.',
    ]},
  ],
};

const en: GuideCopy = {
  button: 'Guide',
  title: 'Yatzy guide',
  intro: 'Yatzy is played with five dice. The goal is to score as many points as possible by filling in all 15 rows on the score card.',
  sections: [
    { title: 'How a turn works', items: [
      'Tap Roll to roll all five dice.',
      'Tap the dice you want to keep – they lock and stay out of the next roll.',
      'You can roll at most three times per turn.',
      'Then pick a row on the score card. Each row can only be used once.',
      'If no row fits, you must cross one out – it scores 0.',
    ]},
    { title: 'Upper section', items: [
      'Ones to Sixes: the sum of the dice showing that value.',
      'Bonus: reach 63 points or more in the upper section for 50 extra points.',
      'Tip: three of each (e.g. three fives) is exactly enough for the bonus.',
    ]},
    { title: 'Lower section', items: [
      'One pair: two alike – sum of the pair.',
      'Two pairs: two different pairs – sum of both.',
      'Three of a kind: sum of the three.',
      'Four of a kind: sum of the four.',
      'Small straight: 1-2-3-4-5 scores 15.',
      'Large straight: 2-3-4-5-6 scores 20.',
      'Full house: three of a kind plus a pair – sum of all five.',
      'Chance: any dice – sum of all five.',
      'Yatzy: five alike scores 50.',
    ]},
    { title: 'Game modes', items: [
      'Quick match – Computer: play right away against 1–3 computer players.',
      'Quick match – Computer/Online: meet other players. The computer fills empty seats.',
      'Friends: invite a friend and play at your own pace. No turn is skipped automatically.',
    ]},
    { title: 'Tips', items: [
      'Go for the bonus early – 50 points often decides the match.',
      'Save Chance for a turn that went badly.',
      'Late in the match, cross out Ones or Yatzy rather than a high-scoring row.',
    ]},
  ],
};

export function getGuideCopy(lang: string): GuideCopy {
  return lang === 'sv' ? sv : en;
}
