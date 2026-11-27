import React from "react";
import { useCurrentFrame } from "remotion";

export interface StickWomanProps {
  x?: number;
  y?: number;
  scale?: number;
  candleLit?: boolean;
  shadowAnomaly?: boolean;
  smileLevel?: number; // 0 to 1
  whispering?: boolean;
}

export const StickWoman: React.FC<StickWomanProps> = ({
  x = 760,
  y = 1050,
  scale = 1.0,
  candleLit = true,
  shadowAnomaly = false,
  smileLevel = 0.5,
  whispering = false,
}) => {
  const frame = useCurrentFrame();

  // Subtle breathing / swaying
  const sway = Math.sin(frame * 0.08) * 1.5;

  // Candle flame flicker
  const flameWobble = Math.sin(frame * 0.7) * 3 + Math.cos(frame * 1.3) * 2;
  const flameHeight = 16 + Math.sin(frame * 0.5) * 3;

  // Smile width & curve
  const mouthWidth = 14 + smileLevel * 18;
  const mouthCurve = 4 + smileLevel * 14;

  // Head coordinates
  const headX = 0 + sway;
  const headY = -150;
  const sX = 0;
  const sY = -110;

  // Candle position (held in left hand)
  const candleHandX = -45;
  const candleHandY = -70;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "bottom center",
      }}
    >
      <svg width="600" height="600" viewBox="-300 -300 600 600" style={{ overflow: "visible" }}>
        {/* --- INVERTED SHADOW ANOMALY --- */}
        {/* If candle is lit, cast a shadow. When shadowAnomaly is TRUE, shadow points backwards / opposite direction with clawed arms! */}
        {candleLit && (
          <g
            transform={
              shadowAnomaly
                ? `translate(60, 160) scale(1.3, -0.65) skewX(35) rotate(180)` // Completely backwards & twisted!
                : `translate(-40, 150) scale(1.1, 0.4) skewX(-25)`
            }
            opacity={shadowAnomaly ? "0.85" : "0.5"}
            filter="blur(4px)"
          >
            {/* Shadow Head & Hair */}
            <circle cx="0" cy="-150" r="30" fill="#000000" />
            {shadowAnomaly ? (
              // Distorted elongated horns / clawed shadow hair
              <path
                d="M -30 -150 Q -60 -190 -40 -220 Q -10 -180 0 -150 Q 15 -190 35 -215 Q 45 -180 30 -150"
                fill="#000000"
              />
            ) : (
              <path d="M -25 -150 L -30 -60 L 30 -60 L 25 -150 Z" fill="#000000" />
            )}
            {/* Shadow Spine & Dress */}
            <path d="M 0 -110 L -45 130 L 45 130 Z" fill="#000000" />
            {/* Shadow Arms (elongated needle claws when anomaly) */}
            {shadowAnomaly ? (
              <g stroke="#000000" strokeWidth="12" strokeLinecap="round" fill="none">
                <path d="M 0 -100 L -80 -70 L -140 -90 L -165 -60" />
                <path d="M 0 -100 L 80 -70 L 140 -90 L 165 -60" />
              </g>
            ) : (
              <g stroke="#000000" strokeWidth="8" strokeLinecap="round" fill="none">
                <path d="M 0 -100 L -40 -60 L -30 0" />
                <path d="M 0 -100 L 40 -60 L 30 0" />
              </g>
            )}
          </g>
        )}

        {/* --- PHYSICAL WOMAN FIGURE --- */}
        {/* Long dark dress / gown silhouette */}
        <polygon
          points={`0,${sY + 10} -38,135 38,135`}
          fill="#0F141E"
          stroke="#475569"
          strokeWidth="3"
        />

        {/* Spine */}
        <line x1="0" y1="0" x2={sX} y2={sY} stroke="#E2E8F0" strokeWidth="8" strokeLinecap="round" />

        {/* Neck */}
        <line
          x1={sX}
          y1={sY}
          x2={headX}
          y2={headY + 26}
          stroke="#E2E8F0"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Long stringy dark hair draped down */}
        <path
          d={`M ${headX - 22} ${headY} Q ${headX - 28} ${headY + 60} ${headX - 32} ${headY + 110}`}
          stroke="#090D16"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${headX + 22} ${headY} Q ${headX + 28} ${headY + 60} ${headX + 32} ${headY + 110}`}
          stroke="#090D16"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M ${headX - 15} ${headY - 20} Q ${headX} ${headY - 32} ${headX + 15} ${headY - 20}`}
          stroke="#090D16"
          strokeWidth="8"
          fill="none"
        />

        {/* Head */}
        <circle
          cx={headX}
          cy={headY}
          r="26"
          fill="#0B0F19"
          stroke="#E2E8F0"
          strokeWidth="6"
          filter="drop-shadow(0 0 8px rgba(255, 180, 50, 0.3))"
        />

        {/* Glowing pale yellow sinister eyes */}
        <circle
          cx={headX - 8}
          cy={headY - 4}
          r="3"
          fill="#FEF08A"
          filter="drop-shadow(0 0 6px #FACC15)"
        />
        <circle
          cx={headX + 8}
          cy={headY - 4}
          r="3"
          fill="#FEF08A"
          filter="drop-shadow(0 0 6px #FACC15)"
        />

        {/* Uncanny, widening slit smile */}
        <path
          d={`M ${headX - mouthWidth / 2} ${headY + 8} Q ${headX} ${headY + 8 + mouthCurve} ${headX + mouthWidth / 2} ${headY + 8}`}
          stroke="#DC2626"
          strokeWidth={2 + smileLevel * 2}
          strokeLinecap="round"
          fill="none"
          filter="drop-shadow(0 0 4px rgba(220, 38, 38, 0.7))"
        />

        {/* Right arm hanging loosely */}
        <path
          d={`M ${sX + 5} ${sY + 10} L ${sX + 35} ${sY + 60} L ${sX + 30} ${sY + 110}`}
          stroke="#E2E8F0"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Left arm holding the candle */}
        <path
          d={`M ${sX - 5} ${sY + 10} L ${sX - 35} ${sY + 45} L ${candleHandX} ${candleHandY}`}
          stroke="#E2E8F0"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* --- CANDLESTICK & FLAME --- */}
        {/* Candlestick base */}
        <rect
          x={candleHandX - 8}
          y={candleHandY - 2}
          width="16"
          height="6"
          rx="2"
          fill="#D97706"
        />
        {/* Wax candle shaft */}
        <rect
          x={candleHandX - 4}
          y={candleHandY - 32}
          width="8"
          height="30"
          fill="#FDE68A"
        />
        {/* Wick */}
        <line
          x1={candleHandX}
          y1={candleHandY - 32}
          x2={candleHandX}
          y2={candleHandY - 38}
          stroke="#1E293B"
          strokeWidth="2"
        />

        {/* Flickering Flame */}
        {candleLit && (
          <g transform={`translate(${candleHandX}, ${candleHandY - 42})`}>
            {/* Outer halo */}
            <ellipse
              cx="0"
              cy="-6"
              rx="18"
              ry="26"
              fill="rgba(251, 146, 60, 0.35)"
              filter="drop-shadow(0 0 16px rgba(249, 115, 22, 0.8))"
            />
            {/* Main flame shape */}
            <path
              d={`M 0 4 Q ${-6 + flameWobble} ${-10} ${flameWobble} ${-flameHeight} Q ${6 + flameWobble} ${-10} 0 4`}
              fill="#F97316"
            />
            {/* Inner hot core */}
            <path
              d={`M 0 2 Q -3 -6 0 -12 Q 3 -6 0 2`}
              fill="#FEF08A"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
