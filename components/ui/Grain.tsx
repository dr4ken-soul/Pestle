/**
 * Static paper grain fixed behind the content.
 * @returns A decorative layer.
 */
export function Grain() {
  return <div aria-hidden="true" className="print-hidden grain pointer-events-none fixed inset-0 z-0 opacity-[0.035] mix-blend-multiply" />;
}
