'use client';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Search, Volume2, X } from 'lucide-react';
import type { VocabItem } from '@/content/types';
import { genderMeta, splitArticle } from '@/lib/gender';
import { playAudio, ttsSrc } from '@/lib/audio';
import { dictSearchHref } from '@/lib/word-links';
import { useLocale } from '@/lib/locale-store';
import { t } from '@/lib/ui-strings';
import { pick } from '@/lib/i18n';
import { GenderShape } from '@/components/ui/GenderShape';

export type HistoryEntry = { day: string; word: VocabItem };

const ICON_BUTTON = 'grid place-items-center shrink-0 w-10 h-10 rounded-full border-0 bg-surface-2 text-text cursor-pointer hover:brightness-105 active:scale-90 transition';

function HistoryRow({ day, word }: HistoryEntry) {
  const { locale } = useLocale();
  const meta = genderMeta(word.gender);
  const split = splitArticle(word.german, word.gender);
  // The key is a UTC day, so it is formatted in UTC: the label always names the day the word belonged to.
  const label = new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

  return (
    <li data-testid="word-history-row" className="py-4 border-t border-border first:border-t-0">
      <p className="label text-muted m-0 mb-1.5">{label}</p>
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <p lang="de" className="flex items-center gap-2 font-display font-bold text-[22px] leading-tight m-0">
            <span className="shrink-0"><GenderShape gender={word.gender} size={13} /></span>
            <span className="min-w-0 break-words">
              {split.article && <span className="font-light mr-1.5" style={{ color: meta?.text }}>{split.article}</span>}
              {split.noun}
            </span>
          </p>
          <p className="text-[15px] text-text-2 m-0 mt-1">{pick(word.english, word.french, locale)}</p>
        </div>
        <button type="button" onClick={() => playAudio(ttsSrc(word.german))} aria-label={`${t('replayAudio', locale)}: ${word.german}`} className={ICON_BUTTON}>
          <Volume2 size={17} aria-hidden="true" />
        </button>
        <Link href={dictSearchHref(split.noun)} aria-label={`${t('lookUpDictionary', locale)}: ${word.german}`} className={ICON_BUTTON}>
          <Search size={17} aria-hidden="true" />
        </Link>
      </div>
      {word.example.de && (
        <div className="mt-2.5 rounded-xl bg-surface-2 px-3.5 py-2.5">
          <p lang="de" className="text-[15px] font-medium m-0">{word.example.de}</p>
          <p className="text-[13.5px] text-muted m-0 mt-0.5">{pick(word.example.en, word.example.fr, locale)}</p>
        </div>
      )}
    </li>
  );
}

/**
 * The words of the past week, in a dialog over the page: a sheet from the bottom on phones, centred on larger
 * screens. Closes with the button, the backdrop or Escape, and gives focus back to whatever opened it.
 */
export function WordHistoryDialog({ entries, onClose }: { entries: HistoryEntry[]; onClose: () => void }) {
  const { locale } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // the page behind must not scroll with the list
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current(); } };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !ref.current) return;
    const items = Array.from(ref.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'));
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === ref.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  };

  // A portal keeps the dialog out of the card's box, whatever the card's layout or effects are.
  return createPortal(
    <div className="fixed inset-0 z-50">
      <button type="button" data-testid="word-history-scrim" aria-hidden="true" tabIndex={-1} onClick={onClose}
        className="absolute inset-0 w-full border-0 cursor-default bg-bg/70 backdrop-blur-[7px]" />
      <div
        ref={ref} role="dialog" aria-modal="true" aria-labelledby="word-history-title" tabIndex={-1} onKeyDown={trapTab}
        className={
          'absolute inset-x-0 bottom-0 flex flex-col max-h-[88dvh] outline-none rounded-t-[28px] border border-b-0 border-border-strong bg-card shadow-pop ' +
          'sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[min(560px,calc(100%-32px))] sm:max-h-[82dvh] sm:rounded-[28px] sm:border-b'
        }
      >
        <div className="flex items-center gap-3 px-6 pt-5 pb-3 border-b border-border">
          <h2 id="word-history-title" className="flex-1 m-0 font-display font-semibold text-[22px] leading-tight">{t('wordHistoryShow', locale)}</h2>
          <button type="button" onClick={onClose} aria-label={t('wordHistoryClose', locale)}
            className="grid place-items-center shrink-0 w-11 h-11 rounded-full border border-border-strong bg-transparent text-text cursor-pointer hover:bg-surface-2">
            <X size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <ul className="list-none m-0 px-6 py-1 overflow-y-auto overscroll-contain pb-[calc(12px+env(safe-area-inset-bottom))]">
          {entries.map((e) => <HistoryRow key={e.day} day={e.day} word={e.word} />)}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
