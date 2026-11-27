'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Play, Search, Volume2 } from 'lucide-react';
import { allVocab } from '@/content';
import type { VocabItem } from '@/content/types';
import { dateKey } from '@/lib/progress';
import { wordHistory, wordOfDay } from '@/lib/path-model';
import { genderMeta, splitArticle } from '@/lib/gender';
import { playAudio, ttsSrc } from '@/lib/audio';
import { dictSearchHref } from '@/lib/word-links';
import { useLocale } from '@/lib/locale-store';
import { t } from '@/lib/ui-strings';
import { pick } from '@/lib/i18n';
import { GenderShape } from '@/components/ui/GenderShape';

function HistoryRow({ day, word }: { day: string; word: VocabItem }) {
  const { locale } = useLocale();
  const meta = genderMeta(word.gender);
  const split = splitArticle(word.german, word.gender);
  // The key is a UTC day, so it is formatted in UTC: the label always names the day the word belonged to.
  const label = new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });

  return (
    <li data-testid="word-history-row" className="py-3 border-t border-border first:border-t-0">
      {/* The buttons share the date line, so the word and its sentence get the whole width of a narrow card. */}
      <div className="flex items-center justify-between gap-2">
        <p className="label text-muted m-0">{label}</p>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button" onClick={() => playAudio(ttsSrc(word.german))} aria-label={`${t('replayAudio', locale)}: ${word.german}`}
            className="grid place-items-center w-9 h-9 rounded-full border-0 bg-surface-2 text-text cursor-pointer hover:brightness-105 active:scale-90 transition"
          >
            <Volume2 size={16} aria-hidden="true" />
          </button>
          <Link
            href={dictSearchHref(split.noun)} aria-label={`${t('lookUpDictionary', locale)}: ${word.german}`}
            className="grid place-items-center w-9 h-9 rounded-full bg-surface-2 text-text hover:brightness-105 active:scale-90 transition"
          >
            <Search size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <p lang="de" className="flex items-baseline gap-2 font-display font-bold text-[19px] leading-tight m-0 mt-1">
        <span className="shrink-0 self-center"><GenderShape gender={word.gender} size={12} /></span>
        <span className="min-w-0 break-words hyphens-auto">
          {split.article && <span className="font-light mr-1.5" style={{ color: meta?.text }}>{split.article}</span>}
          {split.noun}
        </span>
      </p>
      <p className="text-[14.5px] text-text-2 m-0 mt-0.5">{pick(word.english, word.french, locale)}</p>
      {word.example.de && (
        <>
          <p lang="de" className="text-[14.5px] font-medium m-0 mt-2">{word.example.de}</p>
          <p className="text-[13px] text-muted m-0">{pick(word.example.en, word.example.fr, locale)}</p>
        </>
      )}
    </li>
  );
}

export function WordOfDayCard() {
  const { locale } = useLocale();
  const today = useMemo(() => dateKey(Date.now()), []);
  const vocab = useMemo(() => allVocab(), []);
  const word = useMemo(() => wordOfDay(vocab, today), [vocab, today]);
  const [open, setOpen] = useState(false);
  const history = useMemo(() => (open ? wordHistory(vocab, today) : []), [open, vocab, today]);
  const meta = word ? genderMeta(word.gender) : null;
  const split = word ? splitArticle(word.german, word.gender) : null;

  return (
    <section
      data-testid="today-word-of-day"
      className="relative flex flex-col rounded-[24px] border p-8 min-h-[300px]"
      style={{
        background: meta ? `color-mix(in srgb, ${meta.fill} 11%, var(--s1))` : 'var(--s1)',
        borderColor: meta ? `color-mix(in srgb, ${meta.fill} 28%, transparent)` : 'var(--line)',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="eyebrow">Wort des Tages</div>
        {word && <GenderShape gender={word.gender} size={18} />}
      </div>
      {word && split && meta ? (
        <>
          <div className="relative flex-1">
            {split.article && <div className="font-display font-light text-[22px] leading-none mt-9" style={{ color: meta.text }}>{split.article}</div>}
            <div className="font-display font-bold text-[clamp(36px,4vw,54px)] leading-none tracking-[-0.03em] mt-1 break-words">{split.noun}</div>
            <p className="text-[16px] text-text-2 mt-3 mb-0">{pick(word.english, word.french, locale)}</p>
            <p className="font-display font-medium text-[18px] mt-5 mb-0 pr-16">{word.example.de}</p>
            <button
              type="button"
              aria-label={word.german}
              onClick={() => playAudio(ttsSrc(word.german))}
              className="absolute -right-1 -bottom-1 grid place-items-center w-[52px] h-[52px] rounded-full border-0 bg-cta text-cta-ink cursor-pointer active:scale-95 transition"
            >
              <Play size={20} fill="currentColor" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="word-history"
            className="self-start mt-6 inline-flex items-center gap-1.5 bg-transparent border-0 p-0 py-1 font-display font-bold text-[14px] text-text cursor-pointer hover:underline"
          >
            {t(open ? 'wordHistoryHide' : 'wordHistoryShow', locale)}
            <ChevronDown size={16} strokeWidth={2.4} aria-hidden="true" className={'transition-transform ' + (open ? 'rotate-180' : '')} />
          </button>
          <div id="word-history" hidden={!open}>
            {open && (
              <ul className="list-none m-0 mt-3 -mx-3 rounded-[16px] border border-border bg-card px-3">
                {history.map((h) => <HistoryRow key={h.day} day={h.day} word={h.word} />)}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
