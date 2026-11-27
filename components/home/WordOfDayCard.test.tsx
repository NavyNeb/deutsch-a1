import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
  const openButton = () => screen.getByRole('button', { name: /words of the last 7 days/i });

  it('stays closed until asked for', () => {
    render(<WordOfDayCard />);
    expect(openButton()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryAllByTestId('word-history-row')).toHaveLength(0);
  });

  it('opens a dialog outside the card with the past week: meaning, example, sound and a dictionary link', () => {
    render(<WordOfDayCard />);
    fireEvent.click(openButton());
    const dialog = screen.getByRole('dialog', { name: /words of the last 7 days/i });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByTestId('today-word-of-day')).not.toContainElement(dialog); // the card keeps its shape
    expect(dialog).toHaveFocus();

    const rows = within(dialog).getAllByTestId('word-history-row');
    expect(rows).toHaveLength(7);
    const yesterday = wordOfDay(allVocab(), addDaysKey(dateKey(Date.now()), -1))!;
    expect(rows[0]).toHaveTextContent('Thursday, Nov 26');
    expect(rows[0]).toHaveTextContent(yesterday.english);
    expect(rows[0]).toHaveTextContent(yesterday.example.de);
    expect(within(rows[0]).getByRole('button', { name: /replay/i })).toBeInTheDocument();
    expect(within(rows[0]).getByRole('link', { name: /dictionary/i }).getAttribute('href')).toMatch(/^\/dictionary\?q=/);
  });

  it.each([
    ['the close button', () => fireEvent.click(screen.getByRole('button', { name: /close word history/i }))],
    ['the backdrop', () => fireEvent.click(screen.getByTestId('word-history-scrim'))],
    ['the Escape key', () => fireEvent.keyDown(document, { key: 'Escape' })],
  ])('closes with %s, gives focus back and lets the page scroll again', (_name, close) => {
    render(<WordOfDayCard />);
    const opener = openButton();
    opener.focus();
    fireEvent.click(opener);
    expect(document.body.style.overflow).toBe('hidden');
    act(() => { close(); });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });
});
