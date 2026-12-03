'use client';
import type { Lesson } from '@/content/types';
import { stepVocab } from '@/content/step-vocab';
import { ttsSrc } from '@/lib/audio';
import { useLocale } from '@/lib/locale-store';
import { pick } from '@/lib/i18n';
import { AudioButton } from '@/components/ui/AudioButton';
import { GenderTag } from '@/components/ui/GenderTag';
import { Card } from '@/components/ui/Card';
import { MiniMarkdown } from '@/components/ui/miniMarkdown';
import { LanguageToggle } from '@/components/ui/LanguageToggle';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { WordHint } from '@/components/ui/WordHint';
import { LevelBadge } from '@/components/ui/LevelBadge';

// Read-only, scrolling review of a lesson's content — no step gating, no progress tracking.
export function ChapterView({ lesson }: { lesson: Lesson }) {
  const { locale } = useLocale();
  // Words are taught one at a time or in groups; situation and pronunciation steps only repeat them.
  const words = lesson.steps.flatMap((s) => (s.kind === 'vocab' || s.kind === 'wordgroup' ? stepVocab(s) : []));
  const grammarSteps = lesson.steps.filter((s) => s.kind === 'grammar');

  const examples = [
    ...words.map((w) => w.example),
    ...grammarSteps.flatMap((s) => s.note.examples),
  ];

  const titleTranslation = pick(lesson.title.en, lesson.title.fr, locale);
  const goals = locale === 'fr' && lesson.goalsFr ? lesson.goalsFr : lesson.goals;

  return (
    <div className="max-w-[720px] mx-auto p-6">
      <header className="mb-8 flex justify-between items-start gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <LevelBadge lesson={lesson} />
            <span className="label">Lektion {lesson.number}</span>
          </div>
          <h1 className="text-[40px] font-extrabold m-0 mb-2">
            {`${lesson.title.de} (${titleTranslation})`}
          </h1>
          <ul className="m-0 pl-5 grid gap-1 marker:text-text">
            {goals.map((g, i) => <li key={i}>{g}</li>)}
          </ul>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {words.length > 0 && (
        <section data-kumpel="chapter-vocab" className="mb-8">
          <h2 className="text-[26px] font-extrabold m-0 mb-4">Wortschatz</h2>
          <Card>
            <div className="grid gap-4">
              {words.map((item, i) => {
                return (
                  <div
                    key={item.id}
                    className={'flex items-center gap-3 ' + (i < words.length - 1 ? 'border-b border-border pb-4' : '')}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-[20px]">{item.german}</span>
                        <GenderTag gender={item.gender} />
                      </div>
                      {item.pronunciation && <p className="text-muted m-0 mt-0.5 text-[13px]">{item.pronunciation}</p>}
                      <p className="text-muted m-0 mt-0.5">{pick(item.english, item.french, locale)}</p>
                      <WordHint hint={item.hint} className="mt-1" />
                    </div>
                    <AudioButton src={ttsSrc(item.german)} label={`Anhören: ${item.german}`} />
                  </div>
                );
              })}
            </div>
          </Card>
        </section>
      )}

      {grammarSteps.length > 0 && (
        <section data-kumpel="chapter-grammar" className="mb-8">
          <h2 className="text-[26px] font-extrabold m-0 mb-4">Grammatik</h2>
          <div className="grid gap-4">
            {grammarSteps.map((step) => {
              const note = step.note;
              return (
                <Card key={note.id}>
                  <h3 className="text-[20px] font-bold m-0 mb-2">{pick(note.title, note.titleFr, locale)}</h3>
                  <MiniMarkdown md={pick(note.explanationMd, note.explanationMdFr, locale)} />
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {examples.length > 0 && (
        <section data-kumpel="chapter-examples">
          <h2 className="text-[26px] font-extrabold m-0 mb-4">Beispielsätze</h2>
          <Card>
            <div className="grid gap-2.5">
              {examples.map((ex, i) => (
                <div key={i} className="border-l-[3px] border-text pl-3 flex gap-2.5 items-center">
                  <div className="flex-1">
                    <em className="not-italic font-medium">{ex.de}</em>
                    <br />
                    <span className="text-muted text-sm">{pick(ex.en, ex.fr, locale)}</span>
                  </div>
                  <AudioButton src={ttsSrc(ex.de)} label={`Anhören: ${ex.de}`} />
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}
    </div>
  );
}
