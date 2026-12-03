// Which pages get the shell's back button, and where it leads when there is no earlier page in the app
// (opened from a link, a bookmark or after a reload).

const WITHOUT_BUTTON = [
  /^\/(welcome|offline)?$/,
  // these pages draw their own return link
  /^\/speak\/.+/,
  /^\/specials\/.+/,
  /^\/dictionary\/.+/,
  /^\/exams\/.+/,
  /^\/(settings|account)$/,
  /^\/textbook\/read\/.+/,
];

const PARENTS: [RegExp, string][] = [
  [/^\/lesson\//, '/path'],
  [/^\/(textbook|dictionary|exams)$/, '/library'],
  [/^\/statistics$/, '/me'],
  [/^\/(speak|specials|write|practice\/review|games\/.+)$/, '/practice'],
];

export function backFallback(pathname: string): string | null {
  if (WITHOUT_BUTTON.some((re) => re.test(pathname))) return null;
  return PARENTS.find(([re]) => re.test(pathname))?.[1] ?? '/';
}
