# Spelarkort: inkludera datormatcher

- **Snittpoäng** och **Bästa** ska omfatta både färdiga matcher mot datorn och färdiga onlinematcher.
- **Matcher** och **Vinster online** behåller sin nuvarande betydelse; avhopp och matcher utan dator motståndare räknas inte in.
- Äldre sparade datorresultat tas med och återförsök av samma resultat räknas bara en gång.
- Spelarkortet i en onlinematch hämtar nya siffror när det öppnas och när matchen avslutas.

## Tekniskt
- Uppdatera befintliga statistikfunktioner i en databasmigration; inga nya tabeller eller ändrade behörigheter.
- Lägg till SQL-tester för dator + online, dubbletter, avhopp och arkiverade onlinematcher samt ett gränssnittstest för uppdatering av kortet.
- Kontrollera Lillers nya sammanslagna värden och kör relevanta tester och byggkontroll.
