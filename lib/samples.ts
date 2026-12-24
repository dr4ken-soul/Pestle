export type Sample = {
  id: string;
  name: string;
  image: string;
  /** Shown on the card, so nobody mistakes a drawing for a real product. */
  note: string;
  isRealPhoto?: boolean;
};

export const COMMONS_PHOTO_ID = "commons-paraquat-changhua";
export const COMMONS_FILE_PAGE = "https://commons.wikimedia.org/wiki/File:Bottle_of_Paraquat_as_pesticide,_at_Changhua_20110829.jpg";
export const COMMONS_CREDIT = "Photo: Lordcolus, CC BY 2.0.";

/** The four labels drawn for this demo. */
export const DEMO_SAMPLES: Sample[] = [
  { id: "sample-paraquat", name: "Demo Weedclear 200 SL", image: "/samples/sample-paraquat.png", note: "Paraquat dichloride 276 g/L" },
  { id: "sample-atrazine", name: "Demo Cornguard 500 SC", image: "/samples/sample-atrazine.png", note: "Atrazine 500 g/L" },
  { id: "sample-glyphosate", name: "Demo Clearline 360 SL", image: "/samples/sample-glyphosate.png", note: "Glyphosate 360 g/L" },
  { id: "sample-clear", name: "Demo Leafguard 250 SC", image: "/samples/sample-clear.png", note: "Azoxystrobin 250 g/L" },
];

/** Every card in the samples sheet, with the real photo first. */
export const SAMPLES: Sample[] = [
  { id: COMMONS_PHOTO_ID, name: "Real photo: paraquat bottle, Taiwan", image: `/samples/${COMMONS_PHOTO_ID}.jpg`, note: COMMONS_CREDIT, isRealPhoto: true },
  ...DEMO_SAMPLES,
];

/**
 * Finds a sample by its id.
 * @param id The id from a card or the address bar.
 * @returns The sample, or undefined.
 */
export function findSample(id: string | null): Sample | undefined {
  return SAMPLES.find((sample) => sample.id === id);
}
