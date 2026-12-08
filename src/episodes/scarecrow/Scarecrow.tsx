/**
 * "IShowSpeed Lives in Grandad's Corn" (Dec 2026) - long-form 16:9, 1280x720, 60 fps, ~15:30.
 * One continuous story (no day cards). Each part of the story is its own file and registers its actors + shots into core.
 * No captions in the picture (user, Dec 8): subtitles are added on YouTube from the SUBTITLES.txt file.
 */
import React from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  useCurrentFrame,
} from "remotion";
import { RbxLoader } from "../../engine/roblox/Rbx";
import { loadClips } from "../../engine/roblox/Rig";
import { MODEL, ModelLoader } from "../../engine/roblox/Models";
import { ShotStack } from "../../engine/Shots";
import { makeTimeline } from "../../engine/timeline";
import { InkFrame } from "../../engine/ink/InkCaption";
import { ALL, cl, END, FPS, SHOT_INFO, SHOTS, TT } from "./core";
import { GlbLoader, SPEC } from "./Glb";
import FILES from "./facefiles.json";
import { PARTS } from "./parts";

export const SC_FPS = FPS;
export const SC_FRAMES = Math.round(END * FPS);
const tl = makeTimeline({ duration: END, lines: [] }, FPS);
void PARTS;
SHOTS.sort((a, b) => (a.at as number) - (b.at as number));

const WORDS = TT.lines.flatMap((l) => l.words.map((w) => ({ ...w })));
const clean = (s: string) => s.replace(/[",;:.!?]+$/g, "").replace(/^["]+/, "");
export const Caption: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const w = WORDS.find((x) => t >= x.start - 0.02 && t < x.end);
  if (!w) return null;
  const age = t - w.start;
  const s =
    age < 0.06
      ? 0.85 + (age / 0.06) * 0.2
      : age < 0.1
        ? 1.05 - ((age - 0.06) / 0.04) * 0.05
        : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 720 * 0.73,
          left: 0,
          right: 0,
          textAlign: "center",
          transform: `scale(${s})`,
        }}
      >
        <span
          style={{
            fontFamily: "Montserrat",
            fontWeight: 900,
            fontSize: 46,
            color: "#fff1b0",
            WebkitTextStroke: "6px #2a1a10",
            paintOrder: "stroke fill",
            textShadow: "0 4px 6px rgba(0,0,0,0.45)",
            letterSpacing: 0.5,
          }}
        >
          {clean(w.text)}
        </span>
      </div>
    </AbsoluteFill>
  );
};
const Fade: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const a = Math.max(cl(1 - t / 0.5), cl((t - (END - 1.4)) / 1.0));
  return a > 0 ? (
    <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${a})` }} />
  ) : null;
};
const ClipGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = React.useState(() => delayRender("clips"));
  const [ok, setOk] = React.useState(false);
  React.useEffect(() => {
    loadClips().then(() => {
      setOk(true);
      continueRender(h);
    });
  }, [h]);
  return ok ? <>{children}</> : null;
};
/** one master hold for the whole page: released only once the innermost content has mounted (nested loaders could
 * otherwise release their holds in between, and a frame got photographed empty) */
const MasterGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [h] = React.useState(() =>
    delayRender("scarecrow-all", { timeoutInMilliseconds: 300000 }),
  );
  return <ReadyCtx.Provider value={h}>{children}</ReadyCtx.Provider>;
};
const ReadyCtx = React.createContext<number>(-1);
const Ready: React.FC = () => {
  const h = React.useContext(ReadyCtx);
  React.useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => continueRender(h)),
    );
    return () => cancelAnimationFrame(id);
  }, [h]);
  return null;
};
const AVATAR_LIST = [
  ...new Set(
    Object.values(ALL).flatMap((c) => Object.values(c).map((a) => a.avatar)),
  ),
];
const MODELS = [
  MODEL.pine,
  MODEL.mainHouse,
  MODEL.smallHouse,
  MODEL.lamp,
  MODEL.bench,
  MODEL.trash,
  MODEL.bush,
  MODEL.mailbox,
  MODEL.flowerBush,
];
export const Scarecrow: React.FC = () => (
  <InkFrame>
    <MasterGate>
      <ClipGate>
        <ModelLoader ids={MODELS}>
          <GlbLoader ids={Object.keys(SPEC)}>
            <RbxLoader
              avatars={AVATAR_LIST}
              dir="rb/avatars"
              faces={FILES as Record<string, string>}
              faceDir="rb/faces4"
            >
              <AbsoluteFill style={{ backgroundColor: "#0b1230" }}>
                <ShotStack shots={SHOTS} tl={tl} real />
                {/* no burned-in captions: the user adds subtitles on YouTube (Dec 8) */}
                <Fade />
                <Ready />
              </AbsoluteFill>
            </RbxLoader>
          </GlbLoader>
        </ModelLoader>
      </ClipGate>
    </MasterGate>
  </InkFrame>
);
export const __DBG = { ALL, SHOTS, SHOT_INFO };
