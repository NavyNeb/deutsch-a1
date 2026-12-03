import React from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getLesson } from '@/content';
import { specials } from '@/content/specials';
import { emptyProgress } from '@/lib/progress';
import { replaceProgress } from '@/lib/progress-store';
import { ChapterView } from '@/components/review/ChapterView';
import { StepPlayer } from '@/components/learn/StepPlayer';
import { AppRail } from '@/components/shell/AppRail';

vi.mock('next/navigation', () => ({ usePathname: () => '/lesson/b1-l7/review', useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));
vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  useReducedMotion: () => true,
  motion: new Proxy({}, { get: () => (props: any) => { const { children, ...rest } = props; return React.createElement('div', rest, children); } }),
}));

beforeEach(() => { localStorage.clear(); replaceProgress(emptyProgress()); });

const b1 = getLesson('b1-l7')!;

describe('a lesson says which level it belongs to', () => {
  it('in the lesson player', () => {
    render(<StepPlayer lesson={b1} />);
    expect(screen.getByText('Level B1')).toBeInTheDocument();
  });

  it('on the chapter review page', () => {
    render(<ChapterView lesson={b1} />);
    expect(screen.getByText('Level B1')).toBeInTheDocument();
  });

  it('as a range on a special that spans levels', () => {
    const wide = specials.find((s) => s.special.levels[0] !== s.special.levels[1])!;
    render(<StepPlayer lesson={wide} />);
    expect(screen.getByText(`Level ${wide.special.levels[0]}–${wide.special.levels[1]}`)).toBeInTheDocument();
  });

  it('and the side rail no longer claims A1 everywhere', () => {
    render(<AppRail />);
    expect(screen.queryByText(/^A1 ·/)).toBeNull();
  });
});
