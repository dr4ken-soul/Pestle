import Link from "next/link";
import { styles } from "@/lib/styles";

const LISTS = [
  { mark: "NAFDAC", name: "NAFDAC bans", text: "Fifteen active ingredients are banned in Nigeria, including paraquat, chlorpyrifos and atrazine. Every phase-out period ended on 1 January 2026." },
  { mark: "PAN", name: "PAN list of highly hazardous pesticides", text: "December 2024 edition, PAN International." },
  { mark: "WHO", name: "WHO hazard classes", text: "Recommended Classification of Pesticides by Hazard, 2019 edition." },
];

const LINE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "square", strokeLinejoin: "miter" } as const;

/**
 * One stencil-lettered drum of the capability map.
 * @param props The drum's position and lettering.
 * @returns The drum.
 */
function Drum({ x, y, mark }: { x: number; y: number; mark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 16V168C0 176.8 40.3 184 90 184S180 176.8 180 168V16" fill="var(--color-paper)" stroke="none" />
      <ellipse cx="90" cy="16" rx="90" ry="16" fill="var(--color-paper)" stroke="none" />
      <g {...LINE}>
        <ellipse cx="90" cy="16" rx="90" ry="16" />
        <path d="M0 16V168C0 176.8 40.3 184 90 184S180 176.8 180 168V16" />
        <path d="M0 60C0 68.8 40.3 76 90 76S180 68.8 180 60M0 124C0 132.8 40.3 140 90 140S180 132.8 180 124" />
      </g>
      <text x="90" y="122" textAnchor="middle" className="fill-ink font-stamp text-[44px] font-black">{mark}</text>
    </g>
  );
}

/**
 * The map on wide screens: a label feeds three drums, and the drums feed one stamped verdict.
 * @returns A decorative SVG. The list beside it carries the same content.
 */
function WideMap() {
  return (
    <svg viewBox="0 0 1136 640" aria-hidden="true" className="hidden h-auto w-full text-ink lg:block">
      <g {...LINE}>
        <path d="M176 320H248M248 104V536M248 104H336M248 320H336M248 536H336" />
        <path d="M516 104H848M516 320H848M516 536H848" strokeDasharray="2 6" />
        <path d="M848 104V536M848 320H912" />
      </g>
      <g {...LINE}>
        <path d="M16 200H176V440H16Z" fill="var(--color-paper)" />
        <path d="M16 232H176M40 264H152M40 288H152M40 312H104" />
        <path d="M32 344H160V408H32Z" />
      </g>
      <text x="96" y="222" textAnchor="middle" className="fill-ink font-body text-[14px] font-semibold">Your label</text>
      <text x="96" y="384" textAnchor="middle" className="fill-ink font-stamp text-[24px] font-black">200 SL</text>
      {LISTS.map((list, index) => <Drum key={list.mark} x={336} y={12 + index * 216} mark={list.mark} />)}
      <g transform="rotate(-4 1012 320)">
        <path d="M914 274H1110V366H914Z" fill="none" stroke="var(--color-banned)" strokeWidth="5" />
        <text x="1012" y="340" textAnchor="middle" className="fill-banned font-stamp text-[56px] font-black">BANNED</text>
      </g>
      <text x="1012" y="412" textAnchor="middle" className="fill-ink font-body text-[16px] font-semibold">Your verdict, with its source</text>
    </svg>
  );
}

/**
 * What Pestle compares each ingredient against.
 * @returns The section.
 */
export function Checks() {
  return (
    <section id="checks" aria-labelledby="checks-title" className="bg-paper-2 py-24 lg:py-32">
      <div className={styles.shell}>
        <h2 id="checks-title" className={`${styles.sectionHeading} max-w-[14ch]`}>Checked against three public lists</h2>
        <div className="relative mt-12 lg:mt-16">
          <WideMap />
          <ol className="flex flex-col lg:absolute lg:inset-0">
            <li className="border-2 border-ink bg-paper p-4 font-body text-[17px] font-semibold text-ink lg:sr-only">Your label</li>
            {LISTS.map((list, index) => (
              <li
                key={list.mark}
                className={`relative pt-8 before:absolute before:left-6 before:top-0 before:h-8 before:w-[1.5px] before:bg-ink lg:absolute lg:left-[47.2%] lg:w-[25.5%] lg:bg-paper-2 lg:py-2 lg:pt-2 lg:before:hidden ${["lg:top-[16.25%] lg:-translate-y-1/2", "lg:top-1/2 lg:-translate-y-1/2", "lg:top-[83.75%] lg:-translate-y-1/2"][index]}`}
              >
                <div className="border-2 border-ink bg-paper p-4 lg:border-0 lg:bg-transparent lg:p-0">
                  <h3 className={styles.bodyStrong}>
                    <span aria-hidden="true" className="mb-1 block font-stamp text-[32px] font-black leading-none lg:hidden">{list.mark}</span>
                    {list.name}
                  </h3>
                  <p className={`${styles.body} mt-1 text-[16px]`}>{list.text}</p>
                </div>
              </li>
            ))}
            <li className="relative pt-8 before:absolute before:left-6 before:top-0 before:h-8 before:w-[1.5px] before:bg-ink lg:sr-only">
              <span className="block border-[5px] border-ink p-4 font-body text-[17px] font-semibold text-ink">Your verdict, with its source</span>
            </li>
          </ol>
        </div>
        <Link href="/sources" className={`${styles.textLink} mt-10 inline-flex min-h-11 items-center text-[17px]`}>See every source</Link>
      </div>
    </section>
  );
}
