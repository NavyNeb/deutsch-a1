'use client';
import { Volume2, Star, Check } from 'lucide-react';
import type { VocabItem } from '@/content/types';
import { ttsSrc, playAudio } from '@/lib/audio';
import { useProgress } from '@/lib/progress-store';
import { useLocale } from '@/lib/locale-store';
import { t } from '@/lib/ui-strings';
import { pick } from '@/lib/i18n';
import { GenderTag } from '@/components/ui/GenderTag';
import { WordHint } from '@/components/ui/WordHint';

export function WordCard({ item }: { item: VocabItem }) {
  const { state, toggleHardWord } = useProgress();
  const { locale } = useLocale();
  const saved = state.hardWords.includes(item.id);

  const bandBg = item.gender
    ? `color-mix(in srgb, var(--${item.gender}) 13%, var(--card))`
    : 'var(--s2)';

  return (
    <div className="bg-card border border-border rounded-[18px] shadow-card overflow-hidden flex flex-col transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-1 hover:shadow-pop">
      {/* Header band (tinted by gender) */}
      <div className="p-4 pb-3.5 relative" style={{ background: bandBg }}>
        <button
          onClick={() => toggleHardWord(item.id)}
          aria-label={saved ? t('savedToReview', locale) : t('addToLearned', locale)}
          className={'absolute top-2 right-2 grid place-items-center w-10 h-10 rounded-full transition-colors ' + (saved ? 'text-ember-text' : 'text-muted hover:text-ember-text')}
        >
          <Star size={17} strokeWidth={2.2} fill={saved ? 'currentColor' : 'none'} />
        </button>

        <div className="mb-1.5 min-h-[18px]">{item.gender && <GenderTag gender={item.gender} />}</div>
        <div className="flex items-end justify-between gap-2 pr-9">
          <span className="font-display font-extrabold text-[23px] leading-tight text-text">{item.german}</span>
          <button
            onClick={() => playAudio(ttsSrc(item.german))}
            aria-label={`${item.german} anhören`}
            className="grid place-items-center shrink-0 w-10 h-10 rounded-full bg-card text-text shadow-sm hover:brightness-105 active:scale-90 transition"
          >
            <Volume2 size={17} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        {item.pronunciation && (
          <span className="font-mono text-[13px] text-text">[{item.pronunciation}]</span>
        )}
        <p className="text-text-2 text-[15px] font-display font-semibold m-0">{pick(item.english, item.french, locale)}</p>
        <WordHint hint={item.hint} className="self-start" />
        <div className="border-t border-border pt-2.5 mt-1">
          <p className="text-[13px] text-muted m-0 leading-relaxed">
            <span className="text-text">{item.example.de}</span> — {pick(item.example.en, item.example.fr, locale)}
          </p>
        </div>
      </div>

      {/* Action */}
      <div className="p-4 pt-0">
        <button
          onClick={() => toggleHardWord(item.id)}
          className={
            'w-full inline-flex items-center justify-center gap-1.5 rounded-full py-3 font-display font-bold text-[14px] transition ' +
            (saved
              ? 'bg-[var(--ok-wash)] text-[var(--ok-t)] hover:brightness-[0.98]'
              : 'bg-[var(--s3)] text-[var(--t1)] hover:brightness-[1.03]')
          }
        >
          {saved ? <><Check size={15} strokeWidth={2.6} /> {t('savedToReview', locale)}</> : <><Star size={14} strokeWidth={2.4} /> {t('addToLearned', locale)}</>}
        </button>
      </div>
    </div>
  );
}
