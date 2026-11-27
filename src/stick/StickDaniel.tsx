import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

export interface StickDanielProps {
  pose: "sleeping" | "frozen" | "sitting" | "phone" | "shock" | "terror";
  x?: number;
  y?: number;
  scale?: number;
  tremble?: boolean;
  heartbeat?: boolean;
}

export const StickDaniel: React.FC<StickDanielProps> = ({
  pose,
  x = 340,
  y = 1150,
  scale = 1.0,
  tremble = false,
  heartbeat = false,
}) => {
  const frame = useCurrentFrame();

  // Shiver jitter
  const jitterX = tremble ? Math.sin(frame * 1.8) * 3.5 : 0;
  const jitterY = tremble ? Math.cos(frame * 2.3) * 2.5 : 0;

  // Breathing motion
  const breath = Math.sin(frame * 0.12) * 2;

  // Heartbeat pulse animation
  const heartScale = heartbeat
    ? interpolate(Math.sin(frame * 0.4), [-1, 0.7, 1], [0.85, 1.05, 1.3], {
        extrapolateRight: "clamp",
      })
    : 1;

  // Pose configs: joint angles & positions
  let headY = -120 + breath;
  let headX = 0;
  let eyePupilScale = 1.0;
  let mouthOpen = 2;
  let bodyBend = 0;

  // Limb coordinates relative to hip (0, 0)
  // [shoulderX, shoulderY]
  let sX = 0;
  let sY = -90 + breath;
  // Left arm: [elbowX, elbowY, handX, handY]
  let lArm = [-35, -50, -45, -10];
  // Right arm:
  let rArm = [35, -50, 45, -10];
  // Legs: [kneeLX, kneeLY, footLX, footLY, kneeRX, kneeRY, footRX, footRY]
  let legs = [-30, 60, -40, 130, 30, 60, 40, 130];

  if (pose === "sleeping") {
    // Horizontal laying on bed
    headX = -120;
    headY = -15;
    sX = -70;
    sY = 0;
    lArm = [-40, -10, 0, -5];
    rArm = [-35, 10, 15, 10];
    legs = [20, 10, 90, 10, 20, 15, 95, 15];
    eyePupilScale = 0.1; // closed eyes
  } else if (pose === "frozen") {
    // Rigid upright shock
    headX = 0;
    headY = -135;
    eyePupilScale = 1.6;
    mouthOpen = 6;
    sX = 0;
    sY = -95;
    lArm = [-45, -60, -55, -20];
    rArm = [45, -60, 55, -20];
    legs = [-25, 50, -35, 110, 25, 50, 35, 110];
  } else if (pose === "sitting") {
    // Sitting on bed edge
    headX = 10;
    headY = -130 + breath;
    sX = 5;
    sY = -90;
    lArm = [-25, -45, -15, 0];
    rArm = [30, -50, 40, -5];
    legs = [-20, 55, -25, 125, 20, 55, 25, 125];
    eyePupilScale = 1.2;
  } else if (pose === "phone") {
    // Holding phone with two hands
    headX = 5;
    headY = -125 + breath;
    sX = 0;
    sY = -85;
    lArm = [-15, -45, 10, -55]; // hands meeting in front at phone
    rArm = [25, -45, 15, -55];
    legs = [-20, 55, -25, 125, 20, 55, 25, 125];
    eyePupilScale = 1.3;
  } else if (pose === "shock") {
    // Leaning back, hands up defensively
    headX = -25;
    headY = -130;
    bodyBend = -15;
    sX = -20;
    sY = -90;
    lArm = [-40, -110, -50, -145];
    rArm = [10, -105, 15, -140];
    legs = [-30, 45, -45, 105, 15, 45, 25, 105];
    eyePupilScale = 1.9;
    mouthOpen = 14;
  } else if (pose === "terror") {
    // Trembling head turned toward door
    headX = 20;
    headY = -125;
    sX = 10;
    sY = -85;
    lArm = [-20, -40, 5, -50];
    rArm = [35, -45, 30, -55];
    legs = [-25, 55, -30, 125, 20, 55, 25, 125];
    eyePupilScale = 2.1;
    mouthOpen = 10;
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x + jitterX,
        top: y + jitterY,
        transform: `scale(${scale})`,
        transformOrigin: "center center",
      }}
    >
      <svg width="400" height="400" viewBox="-200 -200 400 400" style={{ overflow: "visible" }}>
        {/* Heartbeat Pulse Aura */}
        {heartbeat && (
          <circle
            cx={sX}
            cy={sY + 25}
            r={35 * heartScale}
            fill="none"
            stroke="rgba(255, 35, 60, 0.65)"
            strokeWidth="4"
            filter="drop-shadow(0 0 12px rgba(255, 20, 50, 0.9))"
            opacity={0.8}
          />
        )}

        {/* Cold sweat drops in terror */}
        {(pose === "terror" || pose === "shock") && (
          <path
            d={`M ${headX + 28} ${headY - 15} Q ${headX + 34} ${headY - 5} ${headX + 30} ${headY + 5} Q ${headX + 24} ${headY + 3} ${headX + 28} ${headY - 15}`}
            fill="#7BE5FF"
            opacity="0.8"
          />
        )}

        {/* Pelvis to Feet (Legs) */}
        {pose !== "sleeping" && (
          <g stroke="#F0F4F8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Left Leg */}
            <path d={`M 0 0 L ${legs[0]} ${legs[1]} L ${legs[2]} ${legs[3]}`} />
            {/* Right Leg */}
            <path d={`M 0 0 L ${legs[4]} ${legs[5]} L ${legs[6]} ${legs[7]}`} />
          </g>
        )}

        {/* Spine / Torso */}
        <line
          x1="0"
          y1="0"
          x2={sX}
          y2={sY}
          stroke="#F0F4F8"
          strokeWidth="10"
          strokeLinecap="round"
        />

        {/* Neck */}
        <line
          x1={sX}
          y1={sY}
          x2={headX}
          y2={headY + 25}
          stroke="#F0F4F8"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Head */}
        <circle
          cx={headX}
          cy={headY}
          r="26"
          fill="#121824"
          stroke="#F0F4F8"
          strokeWidth="7"
          filter="drop-shadow(0 0 6px rgba(255, 255, 255, 0.2))"
        />

        {/* Beanie / Hair tuft */}
        <path
          d={`M ${headX - 18} ${headY - 16} Q ${headX} ${headY - 32} ${headX + 18} ${headY - 16}`}
          stroke="#60A5FA"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />

        {/* Eyes (Glowing terror dots) */}
        {pose === "sleeping" ? (
          // Closed eye slits
          <line
            x1={headX - 10}
            y1={headY + 2}
            x2={headX - 2}
            y2={headY + 2}
            stroke="#F0F4F8"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ) : (
          <g>
            {/* White Eye base */}
            <circle cx={headX + 4} cy={headY - 2} r={5 * eyePupilScale} fill="#FFFFFF" />
            <circle cx={headX + 16} cy={headY - 2} r={5 * eyePupilScale} fill="#FFFFFF" />
            {/* Dark pupil */}
            <circle cx={headX + 5} cy={headY - 2} r={2.2} fill="#0A0C14" />
            <circle cx={headX + 17} cy={headY - 2} r={2.2} fill="#0A0C14" />
          </g>
        )}

        {/* Mouth */}
        {mouthOpen > 3 ? (
          <ellipse
            cx={headX + 10}
            cy={headY + 12}
            rx={4}
            ry={mouthOpen}
            fill="#E11D48"
            stroke="#F0F4F8"
            strokeWidth="2"
          />
        ) : (
          <line
            x1={headX + 6}
            y1={headY + 12}
            x2={headX + 14}
            y2={headY + 12}
            stroke="#F0F4F8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {/* Arms */}
        <g stroke="#F0F4F8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Left Arm */}
          <path d={`M ${sX} ${sY} L ${lArm[0]} ${lArm[1]} L ${lArm[2]} ${lArm[3]}`} />
          {/* Right Arm */}
          <path d={`M ${sX} ${sY} L ${rArm[0]} ${rArm[1]} L ${rArm[2]} ${rArm[3]}`} />
        </g>

        {/* Phone in hand if in phone pose */}
        {pose === "phone" && (
          <g transform={`translate(${lArm[2] - 5}, ${lArm[3] - 25}) rotate(-10)`}>
            {/* Glowing Smartphone body */}
            <rect
              x="-10"
              y="-18"
              width="24"
              height="42"
              rx="4"
              fill="#1E293B"
              stroke="#64748B"
              strokeWidth="2"
            />
            {/* Screen Glow */}
            <rect
              x="-8"
              y="-15"
              width="20"
              height="36"
              rx="2"
              fill="#38BDF8"
              filter="drop-shadow(0 0 10px rgba(56, 189, 248, 0.8))"
            />
          </g>
        )}
      </svg>
    </div>
  );
};
