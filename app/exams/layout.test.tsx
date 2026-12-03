import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ExamsLayout from './layout';

// the layout draws the shell's back button, which needs a router
vi.mock('next/navigation', () => ({ usePathname: () => '/exams', useRouter: () => ({ push: vi.fn(), back: vi.fn() }) }));

describe('exams layout', () => {
  it('renders its children inside the light "Papier" theme scope', () => {
    render(<ExamsLayout><p>exam content</p></ExamsLayout>);
    const scope = screen.getByText('exam content').closest('[data-theme]');
    expect(scope).not.toBeNull();
    expect(scope!.getAttribute('data-theme')).toBe('light');
  });
});
