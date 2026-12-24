import { createRoot } from "react-dom/client";
import { GalaxyMockup } from "react-3d-mockups";

const DEGREE = Math.PI / 180;
const SHOTS: Record<string, string> = {
  read: new URL("../captures/read.png", import.meta.url).href,
  confirm: new URL("../captures/confirm.png", import.meta.url).href,
  slip: new URL("../captures/slip.png", import.meta.url).href,
};

/**
 * One angled phone with a real capture on its screen, below the camera.
 * @param props The capture's name and the phone's turn in degrees.
 * @returns The phone.
 */
function Phone({ shot, turn }: { shot: string; turn: number }) {
  return (
    <GalaxyMockup rotation={[-6 * DEGREE, turn * DEGREE, 0]} controls={false} resolution={390} surfaceBackground="#F4EFE4" color="#1A1712">
      <img src={SHOTS[shot]} alt="" style={{ display: "block", width: "100%", marginTop: 34 }} />
    </GalaxyMockup>
  );
}

const params = new URLSearchParams(window.location.search);
const shots = (params.get("shots") ?? "read").split(",");
document.body.style.background = params.get("paper") ? "#EAE2D0" : "transparent";
createRoot(document.getElementById("root")!).render(
  <div className="row">
    {shots.map((shot, index) => <Phone key={shot} shot={shot} turn={shots.length === 1 ? 18 : 18 - index * 18} />)}
  </div>,
);
