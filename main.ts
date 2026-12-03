// makefun-fridge-raid — entry for "Fridge Raid Breakfast: The $5 Student Recipe Contest".
// Writes a complete 10-minute, high-protein student breakfast recipe to
// /output/entry.txt. The dish is Fridge-Raid Oat Cakes: oats + eggs + yogurt
// whisked in a mug, pan-fried as little cakes, frozen veg on the side — one
// pan, one mug, every ingredient from a basic student fridge, protein
// counted honestly from the amounts (eggs 12g + oats 5g + yogurt 5g).
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const CHAR_LIMIT = 1000;

const TITLE = "FRIDGE-RAID OAT CAKES";
const HOOK =
  "The 10-minute breakfast that eats like a treat and works like a gym meal.";

const NEEDS = [
  "2 eggs",
  "40g rolled oats",
  "100g plain yogurt",
  "a pinch of salt",
  "a knob of butter or a drizzle of oil",
  "a handful of frozen mixed veg",
];

const STEPS = [
  "Whisk the eggs, oats, 3 tbsp of the yogurt and the salt in a mug; rest 2 minutes so the oats soften.",
  "Melt the butter in a pan over medium heat. Spoon in 3 small cakes.",
  "Fry 2 minutes a side until golden and set — flip once, gently.",
  "While they cook, microwave the frozen veg 2 minutes with a pinch of salt.",
  "Stack the cakes, spoon the rest of the yogurt on top, veg on the side, and eat while hot.",
];

// Protein per ingredient, in grams, so the footer's figure is computed
// from the same amounts the recipe lists — never a made-up number.
const PROTEIN_G: Record<string, number> = { eggs: 12, oats: 5, yogurt: 5 };

function proteinTotal(): number {
  return Object.values(PROTEIN_G).reduce((sum, g) => sum + g, 0);
}

const FOOTER =
  `Protein: about ${proteinTotal()}g per serving (eggs 12g, oats 5g, yogurt 5g). Cost: under £1. ` +
  "One pan, one mug, ten minutes — and the oats keep you full till lunch.";

function buildEntry(): string {
  const blocks = [
    TITLE,
    HOOK,
    `You need (1 serving): ${NEEDS.join(", ")}.`,
    ...STEPS.map((step, i) => `${i + 1}. ${step}`),
    FOOTER,
  ];
  return blocks.join("\n");
}

function gateCheck(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > CHAR_LIMIT) {
    throw new Error(`recipe is ${chars} chars, gate needs 1-${CHAR_LIMIT}`);
  }
  for (const must of ["eggs", "oats", "yogurt", "Protein:"]) {
    if (!text.includes(must)) throw new Error(`recipe is missing ${must}`);
  }
  const claimed = `about ${proteinTotal()}g per serving`;
  if (!text.includes(claimed)) {
    throw new Error(`footer protein figure does not match the table: ${claimed}`);
  }
}

async function main(): Promise<void> {
  const entry = buildEntry();
  gateCheck(entry);
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  await mkdir(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  await writeFile(target, entry, "utf8");
  console.log(`wrote ${target} (${[...entry].length} chars, ${entry.split("\n").length} lines)`);
}

await main();
