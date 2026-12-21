/** Tiny one-shot signal: page animations wait for the opening sequence to hand over. */
let done = false;
const waiters: Array<() => void> = [];
export const introDone = () => done;
export function finishIntro() {
  if (done) return;
  done = true;
  document.documentElement.classList.add("intro-done");
  waiters.splice(0).forEach((f) => f());
}
export function onIntroDone(fn: () => void) {
  if (done) { fn(); return () => {}; }
  waiters.push(fn);
  return () => { const i = waiters.indexOf(fn); if (i >= 0) waiters.splice(i, 1); };
}
