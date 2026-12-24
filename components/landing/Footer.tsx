import Link from "next/link";
import { COMMONS_FILE_PAGE } from "@/lib/samples";
import { styles } from "@/lib/styles";
import { cn } from "@/lib/utils";

const LINK = cn(styles.textLink, "inline-flex min-h-11 items-center text-paper focus-visible:outline-paper");

/**
 * Links, limits and credits, over the big stencil wordmark.
 * @returns The footer.
 */
export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-paper/15 bg-ink pb-10 pt-16 text-paper">
      <div className={styles.shell}>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-2">
          <Link href="/check" className={LINK}>Check a label</Link>
          <Link href="/sources" className={LINK}>Sources</Link>
          <a href="https://github.com/dr4ken-soul/Pestle" className={LINK}>Code on GitHub</a>
        </nav>
        <div className="mt-8 flex max-w-[68ch] flex-col gap-2 font-body text-[14px] leading-[1.5] text-paper/75">
          <p>Photos are not stored.</p>
          <p>Pestle checks public lists. It cannot confirm that a product is registered, genuine or safe to use. Always follow the label and NAFDAC guidance.</p>
          <p>
            <a href={COMMONS_FILE_PAGE} className="inline-block py-1 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-paper">
              Example photo: Lordcolus via Wikimedia Commons, CC BY 2.0.
            </a>
          </p>
          <p>Built for ForgeHacks December 2026.</p>
        </div>
      </div>
      <p aria-hidden="true" className={`${styles.footerWordmark} -mb-[0.12em] mt-12 select-none text-center`}>PESTLE</p>
    </footer>
  );
}
