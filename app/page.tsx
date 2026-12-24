import { Checks } from "@/components/landing/Checks";
import { Closing } from "@/components/landing/Closing";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { How } from "@/components/landing/How";
import { Nav } from "@/components/landing/Nav";
import { Why } from "@/components/landing/Why";
import { OperaMiniNotice } from "@/components/ui/OperaMiniNotice";
import { exampleSlip } from "@/lib/example";
import { COMMONS_PHOTO_ID, findSample } from "@/lib/samples";

/**
 * The landing page. Its example slip is worked out here by the same rules as the app.
 * @returns The page.
 */
export default function LandingPage() {
  const slip = exampleSlip();
  const photoUrl = findSample(COMMONS_PHOTO_ID)?.image ?? "";
  return (
    <div className="bg-paper text-ink antialiased">
      <OperaMiniNotice />
      <Nav />
      <main>
        <Hero slip={slip} photoUrl={photoUrl} />
        <Why />
        <How slip={slip} photoUrl={photoUrl} />
        <Checks />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
