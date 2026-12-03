// The pages visited since the app was loaded, so that "back" never walks the browser out of the app.
let trail: string[] = [];
let viaBrowser = false; // the next page change comes from the browser's back or forward

if (typeof window !== 'undefined') window.addEventListener('popstate', () => { viaBrowser = true; });

export function recordPath(path: string) {
  const traversal = viaBrowser;
  viaBrowser = false;
  if (trail[trail.length - 1] === path) return;
  if (traversal && trail[trail.length - 2] === path) trail.pop();
  else trail.push(path);
}

export const canGoBackInApp = () => trail.length > 1;

export function resetTrail() {
  trail = [];
  viaBrowser = false;
}
