import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { allVocab } from '@/content';
import { emptyProgress } from '@/lib/progress';
import { replaceProgress } from '@/lib/progress-store';
import { summarizeRound, type Answer } from '@/lib/game';
import { RoundReview } from '@/components/games/RoundReview';
import { WordCard } from '@/components/textbook/WordCard';
import { VocabStep } from './VocabStep';
import { WordGroupStep } from './WordGroupStep';

beforeEach(() => { localStorage.clear(); replaceProgress(emptyProgress()); });

const word = (id: string) => allVocab().find((v) => v.id === id)!;
const schrank = word('l13-schrank');

describe('the German form stays with the word where it is taught', () => {
  it.each([
    ['the word step', () => <VocabStep item={schrank} />],
    ['the word group', () => <WordGroupStep step={{ kind: 'wordgroup', title: 't', titleFr: 't', items: [schrank, word('l13-regal')] }} />],
    ['the textbook card', () => <WordCard item={schrank} />],
  ])('shows the plural on %s', (_name, view) => {
    render(view());
    expect(screen.getByText('pl. Schränke')).toHaveAttribute('lang', 'de');
  });

  it('shows the base verb in the round review, after the answer is in', () => {
    const [gelesen, ...others] = ['l25-gelesen', 'l25-gesehen', 'l25-gefragt', 'l25-gehabt'].map(word);
    const wrong: Answer = { question: { prompt: gelesen, choices: [gelesen, ...others], answer: 0 }, picked: 1, correct: false };
    render(<RoundReview summary={summarizeRound([wrong])} />);
    expect(screen.getByText('lesen')).toBeInTheDocument();
  });
});
