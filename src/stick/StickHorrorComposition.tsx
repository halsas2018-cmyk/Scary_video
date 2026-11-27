import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  interpolate,
  useVideoConfig,
} from "remotion";
import { StickDaniel } from "./StickDaniel";
import { StickWoman } from "./StickWoman";
import { StickWindowCreature } from "./StickWindowCreature";
import { StickWardrobe } from "./StickWardrobe";
import { PhoneScreen, MessageItem } from "./PhoneScreen";
import { HorrorAtmosphere } from "./HorrorAtmosphere";
import { StickCaptions } from "./StickCaptions";
import { WordTimestamp } from "./types";

interface Props {
  words?: WordTimestamp[];
}

export const StickHorrorComposition: React.FC<Props> = ({ words: propWords }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Load words from static timestamps if not passed in props
  const [words, setWords] = React.useState<WordTimestamp[]>(propWords || []);

  React.useEffect(() => {
    if (words.length === 0) {
      fetch(staticFile("project_assets/timestamps.json"))
        .then((res) => res.json())
        .then((data) => setWords(data))
        .catch((err) => console.error("Error loading timestamps:", err));
    }
  }, [words.length]);

  // Determine current scene state & camera properties based on frame
  // Frame milestones:
  // 0-119: Room intro, Daniel sleeping
  // 119-206: First Knocks on window, Daniel freezes
  // 206-260: 3rd floor exterior perspective
  // 260-472: Daniel sits up, stares at rainy window, second knocks
  // 472-818: Phone vibrates, text conversation with Mom
  // 818-1161: Daniel's heart races, urgent warnings from Mom
  // 1161-1527: Door creaks open, woman enters with candle
  // 1527-1872: Shadow anomaly revealed, woman speaks
  // 1872-2251: Final text from real mom outside window, woman's chilling whisper
  // 2251-2459: Candle extinguished, darkness, silence
  // 2459-2575: Heavy knocks from wardrobe, glowing eyes, blackout

  // Camera coordinates & zoom
  let camScale = 1.0;
  let camX = 0;
  let camY = 0;
  let shake = 0;

  // Knock events (frames where glass/wardrobe knocks occur)
  const isKnock1 = frame >= 119 && frame < 180;
  const isKnock2 = frame >= 472 && frame < 533;
  const isKnock3 = frame >= 2459 && frame < 2573;

  if (isKnock1 || isKnock2) {
    shake = 6;
  } else if (isKnock3) {
    shake = 12;
  }

  // Camera choreography
  if (frame < 119) {
    // Intro wide shot of bedroom
    camScale = 1.0;
    camX = 0;
    camY = 0;
  } else if (frame < 206) {
    // Zoom toward window on first knocks
    camScale = interpolate(frame, [119, 145], [1.0, 1.25], { extrapolateRight: "clamp" });
    camX = interpolate(frame, [119, 145], [0, -80], { extrapolateRight: "clamp" });
    camY = interpolate(frame, [119, 145], [0, 80], { extrapolateRight: "clamp" });
  } else if (frame < 260) {
    // Third floor view (pulled down perspective)
    camScale = 1.1;
    camX = 50;
    camY = -120;
  } else if (frame < 472) {
    // Daniel sitting up and looking at window
    camScale = 1.15;
    camX = -40;
    camY = -50;
  } else if (frame < 818) {
    // Focus in on Daniel and Phone
    camScale = interpolate(frame, [472, 530], [1.15, 1.35], { extrapolateRight: "clamp" });
    camX = interpolate(frame, [472, 530], [-40, -120], { extrapolateRight: "clamp" });
    camY = interpolate(frame, [472, 530], [-50, -180], { extrapolateRight: "clamp" });
  } else if (frame < 1161) {
    // Panic racing
    camScale = 1.3;
    camX = -100;
    camY = -160;
  } else if (frame < 1527) {
    // Pan to bedroom door opening
    camScale = interpolate(frame, [1161, 1220], [1.3, 1.1], { extrapolateRight: "clamp" });
    camX = interpolate(frame, [1161, 1220], [-100, 80], { extrapolateRight: "clamp" });
    camY = interpolate(frame, [1161, 1220], [-160, -40], { extrapolateRight: "clamp" });
  } else if (frame < 1872) {
    // Close up on the strange shadow anomaly
    camScale = interpolate(frame, [1644, 1720], [1.1, 1.45], { extrapolateRight: "clamp" });
    camX = interpolate(frame, [1644, 1720], [80, 20], { extrapolateRight: "clamp" });
    camY = interpolate(frame, [1644, 1720], [-40, -160], { extrapolateRight: "clamp" });
  } else if (frame < 2251) {
    // Tension between woman and window
    camScale = 1.25;
    camX = 40;
    camY = -60;
  } else if (frame < 2412) {
    // Darkness descends
    camScale = 1.05;
    camX = 0;
    camY = 0;
  } else {
    // Final camera zoom on sinister wardrobe
    camScale = interpolate(frame, [2412, 2480], [1.05, 1.45], { extrapolateRight: "clamp" });
    camX = interpolate(frame, [2412, 2480], [0, 260], { extrapolateRight: "clamp" });
    camY = interpolate(frame, [2412, 2480], [0, -100], { extrapolateRight: "clamp" });
  }

  // Daniel Pose State Machine
  let danielPose: "sleeping" | "frozen" | "sitting" | "phone" | "shock" | "terror" = "sleeping";
  if (frame < 119) {
    danielPose = "sleeping";
  } else if (frame < 260) {
    danielPose = "frozen";
  } else if (frame < 533) {
    danielPose = "sitting";
  } else if (frame < 1161) {
    danielPose = "phone";
  } else if (frame < 1527) {
    danielPose = "shock";
  } else {
    danielPose = "terror";
  }

  // Candle State
  const candleLit = frame >= 1161 && frame < 2251;
  const shadowAnomaly = frame >= 1644;
  const smileLevel = frame < 1578 ? 0.3 : frame < 1872 ? 0.8 : 1.0;

  // Door State
  const doorOpenAmount = frame < 1161 ? 0 : interpolate(frame, [1161, 1230], [0, 1], { extrapolateRight: "clamp" });

  // Messages list with exact reveal frames
  const messages: MessageItem[] = useMemo(() => [
    {
      id: "m1",
      sender: "mom",
      text: "Daniel, are you awake?",
      visibleFrame: 569,
    },
    {
      id: "m2",
      sender: "daniel",
      text: "Yes. Why?",
      visibleFrame: 644,
    },
    {
      id: "m3",
      sender: "mom",
      text: "Don't look outside your window. Whatever happens, don't look.",
      visibleFrame: 698,
      isWarning: true,
    },
    {
      id: "m4",
      sender: "mom",
      text: "I'm serious. I'm downstairs. I can hear someone knocking on your window.",
      visibleFrame: 867,
      isUrgent: true,
    },
    {
      id: "m5",
      sender: "mom",
      text: "Don't trust the woman who just entered your room.",
      visibleFrame: 1428,
      isUrgent: true,
    },
    {
      id: "m6",
      sender: "mom",
      text: "I'm outside your window. PLEASE LET ME IN.",
      visibleFrame: 1934,
      isUrgent: true,
    },
  ], []);

  // Show phone screen overlay during text reading sections
  const showPhoneOverlay =
    (frame >= 533 && frame < 1161) ||
    (frame >= 1382 && frame < 1527) ||
    (frame >= 1872 && frame < 2047);

  const phoneVibrating =
    (frame >= 533 && frame < 569) ||
    (frame >= 1382 && frame < 1420) ||
    (frame >= 1872 && frame < 1920);

  // Lightning strikes at dramatic beats
  const lightningFrame =
    frame >= 130 && frame < 150
      ? 130
      : frame >= 485 && frame < 505
        ? 485
        : frame >= 1715 && frame < 1735
          ? 1715
          : frame >= 2465 && frame < 2485
            ? 2465
            : -100;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060911", overflow: "hidden" }}>
      {/* ----------------- AUDIO TRACKS ----------------- */}
      {/* 1. Main Voiceover Narration */}
      <Audio src={staticFile("project_assets/narration.mp3")} volume={1.0} />

      {/* 2. Dark Horror Ambient Drone (Looping continuous atmosphere) */}
      <Audio src={staticFile("sfx/horror_ambience.wav")} volume={0.4} />

      {/* 3. Timed Sound Effects */}
      {/* First Window Knocks */}
      <Sequence from={119} durationInFrames={75}>
        <Audio src={staticFile("sfx/glass_knocks.wav")} volume={0.85} />
      </Sequence>

      {/* Second Window Knocks */}
      <Sequence from={472} durationInFrames={75}>
        <Audio src={staticFile("sfx/glass_knocks.wav")} volume={0.9} />
      </Sequence>

      {/* Phone Vibrations */}
      <Sequence from={533} durationInFrames={40}>
        <Audio src={staticFile("sfx/phone_vibrate.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={1382} durationInFrames={40}>
        <Audio src={staticFile("sfx/phone_vibrate.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={1872} durationInFrames={40}>
        <Audio src={staticFile("sfx/phone_vibrate.wav")} volume={0.8} />
      </Sequence>

      {/* Heartbeat racing */}
      <Sequence from={818} durationInFrames={150}>
        <Audio src={staticFile("sfx/heartbeat.wav")} volume={0.8} />
      </Sequence>

      {/* Door creaks open */}
      <Sequence from={1161} durationInFrames={75}>
        <Audio src={staticFile("sfx/door_creak.wav")} volume={0.75} />
      </Sequence>

      {/* Candle blow out */}
      <Sequence from={2251} durationInFrames={45}>
        <Audio src={staticFile("sfx/candle_blow.wav")} volume={0.8} />
      </Sequence>

      {/* Final Wardrobe Heavy Knocks */}
      <Sequence from={2459} durationInFrames={100}>
        <Audio src={staticFile("sfx/wardrobe_knocks.wav")} volume={1.0} />
      </Sequence>

      {/* ----------------- VISUAL SCENE CONTAINER (CAMERA MOVEMENTS) ----------------- */}
      <div
        style={{
          position: "absolute",
          width: 1080,
          height: 1920,
          transform: `scale(${camScale}) translate(${camX}px, ${camY}px)`,
          transformOrigin: "center center",
          transition: "transform 0.1s ease-out",
        }}
      >
        {/* Room Background Wall & Floor */}
        <svg
          width="1080"
          height="1920"
          style={{ position: "absolute", top: 0, left: 0, zIndex: 1 }}
        >
          <defs>
            <linearGradient id="wallGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#080C16" />
              <stop offset="70%" stopColor="#101726" />
              <stop offset="100%" stopColor="#0A0E18" />
            </linearGradient>
            <linearGradient id="floorGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0D1117" />
              <stop offset="100%" stopColor="#05070B" />
            </linearGradient>
          </defs>

          {/* Wall */}
          <rect x="0" y="0" width="1080" height="1350" fill="url(#wallGradient)" />

          {/* Baseboard Moulding */}
          <rect x="0" y="1335" width="1080" height="25" fill="#1E293B" />
          <line x1="0" y1="1335" x2="1080" y2="1335" stroke="#334155" strokeWidth="2" />

          {/* Wooden Floor Planks */}
          <rect x="0" y="1350" width="1080" height="570" fill="url(#floorGradient)" />
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={i}
              x1={i * 155}
              y1="1350"
              x2={i * 180 - 60}
              y2="1920"
              stroke="#171F2C"
              strokeWidth="2"
            />
          ))}

          {/* Bedroom Door Frame on Right Side */}
          <g transform="translate(730, 720)">
            <rect
              x="0"
              y="0"
              width="240"
              height="630"
              fill="#060911"
              stroke="#334155"
              strokeWidth="12"
            />
            {/* Open Door Leaf */}
            <polygon
              points={`0,0 ${240 * (1 - doorOpenAmount * 0.7)},40 ${240 * (1 - doorOpenAmount * 0.7)},630 0,630`}
              fill="#1A1510"
              stroke="#3D2817"
              strokeWidth="6"
            />
          </g>
        </svg>

        {/* 3rd Floor Bedroom Window & Creature */}
        <StickWindowCreature
          x={140}
          y={360}
          scale={1.1}
          creatureVisible={frame >= 472 && frame < 533}
          knockingFrame={isKnock1 ? 119 : isKnock2 ? 472 : -100}
          lightningFrame={lightningFrame}
        />

        {/* Wardrobe on Left Side */}
        <StickWardrobe
          x={60}
          y={840}
          scale={0.95}
          knockingFrame={isKnock3 ? 2459 : -100}
          doorAjar={frame >= 2500}
          eyesGlow={frame >= 2510}
        />

        {/* Daniel's Bed & Nightstand */}
        <div style={{ position: "absolute", left: 340, top: 1100, zIndex: 5 }}>
          <svg width="450" height="260" viewBox="0 0 450 260" style={{ overflow: "visible" }}>
            {/* Wooden Headboard */}
            <rect x="0" y="20" width="28" height="220" rx="4" fill="#3E2723" stroke="#5D4037" strokeWidth="4" />
            {/* Mattress Base */}
            <rect x="25" y="110" width="280" height="110" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="4" />
            {/* Blanket */}
            <path
              d="M 50 120 Q 180 110 305 125 L 305 220 L 50 220 Z"
              fill="#0F172A"
              stroke="#2563EB"
              strokeWidth="3"
            />
            {/* Pillow */}
            <rect x="35" y="90" width="65" height="40" rx="8" fill="#475569" stroke="#64748B" strokeWidth="2" />

            {/* Nightstand Table */}
            <rect x="330" y="130" width="100" height="110" rx="4" fill="#2E1C11" stroke="#4D2E1C" strokeWidth="4" />
            {/* Digital Clock showing 02:13 */}
            <rect x="345" y="105" width="70" height="28" rx="4" fill="#000000" stroke="#475569" strokeWidth="2" />
            <text
              x="380"
              y="124"
              fill="#EF4444"
              fontSize="14"
              fontFamily="'Courier New', monospace"
              fontWeight="900"
              textAnchor="middle"
              filter="drop-shadow(0 0 5px #DC2626)"
            >
              02:13
            </text>
          </svg>
        </div>

        {/* Daniel Stick Figure */}
        <StickDaniel
          pose={danielPose}
          x={danielPose === "sleeping" ? 440 : 470}
          y={danielPose === "sleeping" ? 1160 : 1100}
          scale={1.05}
          tremble={frame >= 119}
          heartbeat={frame >= 818 && frame < 1161}
        />

        {/* The Mother / Woman by the Doorway */}
        {frame >= 1161 && (
          <StickWoman
            x={760}
            y={1060}
            scale={1.12}
            candleLit={candleLit}
            shadowAnomaly={shadowAnomaly}
            smileLevel={smileLevel}
            whispering={frame >= 1282 && frame < 1352}
          />
        )}
      </div>

      {/* ----------------- PHONE SCREEN OVERLAY ----------------- */}
      {showPhoneOverlay && (
        <PhoneScreen
          x={320}
          y={520}
          scale={0.98}
          vibrating={phoneVibrating}
          messages={messages}
        />
      )}

      {/* ----------------- HORROR ATMOSPHERE & LIGHTING ----------------- */}
      <HorrorAtmosphere
        candleLit={candleLit}
        candleX={760}
        candleY={960}
        lightningFrame={lightningFrame}
        shake={shake}
      />

      {/* Total Blackout Phase when Candle goes out */}
      {frame >= 2251 && frame < 2412 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 22,
            backgroundColor: "rgba(2, 4, 8, 0.94)",
          }}
        />
      )}

      {/* Final black out frame at end */}
      {frame >= 2565 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 40,
            backgroundColor: "#000000",
          }}
        />
      )}

      {/* ----------------- KINETIC CAPTIONS ----------------- */}
      {words.length > 0 && <StickCaptions words={words} />}
    </AbsoluteFill>
  );
};
