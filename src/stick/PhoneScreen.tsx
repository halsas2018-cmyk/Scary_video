import React from "react";
import { useCurrentFrame, spring, useVideoConfig } from "remotion";

export interface MessageItem {
  id: string;
  sender: "mom" | "daniel";
  text: string;
  visibleFrame: number;
  isWarning?: boolean;
  isUrgent?: boolean;
}

export const PhoneScreen: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  vibrating?: boolean;
  messages: MessageItem[];
}> = ({ x = 320, y = 720, scale = 1.0, vibrating = false, messages }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const vibX = vibrating ? Math.sin(frame * 4.5) * 6 : 0;
  const vibY = vibrating ? Math.cos(frame * 4.0) * 4 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x + vibX,
        top: y + vibY,
        width: 440,
        height: 740,
        backgroundColor: "#0B0F19",
        borderRadius: 36,
        border: "8px solid #334155",
        boxShadow: "0 25px 60px rgba(0, 0, 0, 0.95), 0 0 35px rgba(56, 189, 248, 0.25)",
        transform: `scale(${scale})`,
        transformOrigin: "center center",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        zIndex: 18,
      }}
    >
      {/* Top Status Bar */}
      <div
        style={{
          height: 38,
          backgroundColor: "#06080F",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "0 20px",
          color: "#94A3B8",
          fontSize: 14,
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontWeight: 600,
        }}
      >
        <span>2:13 AM</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span>5G</span>
          <div
            style={{
              width: 22,
              height: 12,
              border: "1.5px solid #94A3B8",
              borderRadius: 3,
              padding: 1.5,
            }}
          >
            <div style={{ width: "65%", height: "100%", backgroundColor: "#EF4444" }} />
          </div>
        </div>
      </div>

      {/* Chat Header */}
      <div
        style={{
          padding: "12px 18px",
          backgroundColor: "#111827",
          borderBottom: "1px solid #1F2937",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            backgroundColor: "#374151",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            border: "2px solid #6B7280",
          }}
        >
          👩
        </div>
        <div>
          <div style={{ color: "#F9FAFB", fontWeight: 700, fontSize: 17 }}>Mom 🤍</div>
          <div style={{ color: "#10B981", fontSize: 12, fontWeight: 500 }}>Online</div>
        </div>
      </div>

      {/* Message List */}
      <div
        style={{
          flex: 1,
          padding: "16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          overflowY: "hidden",
          justifyContent: "flex-end",
        }}
      >
        {messages.map((m) => {
          if (frame < m.visibleFrame) return null;

          const msgAge = frame - m.visibleFrame;
          const pop = spring({
            frame: msgAge,
            fps,
            config: { damping: 14, mass: 0.8 },
          });

          const isDan = m.sender === "daniel";

          return (
            <div
              key={m.id}
              style={{
                alignSelf: isDan ? "flex-end" : "flex-start",
                maxWidth: "85%",
                padding: "12px 16px",
                borderRadius: isDan ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                backgroundColor: isDan
                  ? "#2563EB"
                  : m.isUrgent
                    ? "#DC2626"
                    : m.isWarning
                      ? "#991B1B"
                      : "#1F2937",
                color: "#FFFFFF",
                fontSize: 16,
                lineHeight: 1.35,
                fontWeight: m.isUrgent ? 800 : 500,
                transform: `scale(${pop}) translateY(${(1 - pop) * 20}px)`,
                transformOrigin: isDan ? "bottom right" : "bottom left",
                boxShadow: m.isUrgent
                  ? "0 0 20px rgba(220, 38, 38, 0.85)"
                  : "0 4px 12px rgba(0, 0, 0, 0.3)",
                border: m.isUrgent ? "2px solid #FCA5A5" : "none",
              }}
            >
              {m.text}
            </div>
          );
        })}
      </div>

      {/* Bottom Home Indicator */}
      <div
        style={{
          height: 24,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 120,
            height: 4,
            borderRadius: 2,
            backgroundColor: "#64748B",
          }}
        />
      </div>
    </div>
  );
};
