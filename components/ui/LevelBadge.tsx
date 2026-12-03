'use client';
import type { Lesson, Special } from '@/content/types';
import { useLocale } from '@/lib/locale-store';
import { t } from '@/lib/ui-strings';

/** "Level B1", or "Level A1–B1" on a special that spans levels. */
export function LevelBadge({ lesson }: { lesson: Lesson }) {
  const { locale } = useLocale();
  const [from, to] = (lesson as Partial<Special>).special?.levels ?? [lesson.level, lesson.level];
  if (!from) return null;
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-text px-2.5 py-0.5 font-display text-[12px] font-bold tracking-wide text-bg">
      {t('currentLevel', locale)} {from === to ? from : `${from}–${to}`}
    </span>
  );
}
