/**
 * The German form that goes with a word (plural, base verb, contraction), shown where the word is taught or after
 * an answer. It is kept out of the meaning so that quizzes do not give the German away.
 */
export function WordHint({ hint, className = '' }: { hint?: string; className?: string }) {
  if (!hint) return null;
  return (
    <span lang="de" className={'inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-[13px] font-medium text-text-2 ' + className}>
      {hint}
    </span>
  );
}
