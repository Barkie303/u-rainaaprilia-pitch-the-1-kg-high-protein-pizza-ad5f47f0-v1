// Pitch entry: writes the validated text to the harness output path.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 600;
const OUTPUT_FILENAME = "entry.txt";

// Ingredient plan for one whole pizza: weights sum to exactly 1,000 g, split into 8 slices of 125 g each.
const INGREDIENTS = [
  { name: "bread flour", grams: 260, protein: 33 },
  { name: "0% Greek yogurt", grams: 130, protein: 13 },
  { name: "whey isolate", grams: 30, protein: 24 },
  { name: "tomato sauce", grams: 120, protein: 2 },
  { name: "low-fat mozzarella", grams: 180, protein: 43 },
  { name: "chicken breast", grams: 200, protein: 62 },
  { name: "turkey pepperoni", grams: 50, protein: 14 },
  { name: "parmesan", grams: 30, protein: 11 },
] as const;

const SLICES = 8;

function totalGrams(): number {
  return INGREDIENTS.reduce((sum, item) => sum + item.grams, 0);
}

function totalProtein(): number {
  return INGREDIENTS.reduce((sum, item) => sum + item.protein, 0);
}

const ENTRY_TEXT =
  "Bake this 1 kg high-protein pizza tonight: mix 260g bread flour, 130g 0% Greek yogurt and 30g whey isolate (70g protein) into a tangy, chewy dough that blisters crisp. Top with 120g tomato sauce, 180g low-fat mozzarella (43g), 200g shredded chicken breast (62g), 50g turkey pepperoni (14g) and 30g parmesan (11g) — exactly 1,000g and about 202g protein, 25g per slice. Roll it on a floured tray, bake 13 minutes at 250°C until the cheese bubbles and pepperoni edges curl. Two slices give you 50g protein that actually tastes like pizza night, and the rest meal-preps tomorrow's lunch.";

function charCount(text: string): number {
  return Array.from(text).length;
}

function validate(text: string): void {
  const count = charCount(text);
  if (count < GATE_MIN_CHARS || count > GATE_MAX_CHARS) {
    throw new Error(`entry length ${count} outside gate ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (totalGrams() !== 1000) {
    throw new Error(`ingredient weights sum to ${totalGrams()}g, expected 1000g`);
  }
  const perSlice = Math.round(totalProtein() / SLICES);
  if (!text.includes(`${totalProtein()}g protein`) || !text.includes(`${perSlice}g per slice`)) {
    throw new Error("pitch protein totals do not match the ingredient plan");
  }
}

function main(): void {
  validate(ENTRY_TEXT);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, OUTPUT_FILENAME);
  writeFileSync(outPath, ENTRY_TEXT, "utf8");
  console.log(`wrote ${outPath} (${charCount(ENTRY_TEXT)} chars, ${totalProtein()}g protein, ${totalGrams()}g total)`);
}

main();
