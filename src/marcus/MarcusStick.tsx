import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

// Marcus in various life stages and poses
export type MarcusPose =
  | "standing_happy"
  | "standing_sad"
  | "celebrating"
  | "driving"
  | "working_desk"
  | "shocked"
  | "crying"
  | "old_hunched"
  | "dead" // at funeral
  | "pointing_lesson";

export const MarcusStick: React.FC<{
  pose: MarcusPose;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  color?: string;
  age?: "young" | "middle" | "old";
}> = ({ pose, x = 540, y = 1200, scale = 1, flip = false, color = "#F8FAFC", age = "young" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bounce = Math.sin(frame * 0.15) * 3;
  const sway = Math.sin(frame * 0.09) * 2;

  // Age-based head colour tint
  const headFill = age === "old" ? "#334155" : "#0F172A";
  const hairColor = age === "young" ? "#1E293B" : age === "middle" ? "#475569" : "#94A3B8";

  // ---- Pose configs ----
  let headX = 0, headY = -155 + bounce;
  let spineEnd = { x: 0, y: -105 };
  let lArm = [-35, -125, -55, -85];
  let rArm = [35, -125, 55, -85];
  let lLeg = [-25, -50, -35, 55];
  let rLeg = [25, -50, 35, 55];
  let mouthType: "smile" | "frown" | "open" | "flat" = "smile";
  let eyeScale = 1;
  let sweatDrop = false;
  let exclaim = false;
  let dollarSign = false;
  let coffin = false;
  let desk = false;
  let car = false;

  if (pose === "standing_happy") {
    mouthType = "smile";
    lArm = [-30, -125, -60, -150]; // Arms slightly raised
    rArm = [30, -125, 60, -150];
    dollarSign = true;
  } else if (pose === "standing_sad") {
    mouthType = "frown";
    headY = -145 + bounce * 0.3; // slumped
    spineEnd = { x: -8, y: -100 };
    lArm = [-30, -120, -20, -80]; // arms hanging
    rArm = [30, -120, 20, -80];
    lLeg = [-20, -50, -28, 55];
    rLeg = [28, -50, 38, 55];
  } else if (pose === "celebrating") {
    mouthType = "open";
    lArm = [-30, -125, -80, -175];
    rArm = [30, -125, 80, -175];
    dollarSign = true;
    exclaim = true;
  } else if (pose === "shocked") {
    mouthType = "open";
    eyeScale = 1.8;
    headY = -160;
    lArm = [-30, -125, -65, -160];
    rArm = [30, -125, 65, -160];
    sweatDrop = true;
  } else if (pose === "crying") {
    mouthType = "frown";
    headY = -140;
    spineEnd = { x: -10, y: -95 };
    lArm = [-25, -115, -15, -70];
    rArm = [25, -115, 15, -70];
    sweatDrop = true;
  } else if (pose === "old_hunched") {
    mouthType = "frown";
    headY = -135;
    spineEnd = { x: -15, y: -88 };
    lArm = [-30, -110, -50, -72]; // using cane
    rArm = [28, -110, 22, -72];
    lLeg = [-18, -50, -24, 50];
    rLeg = [22, -50, 30, 50];
  } else if (pose === "dead") {
    // Lying flat
    headX = -150;
    headY = 0;
    spineEnd = { x: -80, y: 0 };
    lArm = [-100, -15, -70, 20];
    rArm = [-50, -10, -20, 20];
    lLeg = [10, 0, 90, 5];
    rLeg = [10, 8, 92, 12];
    mouthType = "flat";
    coffin = true;
  } else if (pose === "working_desk") {
    spineEnd = { x: 5, y: -105 };
    headY = -152;
    lArm = [-28, -120, 20, -105]; // typing
    rArm = [28, -120, 55, -108];
    lLeg = [-22, -50, -30, 50];
    rLeg = [22, -50, 30, 50];
    desk = true;
  } else if (pose === "driving") {
    headY = -152;
    lArm = [-28, -122, -38, -105];
    rArm = [28, -122, 38, -105];
    lLeg = [-22, -50, -28, 42];
    rLeg = [22, -50, 28, 42];
    car = true;
  } else if (pose === "pointing_lesson") {
    mouthType = "open";
    lArm = [-28, -122, -18, -78];
    rArm = [28, -122, 85, -155]; // pointing up/right
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale}) scaleX(${flip ? -1 : 1})`,
        transformOrigin: "center bottom",
      }}
    >
      <svg width="400" height="400" viewBox="-200 -220 400 300" overflow="visible">
        {/* Car */}
        {car && (
          <g transform="translate(-80, -80)">
            <rect x="0" y="30" width="180" height="70" rx="10" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="4" />
            <rect x="20" y="0" width="140" height="45" rx="10" fill="#1E3A5F" stroke="#38BDF8" strokeWidth="3" />
            <circle cx="35" cy="102" r="18" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
            <circle cx="145" cy="102" r="18" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
          </g>
        )}

        {/* Desk */}
        {desk && (
          <g transform="translate(-70, -105)">
            <rect x="0" y="80" width="180" height="10" rx="3" fill="#78350F" stroke="#92400E" strokeWidth="2" />
            <rect x="10" y="88" width="10" height="50" fill="#78350F" />
            <rect x="160" y="88" width="10" height="50" fill="#78350F" />
            {/* Monitor */}
            <rect x="55" y="20" width="80" height="58" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="3" />
            <rect x="58" y="23" width="74" height="50" rx="2" fill="#38BDF8" opacity="0.3" />
            <rect x="90" y="78" width="15" height="8" fill="#475569" />
          </g>
        )}

        {/* Coffin outline */}
        {coffin && (
          <g transform="translate(-185, -30)">
            <rect x="0" y="-20" width="300" height="70" rx="8" fill="#1C0A00" stroke="#422006" strokeWidth="5" />
            <line x1="0" y1="-20" x2="300" y2="-20" stroke="#5C2D00" strokeWidth="2" />
          </g>
        )}

        {/* Spine */}
        <line x1="0" y1="0" x2={spineEnd.x} y2={spineEnd.y}
          stroke={color} strokeWidth={9} strokeLinecap="round" />

        {/* Neck */}
        <line x1={spineEnd.x} y1={spineEnd.y} x2={headX} y2={headY + 26}
          stroke={color} strokeWidth={6} strokeLinecap="round" />

        {/* Head */}
        <circle cx={headX} cy={headY} r={25} fill={headFill} stroke={color} strokeWidth={6} />

        {/* Hair / Age indicator */}
        {age !== "old" ? (
          <path d={`M ${headX - 20} ${headY - 15} Q ${headX} ${headY - 34} ${headX + 20} ${headY - 15}`}
            stroke={hairColor} strokeWidth={6} fill="none" strokeLinecap="round" />
        ) : (
          // Bald with side tufts
          <>
            <path d={`M ${headX - 24} ${headY - 8} Q ${headX - 28} ${headY - 20} ${headX - 18} ${headY - 22}`}
              stroke={hairColor} strokeWidth={5} fill="none" />
            <path d={`M ${headX + 24} ${headY - 8} Q ${headX + 28} ${headY - 20} ${headX + 18} ${headY - 22}`}
              stroke={hairColor} strokeWidth={5} fill="none" />
          </>
        )}

        {/* Eyes */}
        {pose === "dead" ? (
          <>
            <line x1={headX - 10} y1={headY - 5} x2={headX - 4} y2={headY + 1} stroke={color} strokeWidth={2.5} />
            <line x1={headX - 4} y1={headY - 5} x2={headX - 10} y2={headY + 1} stroke={color} strokeWidth={2.5} />
            <line x1={headX + 4} y1={headY - 5} x2={headX + 10} y2={headY + 1} stroke={color} strokeWidth={2.5} />
            <line x1={headX + 10} y1={headY - 5} x2={headX + 4} y2={headY + 1} stroke={color} strokeWidth={2.5} />
          </>
        ) : (
          <>
            <circle cx={headX - 8} cy={headY - 3} r={3.5 * eyeScale} fill={color} />
            <circle cx={headX + 8} cy={headY - 3} r={3.5 * eyeScale} fill={color} />
            {eyeScale > 1.3 && (
              <>
                <circle cx={headX - 8} cy={headY - 3} r={1.4} fill={headFill} />
                <circle cx={headX + 8} cy={headY - 3} r={1.4} fill={headFill} />
              </>
            )}
          </>
        )}

        {/* Mouth */}
        {mouthType === "smile" && (
          <path d={`M ${headX - 9} ${headY + 9} Q ${headX} ${headY + 17} ${headX + 9} ${headY + 9}`}
            stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        )}
        {mouthType === "frown" && (
          <path d={`M ${headX - 9} ${headY + 14} Q ${headX} ${headY + 7} ${headX + 9} ${headY + 14}`}
            stroke={color} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        )}
        {mouthType === "open" && (
          <ellipse cx={headX} cy={headY + 11} rx={6} ry={4} fill="#EF4444" stroke={color} strokeWidth={2} />
        )}
        {mouthType === "flat" && (
          <line x1={headX - 7} y1={headY + 10} x2={headX + 7} y2={headY + 10}
            stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        )}

        {/* Sweat drop */}
        {sweatDrop && (
          <path d={`M ${headX + 20} ${headY - 10} Q ${headX + 26} ${headY - 2} ${headX + 20} ${headY + 4} Q ${headX + 14} ${headY - 2} ${headX + 20} ${headY - 10}`}
            fill="#38BDF8" opacity="0.9" />
        )}

        {/* Arms */}
        <line x1={spineEnd.x} y1={spineEnd.y - 2} x2={lArm[0]} y2={lArm[1]}
          stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={lArm[0]} y1={lArm[1]} x2={lArm[2]} y2={lArm[3]}
          stroke={color} strokeWidth={7} strokeLinecap="round" />
        <line x1={spineEnd.x} y1={spineEnd.y - 2} x2={rArm[0]} y2={rArm[1]}
          stroke={color} strokeWidth={8} strokeLinecap="round" />
        <line x1={rArm[0]} y1={rArm[1]} x2={rArm[2]} y2={rArm[3]}
          stroke={color} strokeWidth={7} strokeLinecap="round" />

        {/* Legs */}
        {pose !== "dead" && (
          <>
            <line x1={0} y1={-5} x2={lLeg[0]} y2={lLeg[1]}
              stroke={color} strokeWidth={9} strokeLinecap="round" />
            <line x1={lLeg[0]} y1={lLeg[1]} x2={lLeg[2]} y2={lLeg[3]}
              stroke={color} strokeWidth={8} strokeLinecap="round" />
            <line x1={0} y1={-5} x2={rLeg[0]} y2={rLeg[1]}
              stroke={color} strokeWidth={9} strokeLinecap="round" />
            <line x1={rLeg[0]} y1={rLeg[1]} x2={rLeg[2]} y2={rLeg[3]}
              stroke={color} strokeWidth={8} strokeLinecap="round" />
          </>
        )}

        {/* Dollar signs floating */}
        {dollarSign && (
          <>
            <text x={headX + 32} y={headY - 20 + Math.sin(frame * 0.3) * 5} fontSize="26" fill="#22C55E"
              fontWeight="900" fontFamily="Arial" filter="drop-shadow(0 0 6px #16A34A)">$</text>
            <text x={headX - 52} y={headY - 10 + Math.cos(frame * 0.25) * 6} fontSize="20" fill="#22C55E"
              fontWeight="900" fontFamily="Arial" opacity="0.8">$</text>
          </>
        )}

        {/* Exclaim */}
        {exclaim && (
          <text x={headX + 28} y={headY - 35} fontSize="30" fill="#FBBF24"
            fontWeight="900" fontFamily="Impact" filter="drop-shadow(0 0 8px #F59E0B)">!</text>
        )}

        {/* Old cane */}
        {pose === "old_hunched" && (
          <line x1={lArm[2]} y1={lArm[3]} x2={lArm[2] - 5} y2={lArm[3] + 55}
            stroke="#78716C" strokeWidth={6} strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};
