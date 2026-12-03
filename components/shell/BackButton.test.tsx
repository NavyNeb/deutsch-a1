import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { backFallback } from '@/lib/back-nav';
import { canGoBackInApp, recordPath, resetTrail } from '@/lib/nav-history';
import { emptyProgress } from '@/lib/progress';
import { replaceProgress } from '@/lib/progress-store';
import { StepPlayer } from '@/components/learn/StepPlayer';

let pathname = '/';
const push = vi.fn();
const back = vi.fn();
vi.mock('next/navigation', () => ({ usePathname: () => pathname, useRouter: () => ({ push, back }) }));
vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  useReducedMotion: () => true,
  motion: new Proxy({}, { get: () => (props: any) => { const { children, ...rest } = props; return React.createElement('div', rest, children); } }),
}));

import { AppChrome } from './AppChrome';
import ExamsLayout from '@/app/exams/layout';

beforeEach(() => {
  pathname = '/';
  push.mockClear();
  back.mockClear();
  resetTrail();
  localStorage.clear();
  replaceProgress(emptyProgress());
});

const backButton = () => screen.queryByRole('button', { name: 'Back' });

describe('backFallback', () => {
  it.each([
    ['/lesson/l1/review', '/path'],
    ['/path', '/'],
    ['/practice', '/'],
    ['/library', '/'],
    ['/me', '/'],
    ['/textbook', '/library'],
    ['/dictionary', '/library'],
    ['/exams', '/library'],
    ['/statistics', '/me'],
    ['/speak', '/practice'],
    ['/specials', '/practice'],
    ['/write', '/practice'],
    ['/games/sprint', '/practice'],
    ['/games/audio', '/practice'],
    ['/practice/review', '/practice'],
    ['/some/new/page', '/'],
  ])('gives %s a back button that falls back to %s', (path, fallback) => {
    expect(backFallback(path)).toBe(fallback);
  });

  it.each([
    '/', '/welcome', '/offline',
    // these pages draw their own return link
    '/speak/talk', '/speak/exam/goethe-b1', '/specials/modalverben', '/specials/modalverben/review',
    '/dictionary/haus', '/exams/goethe/b1', '/exams/goethe/b1/1/lesen', '/settings', '/account', '/textbook/read/a1',
  ])('adds none on %s', (path) => {
    expect(backFallback(path)).toBeNull();
  });
});

describe('the back button in the app shell', () => {
  it('is not on Home', () => {
    render(<AppChrome><p>x</p></AppChrome>);
    expect(backButton()).toBeNull();
  });

  it('goes to the parent page when the page was opened directly', async () => {
    pathname = '/textbook';
    render(<AppChrome><p>x</p></AppChrome>);
    await userEvent.click(backButton()!);
    expect(push).toHaveBeenCalledWith('/library');
    expect(back).not.toHaveBeenCalled();
  });

  it('sits inside the light exam area, not as a strip above it', () => {
    pathname = '/exams';
    render(<AppChrome><ExamsLayout><p>x</p></ExamsLayout></AppChrome>);
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1);
    expect(backButton()!.closest('[data-theme="light"]')).toContainElement(screen.getByText('x'));
  });

  it('returns to the page you came from', async () => {
    const { rerender } = render(<AppChrome><p>x</p></AppChrome>);
    pathname = '/textbook';
    rerender(<AppChrome><p>y</p></AppChrome>);
    await userEvent.click(backButton()!);
    expect(back).toHaveBeenCalledTimes(1);
    expect(push).not.toHaveBeenCalled();
  });

});

describe('the in-app trail', () => {
  const browserBack = () => window.dispatchEvent(new PopStateEvent('popstate'));

  it('forgets a page once the browser has gone back past it', () => {
    recordPath('/library');
    recordPath('/textbook');
    browserBack();
    recordPath('/library');
    expect(canGoBackInApp()).toBe(false);
  });

  it('keeps a link to the previous page as a new step', () => {
    recordPath('/library');
    recordPath('/textbook');
    recordPath('/library');
    expect(canGoBackInApp()).toBe(true);
  });
});

describe('closing a lesson', () => {
  const lesson = { id: 'l1', level: 'A1', number: 1, title: { de: 'Hallo', en: 'Hi' }, theme: '', goals: [],
    steps: [{ kind: 'intro', title: 'Willkommen', goals: ['x'] }] } as any;

  it('returns to the page the lesson was opened from', async () => {
    recordPath('/path');
    recordPath('/lesson/l1/learn');
    render(<StepPlayer lesson={lesson} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close lesson' }));
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('goes to the exit page when the lesson was opened directly', async () => {
    recordPath('/lesson/l1/learn');
    render(<StepPlayer lesson={lesson} />);
    await userEvent.click(screen.getByRole('button', { name: 'Close lesson' }));
    expect(push).toHaveBeenCalledWith('/');
  });
});
