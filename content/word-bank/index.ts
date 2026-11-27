import type { Gender, Level, VocabItem } from '../types';
import a1 from './a1';
import a2 from './a2';
import b1 from './b1';
import b2 from './b2';
import exA1 from './examples/a1';
import exA2 from './examples/a2';
import exB1 from './examples/b1';
import exB2 from './examples/b2';

// The Word Sprint word bank: extra words per CEFR level on top of the lesson vocabulary.
// Level choice follows the official Goethe word lists (A1, A2, B1; headwords only) and the B2 exam topics.
// Meanings are our own. A line is "German | English | French"; nouns carry their article.
// Example sentences live in ./examples, one per line: "German word | Beispiel | English | Français".

const SOURCES: Record<Level, string> = { A1: a1, A2: a2, B1: b1, B2: b2 };

const EXAMPLE_SOURCES: Record<Level, string> = { A1: exA1, A2: exA2, B1: exB1, B2: exB2 };

export type Example = { de: string; en: string; fr?: string };

const ARTICLE = /^(der|die|das)\s+/;

const fold = (s: string) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function genderOf(german: string): Gender {
  const m = german.match(ARTICLE);
  return m ? (m[1] as 'der' | 'die' | 'das') : null;
}

/** Parses example lines into a map from the German word to its sentence. */
export function parseExamples(text: string): Map<string, Example> {
  const out = new Map<string, Example>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const [word, de, en, fr] = line.split('|').map((p) => p.trim());
    if (word && de && en) out.set(word, { de, en, ...(fr ? { fr } : {}) });
  }
  return out;
}

/** Parses one level's text into vocabulary items, each with its example sentence where there is one. */
export function parseBank(level: Level, text: string, examples: Map<string, Example> = new Map()): VocabItem[] {
  const out: VocabItem[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const [german, english, french] = line.split('|').map((p) => p.trim());
    if (!german || !english) continue;
    const slug = fold(german.replace(ARTICLE, ''));
    const id = `wb-${level.toLowerCase()}-${slug}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id, german, english, ...(french ? { french } : {}),
      gender: genderOf(german),
      syllables: [german.replace(ARTICLE, '')],
      example: examples.get(german) ?? { de: '', en: '' },
    });
  }
  return out;
}

let cache: Record<Level, VocabItem[]> | null = null;

// A word listed at two levels is kept at the lower one when pools are built, so any level's example will do.
const allExamples = () => parseExamples(Object.values(EXAMPLE_SOURCES).join('\n'));

/** Bank words per level, as written (a word listed at two levels stays in the lower one when pools are built). */
export function bankByLevel(): Record<Level, VocabItem[]> {
  if (!cache) {
    const ex = allExamples();
    cache = { A1: parseBank('A1', SOURCES.A1, ex), A2: parseBank('A2', SOURCES.A2, ex), B1: parseBank('B1', SOURCES.B1, ex), B2: parseBank('B2', SOURCES.B2, ex) };
  }
  return cache;
}

export function allBankWords(): VocabItem[] {
  const b = bankByLevel();
  return [...b.A1, ...b.A2, ...b.B1, ...b.B2];
}

/** Raw sources, for the audio script and the tests. */
export const BANK_SOURCES = SOURCES;
export const BANK_EXAMPLE_SOURCES = EXAMPLE_SOURCES;
