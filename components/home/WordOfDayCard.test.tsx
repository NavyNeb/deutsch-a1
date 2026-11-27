import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { allVocab } from '@/content';
import { addDaysKey, dateKey } from '@/lib/progress';
import { wordHistory, wordOfDay } from '@/lib/path-model';
import { WordOfDayCard } from './WordOfDayCard';

beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-11-27T10:00:00Z')); });
afterEach(() => vi.useRealTimers());

describe('wordHistory', () => {
  const vocab = allVocab();

  it('lists the seven days before today, newest first, each with that day’s word', () => {
    const history = wordHistory(vocab, '2026-11-27');
    expect(history.map((h) => h.day)).toEqual(['2026-11-26', '2026-11-25', '2026-11-24', '2026-11-23', '2026-11-22', '2026-11-21', '2026-11-20']);
    for (const h of history) expect(h.word).toEqual(wordOfDay(vocab, h.day));
  });

  it('crosses a month end and never goes back more than a week', () => {
    const history = wordHistory(vocab, '2026-12-03', 30);
    expect(history).toHaveLength(7);
    expect(history[history.length - 1].day).toBe('2026-11-26');
  });

  it('is empty without words', () => {
    expect(wordHistory([], '2026-11-27')).toEqual([]);
  });
});

describe('WordOfDayCard history', () => {
  it('stays closed until asked for', () => {
    render(<WordOfDayCard />);
    expect(screen.getByRole('button', { name: /words of the last 7 days/i })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryAllByTestId('word-history-row')).toHaveLength(0);
  });

  it('shows the past week with meaning, example, sound and a dictionary link, then closes again', () => {
    render(<WordOfDayCard />);
    fireEvent.click(screen.getByRole('button', { name: /words of the last 7 days/i }));
    const rows = screen.getAllByTestId('word-history-row');
    expect(rows).toHaveLength(7);

    const today = dateKey(Date.now());
    const yesterday = wordOfDay(allVocab(), addDaysKey(today, -1))!;
    const first = within(rows[0]);
    expect(rows[0]).toHaveTextContent('Thursday, Nov 26');
    expect(rows[0]).toHaveTextContent(yesterday.english);
    expect(rows[0]).toHaveTextContent(yesterday.example.de);
    expect(first.getByRole('button', { name: /replay/i })).toBeInTheDocument();
    expect(first.getByRole('link', { name: /dictionary/i }).getAttribute('href')).toMatch(/^\/dictionary\?q=/);

    fireEvent.click(screen.getByRole('button', { name: /hide earlier words/i }));
    expect(screen.queryAllByTestId('word-history-row')).toHaveLength(0);
  });
});
