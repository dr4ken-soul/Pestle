import Link from "next/link";
import { ChecksMap } from "@/components/landing/ChecksMap";
import { Reveal } from "@/components/ui/Reveal";
import { styles } from "@/lib/styles";

const LISTS = [
  { mark: "NAFDAC", name: "NAFDAC bans", text: "Fifteen active ingredients are banned in Nigeria, including paraquat, chlorpyrifos and atrazine. Every phase-out period ended on 1 January 2026." },
  { mark: "PAN", name: "PAN list of highly hazardous pesticides", text: "December 2024 edition, PAN International." },
  { mark: "WHO", name: "WHO hazard classes", text: "Recommended Classification of Pesticides by Hazard, 2019 edition." },
];

/**
 * What Pestle compares each ingredient against.
 * @returns The section.
 */
export function Checks() {
  return (
    <section id="checks" aria-labelledby="checks-title" className="bg-paper-2 py-24 lg:py-32">
      <div className={styles.shell}>
        <h2 id="checks-title" className={`${styles.sectionHeading} max-w-[14ch]`}><Reveal way="wipe" isInline>Checked against three public lists</Reveal></h2>
        <div className="relative mt-12 lg:mt-16">
          <ChecksMap marks={LISTS.map((list) => list.mark)} />
          <ol className="flex flex-col lg:absolute lg:inset-0">
            <li className="border-2 border-ink bg-paper p-4 font-body text-[17px] font-semibold text-ink lg:sr-only">Your label</li>
            {LISTS.map((list, index) => (
              <li
                key={list.mark}
                className={`relative pt-8 before:absolute before:left-6 before:top-0 before:h-8 before:w-[1.5px] before:bg-ink lg:absolute lg:left-[47.2%] lg:w-[25.5%] lg:bg-paper-2 lg:py-2 lg:pt-2 lg:before:hidden ${["lg:top-[16.25%] lg:-translate-y-1/2", "lg:top-1/2 lg:-translate-y-1/2", "lg:top-[83.75%] lg:-translate-y-1/2"][index]}`}
              >
                <Reveal delay={index * 0.06}>
                  <div className="border-2 border-ink bg-paper p-4 lg:border-0 lg:bg-transparent lg:p-0">
                    <h3 className={styles.bodyStrong}>
                      <span aria-hidden="true" className="mb-1 block font-stamp text-[32px] font-black leading-none lg:hidden">{list.mark}</span>
                      {list.name}
                    </h3>
                    <p className={`${styles.body} mt-1 text-[16px]`}>{list.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
            <li className="relative pt-8 before:absolute before:left-6 before:top-0 before:h-8 before:w-[1.5px] before:bg-ink lg:sr-only">
              <Reveal><span className="block border-[5px] border-ink p-4 font-body text-[17px] font-semibold text-ink">Your verdict, with its source</span></Reveal>
            </li>
          </ol>
        </div>
        <Link href="/sources" className={`${styles.textLink} mt-10 inline-flex min-h-11 items-center text-[17px]`}>See every source</Link>
      </div>
    </section>
  );
}
