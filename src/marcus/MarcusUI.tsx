import React from "react";
import { useCurrentFrame, spring, useVideoConfig } from "remotion";

// Animated big number counter (e.g. $1,000,000)
export const BigStat: React.FC<{
  label: string;
  value: string;
  subLabel?: string;
  color?: string;
  accentColor?: string;
  revealFrame?: number;
  strikethrough?: boolean;
}> = ({
  label,
  value,
  subLabel,
  color = "#F8FAFC",
  accentColor = "#22C55E",
  revealFrame = 0,
  strikethrough = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const age = frame - revealFrame;
  const pop = age >= 0
    ? spring({ frame: age, fps, config: { damping: 11, mass: 0.7 } })
    : 0;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        transform: `scale(${pop})`,
        transformOrigin: "center center",
      }}
    >
      <div style={{ color: "#94A3B8", fontSize: 28, fontWeight: 600, fontFamily: "system-ui", letterSpacing: 1 }}>
        {label}
      </div>
      <div
        style={{
          position: "relative",
          color: accentColor,
          fontSize: 90,
          fontWeight: 900,
          fontFamily: "'Impact', 'Arial Black', sans-serif",
          letterSpacing: -2,
          lineHeight: 1,
          textShadow: `0 0 40px ${accentColor}66, 0 6px 12px rgba(0,0,0,0.9)`,
          WebkitTextStroke: "2px rgba(0,0,0,0.5)",
        }}
      >
        {value}
        {strikethrough && (
          <div style={{
            position: "absolute",
            top: "50%",
            left: -8,
            right: -8,
            height: 8,
            backgroundColor: "#EF4444",
            borderRadius: 4,
            boxShadow: "0 0 16px #DC2626",
          }} />
        )}
      </div>
      {subLabel && (
        <div style={{ color: "#64748B", fontSize: 22, fontFamily: "system-ui" }}>{subLabel}</div>
      )}
    </div>
  );
};

// Animated Year Badge that pops in
export const YearBadge: React.FC<{
  year: string;
  subtitle?: string;
  color?: string;
}> = ({ year, subtitle, color = "#3B82F6" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 10, mass: 0.6 } });
  const pulse = 1 + Math.sin(frame * 0.25) * 0.025;

  return (
    <div style={{
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      backgroundColor: color,
      borderRadius: 24,
      padding: "18px 42px",
      transform: `scale(${pop * pulse})`,
      transformOrigin: "center center",
      boxShadow: `0 0 50px ${color}88, 0 8px 24px rgba(0,0,0,0.6)`,
      border: "3px solid rgba(255,255,255,0.2)",
    }}>
      <div style={{
        color: "#FFFFFF",
        fontSize: 68,
        fontWeight: 900,
        fontFamily: "'Impact', sans-serif",
        lineHeight: 1,
        letterSpacing: 2,
      }}>
        {year}
      </div>
      {subtitle && (
        <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 24, fontWeight: 600, marginTop: 4 }}>
          {subtitle}
        </div>
      )}
    </div>
  );
};

// Animated lesson card (bottom lessons)
export const LessonCard: React.FC<{
  number: string;
  text: string;
  revealFrame?: number;
  color?: string;
}> = ({ number, text, revealFrame = 0, color = "#7C3AED" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const age = frame - revealFrame;
  const slide = age >= 0
    ? spring({ frame: age, fps, config: { damping: 14, mass: 0.9 } })
    : 0;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 20,
      backgroundColor: "rgba(15, 23, 42, 0.92)",
      borderRadius: 20,
      padding: "20px 28px",
      border: `3px solid ${color}`,
      boxShadow: `0 0 30px ${color}44`,
      transform: `translateX(${(1 - slide) * -120}px)`,
      opacity: slide,
      backdropFilter: "blur(8px)",
      width: "100%",
      maxWidth: 900,
    }}>
      <div style={{
        minWidth: 56,
        height: 56,
        borderRadius: "50%",
        backgroundColor: color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 30,
        fontWeight: 900,
        color: "#FFFFFF",
        fontFamily: "Impact, sans-serif",
        boxShadow: `0 0 20px ${color}88`,
      }}>
        {number}
      </div>
      <div style={{
        color: "#F1F5F9",
        fontSize: 30,
        fontWeight: 600,
        lineHeight: 1.3,
        fontFamily: "system-ui",
      }}>
        {text}
      </div>
    </div>
  );
};

// Animated money bar / chart
export const MoneyBar: React.FC<{
  label: string;
  percent: number; // 0-100
  color: string;
  revealFrame?: number;
}> = ({ label, percent, color, revealFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const age = frame - revealFrame;
  const grow = age >= 0
    ? spring({ frame: age, fps, config: { damping: 18, mass: 1.0 } })
    : 0;

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: "#CBD5E1", fontSize: 26, fontWeight: 600 }}>{label}</span>
        <span style={{ color, fontSize: 26, fontWeight: 900 }}>{percent}%</span>
      </div>
      <div style={{ width: "100%", height: 32, backgroundColor: "#1E293B", borderRadius: 16, overflow: "hidden" }}>
        <div style={{
          width: `${percent * grow}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: 16,
          boxShadow: `0 0 20px ${color}88`,
          transition: "none",
        }} />
      </div>
    </div>
  );
};
