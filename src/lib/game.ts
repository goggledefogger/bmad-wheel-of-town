export const VOWELS = new Set(["A","E","I","O","U"]);
export const COST_BUY_VOWEL = 250;
export const WHEEL: (number|"BANKRUPT"|"LOSE_TURN")[] = [
  500,500,600,600,700,800,900,2500,"BANKRUPT","LOSE_TURN"
];
export function normalizePhrase(phrase: string) {
  return phrase.toUpperCase().replace(/[^A-Z ]/g, "");
}
export function maskPhrase(phrase: string, revealed: Set<string>) {
  return normalizePhrase(phrase).split("").map((ch)=>
    ch === " " ? " " : (revealed.has(ch) ? ch : "_")
  ).join("");
}
export function spinWheel() {
  const idx = Math.floor(Math.random() * WHEEL.length);
  return WHEEL[idx];
}
export function countOccurrences(phrase: string, letter: string) {
  const P = normalizePhrase(phrase);
  const L = letter.toUpperCase();
  return [...P].reduce((acc, ch) => acc + (ch === L ? 1 : 0), 0);
}
