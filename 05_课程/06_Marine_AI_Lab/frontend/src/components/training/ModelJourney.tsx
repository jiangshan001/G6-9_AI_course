import type { CSSProperties } from "react";
import { CheckCircle2, CircleDot, GitFork, Image as ImageIcon, Layers3, ScanLine } from "lucide-react";

import modelJourneyBackground from "../../assets/model-journey-background.png";
import type { TrainingJob } from "../../types/api";

const stages = [
  { label: "Input Image", detail: "Marine debris frame", icon: ImageIcon },
  { label: "Backbone", detail: "Feature extraction", icon: Layers3 },
  { label: "Neck", detail: "Feature fusion", icon: GitFork },
  { label: "Detection Head", detail: "Object candidates", icon: ScanLine },
  { label: "Prediction", detail: "Boxes + confidence", icon: CircleDot },
];

const inputStreams = [
  "M 18 112 C 148 112 214 153 394 216",
  "M 18 160 C 148 160 224 181 394 222",
  "M 18 208 C 150 208 237 210 394 226",
  "M 18 254 C 150 254 237 245 394 232",
  "M 18 302 C 148 302 224 272 394 238",
  "M 18 350 C 148 350 214 305 394 244",
];

const fusionStreams = [
  "M 394 216 C 438 218 446 224 486 230",
  "M 394 222 C 438 222 450 226 486 230",
  "M 394 226 C 438 226 451 229 486 230",
  "M 394 232 C 438 232 450 231 486 230",
  "M 394 238 C 438 238 446 235 486 230",
  "M 394 244 C 438 244 446 237 486 230",
  "M 514 230 C 550 222 560 204 606 190",
  "M 514 230 C 552 226 564 222 606 214",
  "M 514 230 C 552 230 567 230 606 230",
  "M 514 230 C 552 234 564 238 606 246",
  "M 514 230 C 550 238 560 256 606 270",
];

const outputStreams = [
  "M 606 190 C 702 146 788 110 980 98",
  "M 606 214 C 712 184 802 164 980 156",
  "M 606 230 C 724 230 810 230 980 230",
  "M 606 246 C 712 276 802 296 980 304",
  "M 606 270 C 702 314 788 350 980 362",
];

const featurePlanes = [
  { x: 258, y: 104, width: 46, height: 252, className: "journey-plane--backbone" },
  { x: 316, y: 84, width: 50, height: 292, className: "journey-plane--backbone" },
  { x: 378, y: 118, width: 42, height: 224, className: "journey-plane--backbone" },
  { x: 560, y: 108, width: 44, height: 244, className: "journey-plane--head" },
  { x: 622, y: 88, width: 48, height: 284, className: "journey-plane--head" },
  { x: 688, y: 126, width: 42, height: 208, className: "journey-plane--head" },
];

const predictionBoxes = [
  { x: 820, y: 142, width: 74, height: 42 },
  { x: 858, y: 252, width: 92, height: 58 },
  { x: 746, y: 296, width: 54, height: 34 },
];

export function ModelJourney({ job }: { job?: TrainingJob }) {
  const status = job?.status ?? "idle";
  const running = status === "running" || status === "queued";
  const completed = status === "completed";
  const progress = job?.current_epoch && job.total_epochs ? Math.min(1, job.current_epoch / job.total_epochs) : 0;
  const style = { "--journey-progress": String(progress) } as CSSProperties;

  return (
    <section className={`model-journey-view model-journey-view--${status}`} style={style} aria-label="Schematic Model View">
      <header>
        <div><span>Schematic Model View</span><strong>Model Journey</strong></div>
        <p>{completed ? <><CheckCircle2 size={16} /> Training completed</> : running ? <><span className="journey-live-dot" /> Information flow running</> : status === "paused" ? "Flow paused" : "Starts when a local experiment runs"}</p>
      </header>
      <div className="journey-stage-rail">{stages.map(({ label, detail, icon: Icon }, index) => <div className="journey-stage" key={label}><span className="journey-stage__number">{index + 1}</span><div><strong>{label}</strong><small>{detail}</small></div><Icon size={16} /></div>)}</div>
      <figure className="journey-visual">
        <img src={modelJourneyBackground} alt="Deep-sea image beneath a simplified model-flow schematic" />
        <svg className="journey-network" viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="journey-stream-gradient" x1="0" x2="1">
              <stop offset="0" stopColor="#79f4ec" stopOpacity="0.08" />
              <stop offset="0.5" stopColor="#b9fffb" stopOpacity="0.92" />
              <stop offset="1" stopColor="#4ccbd2" stopOpacity="0.18" />
            </linearGradient>
            <pattern id="journey-grid-pattern" width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#7cebe6" strokeOpacity="0.16" strokeWidth="0.8" />
            </pattern>
          </defs>
          <g className="journey-feature-planes">
            {featurePlanes.map((plane, index) => <rect key={`${plane.x}-${index}`} className={`journey-plane ${plane.className}`} x={plane.x} y={plane.y} width={plane.width} height={plane.height} rx="4" fill="url(#journey-grid-pattern)" />)}
          </g>
          <g className="journey-streams journey-streams--input">{inputStreams.map((path, index) => <path key={path} className="journey-stream" d={path} pathLength="1" style={{ "--stream-delay": `${index * 0.23}s` } as CSSProperties} />)}</g>
          <g className="journey-streams journey-streams--fusion">{fusionStreams.map((path, index) => <path key={path} className="journey-stream" d={path} pathLength="1" style={{ "--stream-delay": `${index * 0.13}s` } as CSSProperties} />)}</g>
          <g className="journey-streams journey-streams--output">{outputStreams.map((path, index) => <path key={path} className="journey-stream" d={path} pathLength="1" style={{ "--stream-delay": `${index * 0.2}s` } as CSSProperties} />)}</g>
          <g className="journey-fusion-core"><circle cx="500" cy="230" r="35" /><circle cx="500" cy="230" r="13" /><circle cx="500" cy="230" r="4" /></g>
          <g className="journey-network-nodes">{[216, 230, 244].map((y) => <circle key={y} cx="394" cy={y} r="4" />)}{[190, 214, 230, 246, 270].map((y) => <circle key={y} cx="606" cy={y} r="4" />)}</g>
          <g className="journey-prediction-boxes">{predictionBoxes.map((box) => <rect key={`${box.x}-${box.y}`} {...box} rx="3" />)}</g>
        </svg>
        <div className="journey-visual-label journey-visual-label--input">Input Image</div>
        <div className="journey-visual-label journey-visual-label--backbone">Backbone</div>
        <div className="journey-visual-label journey-visual-label--neck">Neck / fusion</div>
        <div className="journey-visual-label journey-visual-label--head">Detection Head</div>
        <div className="journey-visual-label journey-visual-label--prediction">Prediction</div>
        <figcaption>Schematic only: simplified information flow, not an actual tensor visualization.</figcaption>
      </figure>
    </section>
  );
}
