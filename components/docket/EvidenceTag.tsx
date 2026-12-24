import { styles } from "@/lib/styles";

/**
 * The photo clipped to the docket on wide screens. It hangs below the stamp so the verdict stays readable.
 * @param props The photo, or nothing on a shared slip, and the action that opens it.
 * @returns The tag.
 */
export function EvidenceTag({ photoUrl, onOpen }: { photoUrl?: string; onOpen?: () => void }) {
  const frame = "absolute -right-16 top-[236px] z-10 hidden w-[180px] rotate-[3deg] border-2 border-ink bg-paper p-1 lg:block";
  const pin = <span aria-hidden="true" className="absolute left-1/2 top-[-7px] h-3 w-0.5 bg-ink" />;
  if (!photoUrl) {
    return (
      <div className={frame}>
        {pin}
        <p className={`${styles.small} px-2 py-4 text-center`}>Photo not included</p>
      </div>
    );
  }
  // The photo is an object URL held in memory, so the image optimiser cannot and must not see it.
  const image = <img src={photoUrl} alt="" className="aspect-[4/3] w-full object-cover object-top" />;
  if (!onOpen) return <div className={frame}>{pin}{image}</div>;
  return (
    <button
      type="button" onClick={onOpen} aria-label="Open the label photo"
      className={`${frame} focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus`}
    >
      {pin}
      {image}
    </button>
  );
}
