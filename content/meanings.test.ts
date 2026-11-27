import { describe, expect, it } from 'vitest';
import { allVocabWithBank } from './index';

// A meaning is shown as a quiz answer next to a German prompt (and the other way round), so it must not carry
// German that points at the right choice. Forms such as a plural or a base verb belong in `hint`.

const vocab = allVocabWithBank();
const headwords = new Set(vocab.map((v) => v.german.replace(/^(der|die|das)\s+/, '')));

const meanings = vocab.flatMap((v) => [v.english, v.french ?? ''].filter(Boolean).map((m) => ({ id: v.id, m })));

describe('vocabulary meanings do not give away the German', () => {
  it('names no plural and no participle’s verb', () => {
    expect(meanings.filter(({ m }) => /\bpl\.|participle of|participe de/i.test(m))).toEqual([]);
  });

  it('puts no German word in parentheses', () => {
    const leaks = meanings.filter(({ m }) =>
      Array.from(m.matchAll(/\(([^)]*)\)/g)).some(([, inside]) =>
        inside.split(/[+/]/).map((p) => p.trim()).some((p) => headwords.has(p))));
    expect(leaks).toEqual([]);
  });

  it('keeps the form as a hint beside a meaning that stays unambiguous', () => {
    const byId = (id: string) => vocab.find((v) => v.id === id)!;
    expect(byId('l25-gelesen')).toMatchObject({ english: 'read (past participle)', french: 'lu (participe passé)', hint: 'lesen' });
    expect(byId('sp-perfekt-gesehen')).toMatchObject({ english: 'seen (past participle)', french: 'vu (participe passé)', hint: 'sehen' });
    expect(byId('sp-praeteritum-arbeitete')).toMatchObject({ english: 'worked (simple past)', french: 'travaillait (prétérit)', hint: 'arbeiten' });
    expect(byId('l13-schrank')).toMatchObject({ english: 'the cupboard / wardrobe', french: 'l’armoire', hint: 'pl. Schränke' });
    expect(byId('a2l22-zum-pron')).toMatchObject({ english: 'to the', french: 'vers le / chez le', hint: 'zu + dem' });
  });
});
