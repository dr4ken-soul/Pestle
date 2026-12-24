import { Reveal } from "@/components/ui/Reveal";
import { styles } from "@/lib/styles";

/**
 * Why the check matters: one sourced figure. The band uncovers it whole as it is scrolled to, and it never counts up.
 * @returns The section.
 */
export function Why() {
  return (
    <section id="why" aria-labelledby="why-figure" className="bg-ink py-24 text-paper lg:py-32">
      <div className={`${styles.shell} grid items-end gap-8 lg:grid-cols-[auto_minmax(0,1fr)]`}>
        <h2 id="why-figure" className="contents">
          <span className={`${styles.giantFigure} text-paper`}><Reveal way="lift" isInline>20</Reveal></span>
          <span className="max-w-[30ch] font-body text-[22px] font-normal leading-[1.35] text-paper lg:pb-4 lg:text-[28px]">
            <Reveal delay={0.12} isInline>
              banned paraquat products were found on sale across 19 shops in Nigeria in May and June 2026, after the ban took effect.
            </Reveal>
          </span>
        </h2>
        <Reveal delay={0.2} className="lg:col-start-2">
          <p className="font-body text-[14px] leading-[1.5] text-paper/70">
            <a href="https://ageconsearch.umn.edu/record/404814" target="_blank" rel="noreferrer" className="inline-block py-1 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper">
              Source: Paraquat Watch Nigeria Project, 2026 report.
            </a>{" "}
            <a href="https://igrownews.com/paraquat-watch-nigeria-latest-news/" target="_blank" rel="noreferrer" className="inline-block py-1 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper">
              Figures as reported by iGrow News.
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
