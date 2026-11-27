import React from "react";
import { useCurrentFrame } from "remotion";

export interface StickWardrobeProps {
  x?: number;
  y?: number;
  scale?: number;
  knockingFrame?: number;
  doorAjar?: boolean; // opens a sinister crack
  eyesGlow?: boolean; // sinister eyes peering out
}

export const StickWardrobe: React.FC<StickWardrobeProps> = ({
  x = 100,
  y = 860,
  scale = 1.0,
  knockingFrame = -100,
  doorAjar = false,
  eyesGlow = false,
}) => {
  const frame = useCurrentFrame();

  // Violent vibration on knocks
  const framesSinceKnock = frame - knockingFrame;
  const isKnocking = framesSinceKnock >= 0 && framesSinceKnock < 35;
  const shakeX = isKnocking ? Math.sin(frame * 3.8) * 8 : 0;
  const shakeY = isKnocking ? Math.cos(frame * 4.2) * 5 : 0;

  // Door opening crack
  const crackWidth = doorAjar ? 24 : 3;

  return (
    <div
      style={{
        position: "absolute",
        left: x + shakeX,
        top: y + shakeY,
        transform: `scale(${scale})`,
        transformOrigin: "bottom center",
      }}
    >
      <svg width="360" height="620" viewBox="0 0 360 620" style={{ overflow: "visible" }}>
        {/* Wardrobe Outer Frame */}
        <rect
          x="10"
          y="10"
          width="340"
          height="590"
          rx="6"
          fill="#1C130D"
          stroke="#422006"
          strokeWidth="10"
          filter="drop-shadow(0 15px 35px rgba(0, 0, 0, 0.9))"
        />

        {/* Top Cornice Header */}
        <polygon points="0,20 360,20 340,5 20,5" fill="#2E1609" stroke="#54280B" strokeWidth="3" />

        {/* Inner Void / Dark Interior visible through door gap */}
        <rect x="25" y="35" width="310" height="545" fill="#000000" />

        {/* Sinister Red/Yellow Eyes peering from deep inside wardrobe crack */}
        {eyesGlow && (
          <g transform={`translate(${180 - crackWidth / 2 + 6}, 280)`}>
            {/* Left Eye */}
            <circle
              cx="-12"
              cy="0"
              r="4.5"
              fill="#EF4444"
              filter="drop-shadow(0 0 10px #DC2626)"
            />
            <circle cx="-12" cy="0" r="1.8" fill="#FEF08A" />
            {/* Right Eye */}
            <circle
              cx="12"
              cy="0"
              r="4.5"
              fill="#EF4444"
              filter="drop-shadow(0 0 10px #DC2626)"
            />
            <circle cx="12" cy="0" r="1.8" fill="#FEF08A" />
          </g>
        )}

        {/* Left Wardrobe Door */}
        <rect
          x="25"
          y="35"
          width={155 - crackWidth}
          height="545"
          fill="#2C1B12"
          stroke="#452718"
          strokeWidth="4"
        />
        {/* Left door decorative bevel panel */}
        <rect
          x="45"
          y="65"
          width={115 - crackWidth}
          height="220"
          fill="#22150E"
          stroke="#3B2215"
          strokeWidth="3"
        />
        <rect
          x="45"
          y="320"
          width={115 - crackWidth}
          height="230"
          fill="#22150E"
          stroke="#3B2215"
          strokeWidth="3"
        />
        {/* Left Door Brass Handle */}
        <rect x={170 - crackWidth - 14} y="295" width="8" height="26" rx="4" fill="#CA8A04" />

        {/* Right Wardrobe Door */}
        <rect
          x={180 + crackWidth}
          y="35"
          width={155 - crackWidth}
          height="545"
          fill="#2C1B12"
          stroke="#452718"
          strokeWidth="4"
        />
        {/* Right door decorative bevel panel */}
        <rect
          x={195 + crackWidth}
          y="65"
          width={115 - crackWidth}
          height="220"
          fill="#22150E"
          stroke="#3B2215"
          strokeWidth="3"
        />
        <rect
          x={195 + crackWidth}
          y="320"
          width={115 - crackWidth}
          height="230"
          fill="#22150E"
          stroke="#3B2215"
          strokeWidth="3"
        />
        {/* Right Door Brass Handle */}
        <rect x={180 + crackWidth + 6} y="295" width="8" height="26" rx="4" fill="#CA8A04" />

        {/* Knock Shock Impact Visual */}
        {isKnocking && (
          <g transform="translate(180, 310)">
            <circle
              cx="0"
              cy="0"
              r={framesSinceKnock * 3}
              fill="none"
              stroke="#EF4444"
              strokeWidth="4"
              opacity={1 - framesSinceKnock / 35}
            />
            <text
              x="0"
              y="-40"
              fill="#EF4444"
              fontSize="24"
              fontWeight="900"
              fontFamily="Impact, sans-serif"
              textAnchor="middle"
              filter="drop-shadow(0 0 10px #7F1D1D)"
            >
              KNOCK!
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
