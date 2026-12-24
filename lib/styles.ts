/** Shared class recipes from FRONTEND_SPEC.md 4.2 and 4.3. */
export const styles = {
  shell: "mx-auto w-full max-w-[1200px] px-5 sm:px-8",
  primaryButton:
    "inline-flex h-12 min-w-11 items-center justify-center gap-2 rounded-[2px] bg-ink px-5 font-body text-[16px] font-semibold text-paper transition-colors duration-100 hover:bg-[#2B2620] active:bg-black focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:bg-ink-muted disabled:text-paper-2",
  secondaryButton:
    "inline-flex h-12 items-center justify-center gap-2 rounded-[2px] border-2 border-ink px-5 font-body text-[16px] font-semibold text-ink transition-colors duration-100 hover:bg-paper-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:border-ink-muted disabled:text-ink-muted",
  textLink:
    "font-body font-semibold text-ink underline decoration-2 underline-offset-4 hover:decoration-[3px] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
  input:
    "h-12 w-full rounded-[2px] border-2 border-ink/40 bg-paper px-3 font-body text-[17px] text-ink placeholder:text-ink-muted focus-visible:border-ink focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus aria-[invalid=true]:border-banned",
  iconButton:
    "inline-flex size-11 shrink-0 items-center justify-center rounded-[2px] text-ink transition-colors duration-100 hover:bg-paper-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus",
  heroHeadline:
    "font-stamp font-extrabold uppercase leading-[0.86] tracking-[-0.01em] text-[56px] sm:text-[88px] lg:text-[144px]",
  giantFigure: "font-stamp font-black leading-[0.8] text-[160px] sm:text-[240px] lg:text-[320px]",
  sectionHeading: "font-stamp font-bold uppercase leading-[0.95] text-[40px] lg:text-[64px]",
  screenTitle: "font-stamp font-bold uppercase leading-[0.95] text-[32px] sm:text-[40px]",
  body: "font-body text-[17px] leading-[1.55] text-ink-soft",
  bodyStrong: "font-body font-semibold text-[17px] leading-[1.5] text-ink",
  small: "font-body text-[14px] leading-[1.5] text-ink-muted",
  label: "font-body font-semibold text-[13px] uppercase tracking-[0.08em] text-ink-muted",
  data: "font-mono text-[15px] leading-[1.4] tabular-nums text-ink",
  wordmark: "font-stamp font-black uppercase text-[22px] tracking-[0.04em] text-ink",
  footerWordmark: "font-stamp font-black uppercase leading-[0.8] text-[22vw] text-paper/90",
  ledgerRow: "grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 border-b border-rule py-3",
} as const;
