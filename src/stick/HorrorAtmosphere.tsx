import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, useVideoConfig } from "remotion";

export const HorrorAtmosphere: React.FC<{
  candleLit: boolean;
  candleX?: number;
  candleY?: number;
  lightningFrame?: number;
  shake?: number;
}> = ({ candleLit, candleX = 750, candleY = 820, lightningFrame = -100, shake = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Candle flicker calculation
  const flicker = candleLit
    ? Math.sin(frame * 0.45) * 0.08 + Math.cos(frame * 0.95) * 0.06 + Math.sin(frame * 1.7) * 0.04
    : 0;
  const candleRadius = candleLit ? 650 + flicker * 120 : 0;
  const candleOpacity = candleLit ? 0.85 + flicker * 0.15 : 0;

  // Lightning flash calculation
  const framesSinceLightning = frame - lightningFrame;
  const lightningOpacity =
    framesSinceLightning >= 0 && framesSinceLightning < 12
      ? interpolate(framesSinceLightning, [0, 2, 5, 8, 12], [0, 0.75, 0.1, 0.45, 0], {
          extrapolateRight: "clamp",
        })
      : 0;

  // Shake offsets
  const shakeX = shake > 0 ? (Math.sin(frame * 2.8) * shake) : 0;
  const shakeY = shake > 0 ? (Math.cos(frame * 3.4) * shake) : 0;

  // Rain streaks (25 procedural rain lines)
  const rainLines = React.useMemo(() => {
    return Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      x: ((i * 37) % 1080),
      speed: 28 + (i % 7) * 4,
      length: 45 + (i % 5) * 15,
      delay: (i * 13) % 60,
      opacity: 0.15 + (i % 4) * 0.08,
    }));
  }, []);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {/* Ambient Rain Streaks */}
      <svg
        width="1080"
        height="1920"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          zIndex: 15,
          opacity: 0.7,
        }}
      >
        {rainLines.map((r) => {
          const y = ((frame * r.speed + r.delay * 25) % 2100) - 100;
          return (
            <line
              key={r.id}
              x1={r.x}
              y1={y}
              x2={r.x - 12}
              y2={y + r.length}
              stroke="rgba(180, 215, 255, 0.5)"
              strokeWidth="1.5"
              strokeDasharray="8 4"
              opacity={r.opacity}
            />
          );
        })}
      </svg>

      {/* Candle Radial Illumination */}
      {candleLit && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 12,
            background: `radial-gradient(circle ${candleRadius}px at ${candleX}px ${candleY}px, rgba(255, 175, 55, ${candleOpacity * 0.42}) 0%, rgba(255, 120, 20, ${candleOpacity * 0.18}) 45%, rgba(10, 12, 22, 0.88) 85%, rgba(4, 5, 10, 0.98) 100%)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Lightning Flash Overlay */}
      {lightningOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 25,
            backgroundColor: `rgba(215, 235, 255, ${lightningOpacity})`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {/* Cinematic Dark Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 20,
          boxShadow: "inset 0 0 160px 70px rgba(0, 0, 0, 0.85)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
