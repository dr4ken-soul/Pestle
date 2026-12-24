import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/landing/Footer";
import { Nav } from "@/components/landing/Nav";
import { Grain } from "@/components/ui/Grain";
import nafdac from "@/data/nafdac-bans.json";
import pan from "@/data/pan-hhp-2024.json";
import who from "@/data/who-2019.json";
import { formatLong } from "@/lib/date";
import { COMMONS_FILE_PAGE } from "@/lib/samples";
import { styles } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Sources",
  description: "The three public lists Pestle checks, how it decides, what it cannot tell you, and who made the photo it shows.",
};

const LINK = `${styles.textLink} inline-block py-1 [overflow-wrap:anywhere]`;

/**
 * A link that opens the publisher's own page.
 * @param props The address and the words.
 * @returns The link.
 */
function Outside({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={LINK}>{children}</a>;
}

const LISTS: { id: string; title: string; rows: [string, ReactNode][] }[] = [
  {
    id: "nafdac", title: "NAFDAC bans",
    rows: [
      ["Edition", `Fifteen active ingredients, with every phase-out ended by ${formatLong(nafdac.in_force_from)}`],
      ["Published by", nafdac.published_by],
      ["Date", "Press release of 2 May 2023, and NAFDAC's notice on paraquat, chlorpyrifos and atrazine"],
      ["Licence", "No licence is stated. Pestle repeats the names and dates and links to the notice."],
      ["What it flags", "Active ingredients banned in Nigeria, with the date each ban began. Any match reads Banned."],
      ["Link", <><Outside href={nafdac.list_url}>NAFDAC press release, 2 May 2023</Outside><br /><Outside href="https://nafdac.gov.ng/?p=7401">NAFDAC notice on banned pesticides</Outside></>],
    ],
  },
  {
    id: "pan", title: "PAN list of highly hazardous pesticides",
    rows: [
      ["Edition", `December 2024, ${pan.rows.length} entries`],
      ["Published by", "Pesticide Action Network International"],
      ["Date", "December 2024"],
      ["Licence", "Copyright PAN International. Pestle repeats the names, CAS numbers and criteria and links to the list."],
      ["What it flags", "Pesticides that meet PAN's hazard criteria, such as fatal if inhaled, probably carcinogenic, or highly toxic to bees. Any match reads at least Highly hazardous."],
      ["Link", <Outside key="pan" href={pan.rows[0].source_url}>PAN International List of Highly Hazardous Pesticides, December 2024 (PDF)</Outside>],
    ],
  },
  {
    id: "who", title: "WHO hazard classes",
    rows: [
      ["Edition", `Recommended Classification of Pesticides by Hazard, 2019 edition, ${who.rows.length} entries`],
      ["Published by", "World Health Organization"],
      ["Date", "2019 edition, published in 2020"],
      ["Licence", <Outside key="licence" href="https://creativecommons.org/licenses/by-nc-sa/3.0/igo/">CC BY-NC-SA 3.0 IGO</Outside>],
      ["What it flags", "How dangerous an ingredient is to health over a short time. Classes Ia (extremely hazardous) and Ib (highly hazardous) read at least Highly hazardous. Classes II, III and U are shown but do not raise the verdict."],
      ["Link", <Outside key="who" href={who.list_url}>WHO publication page</Outside>],
    ],
  },
];

const RULES = [
  { title: "The worst ingredient decides", text: "If any ingredient is banned by NAFDAC, the slip reads Banned. If none is, but one is on the PAN list or in WHO class Ia or Ib, it reads Highly hazardous. Otherwise it reads Not on the lists." },
  { title: "Banned means banned, whatever the date", text: "The manufacture date never softens the verdict. It is shown beside the ban date as evidence." },
  { title: "You confirm first", text: "An AI model reads the label. No verdict is given until you have checked the ingredients and fixed anything it got wrong." },
  { title: "The NAFDAC number is only repeated", text: "It is shown as read from the label. Pestle does not verify it." },
];

/**
 * One list as a ledger table, with an anchor of its own.
 * @param props The anchor, the list's name and its lines.
 * @returns The table.
 */
function ListTable({ id, title, rows }: { id: string; title: string; rows: [string, ReactNode][] }) {
  return (
    <table id={id} className="w-full border-t-2 border-ink text-left">
      <caption className="pb-4 text-left font-stamp text-[28px] font-bold uppercase leading-[1] text-ink lg:text-[36px]">{title}</caption>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name} className="block border-b border-rule py-3 sm:table-row">
            <th scope="row" className={`${styles.label} block align-top sm:table-cell sm:w-[180px] sm:py-4 sm:pr-6`}>{name}</th>
            <td className="block pt-1 font-body text-[17px] leading-[1.5] text-ink sm:table-cell sm:py-3">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Where every claim comes from, how the verdict is reached and what Pestle cannot tell.
 * @returns The page.
 */
export default function SourcesPage() {
  return (
    <div className="relative bg-paper text-ink antialiased">
      <Grain />
      <Nav isSolid />
      <main className="relative z-10 mx-auto max-w-[880px] px-5 pb-24 pt-32 sm:px-8 lg:pb-32 lg:pt-40">
        <h1 className={styles.sectionHeading}>Sources</h1>
        <p className={`${styles.body} mt-4 max-w-[60ch]`}>
          Pestle checks each active ingredient against three public lists. Every row it holds keeps its source, its edition and the day it was copied, 24 December 2026.
        </p>
        <div className="mt-14 flex flex-col gap-16">
          {LISTS.map((list) => <ListTable key={list.id} {...list} />)}
        </div>

        <section aria-labelledby="decides" className="mt-20">
          <h2 id="decides" className={styles.screenTitle}>How Pestle decides</h2>
          <ol className="mt-6 border-t-2 border-ink">
            {RULES.map((rule) => (
              <li key={rule.title} className="border-b border-rule py-4">
                <h3 className={styles.bodyStrong}>{rule.title}</h3>
                <p className={`${styles.body} mt-1 max-w-[64ch]`}>{rule.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="limits" className="mt-20">
          <h2 id="limits" className={styles.screenTitle}>Limits</h2>
          <div className={`${styles.body} mt-6 flex max-w-[64ch] flex-col gap-4`}>
            <p>Pestle checks public lists. It cannot confirm that a product is registered, genuine or safe to use. Always follow the label and NAFDAC guidance.</p>
            <p>Not on the lists means only that no ingredient matched a ban, the PAN list or WHO classes Ia and Ib in the editions above. It is not a statement that a product is safe.</p>
            <p>A name that Pestle cannot match is marked on the slip and never changes the verdict. Lists change, so a slip carries the day it was checked and the editions it used.</p>
            <p>NAFDAC has also announced that fipronil, permethrin, cyfluthrin and amitraz will be kept for household use only, with crop products banned from 1 January 2027. That does not affect a verdict before that date.</p>
          </div>
        </section>

        <section aria-labelledby="credits" className="mt-20">
          <h2 id="credits" className={styles.screenTitle}>Image credits</h2>
          <div className={`${styles.body} mt-6 flex max-w-[64ch] flex-col gap-4`}>
            <p>
              Paraquat bottle in Changhua, Taiwan, 29 August 2011. Photo by Lordcolus, from <Outside href={COMMONS_FILE_PAGE}>Wikimedia Commons</Outside>, under{" "}
              <Outside href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</Outside>. Pestle shows it at a smaller size.
            </p>
            <p>The four sample labels were drawn for this demo. They are not real products.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
