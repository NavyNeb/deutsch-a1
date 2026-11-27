import { describe, it, expect } from 'vitest';
import { vocabByLevel } from '@/content';
import { buildPools, SPRINT_LEVELS } from '@/lib/sprint';
import { BANK_EXAMPLE_SOURCES, allBankWords, bankByLevel, parseBank, parseExamples } from './index';

const pools = buildPools(vocabByLevel(), bankByLevel());
const lines = Object.values(BANK_EXAMPLE_SOURCES).join('\n').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));

describe('example sentences', () => {
  it('are attached to the matching word', () => {
    const ex = parseExamples('der Baum|Der Baum ist alt.|The tree is old.|L’arbre est vieux.');
    const [tree, other] = parseBank('A1', 'der Baum|tree|l’arbre\nlaufen|to run|courir', ex);
    expect(tree.example).toEqual({ de: 'Der Baum ist alt.', en: 'The tree is old.', fr: 'L’arbre est vieux.' });
    expect(other.example).toEqual({ de: '', en: '' });
  });

  it('have four parts on every line and one line per word', () => {
    for (const l of lines) {
      const parts = l.split('|').map((p) => p.trim());
      expect(parts, l).toHaveLength(4);
      for (const p of parts) expect(p.length, l).toBeGreaterThan(0);
    }
    const words = lines.map((l) => l.split('|')[0].trim());
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  it('only belong to words that exist in the bank (no typos in the word column)', () => {
    const known = new Set(allBankWords().map((w) => w.german));
    expect(lines.map((l) => l.split('|')[0].trim()).filter((w) => !known.has(w))).toEqual([]);
  });

  it('are real sentences', () => {
    for (const l of lines) {
      const [, de, en, fr] = l.split('|').map((p) => p.trim());
      for (const s of [de, en, fr]) {
        expect(s, l).toMatch(/[.!?]$/);
        expect(s.split(/\s+/).length, l).toBeGreaterThanOrEqual(2);
      }
    }
  });

  // The review screen shows one for every word, right or wrong, and the daily set draws from these pools.
  for (const level of SPRINT_LEVELS) {
    it(`gives every ${level} sprint word an example in German, English and French`, () => {
      const missing = pools[level].filter((w) => !w.example.de || !w.example.en || !w.example.fr).map((w) => w.german);
      expect(missing).toEqual([]);
    });
  }
});
