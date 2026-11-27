import React from "react";
import { useCurrentFrame } from "remotion";

export interface StickWindowCreatureProps {
  x?: number;
  y?: number;
  scale?: number;
  creatureVisible?: boolean;
  knockingFrame?: number; // trigger shockwave rings
  lightningFrame?: number;
}

export const StickWindowCreature: React.FC<StickWindowCreatureProps> = ({
  x = 180,
  y = 280,
  scale = 1.0,
  creatureVisible = false,
  knockingFrame = -100,
  lightningFrame = -100,
}) => {
  const frame = useCurrentFrame();

  // Glass knock ripples
  const framesSinceKnock = frame - knockingFrame;
  const ripple1 = framesSinceKnock >= 0 && framesSinceKnock < 25 ? (framesSinceKnock / 25) * 85 : 0;
  const rippleOpacity1 = framesSinceKnock >= 0 && framesSinceKnock < 25 ? 1 - framesSinceKnock / 25 : 0;

  // Window rain droplets sliding down glass
  const rainDrops = React.useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      x: 30 + ((i * 24) % 340),
      speed: 1.5 + (i % 4) * 0.8,
      offset: (i * 45) % 400,
    }));
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        transformOrigin: "top left",
      }}
    >
      <svg width="420" height="520" viewBox="0 0 420 520" style={{ overflow: "visible" }}>
        {/* Window Sill / Outer Frame */}
        <rect
          x="0"
          y="0"
          width="420"
          height="520"
          rx="12"
          fill="#0B0F19"
          stroke="#334155"
          strokeWidth="10"
        />

        {/* Outside Dark Night Sky & Pouring Rain Backdrop */}
        <rect
          x="12"
          y="12"
          width="396"
          height="496"
          rx="6"
          fill="url(#nightSkyGradient)"
        />

        <defs>
          <linearGradient id="nightSkyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#030712" />
            <stop offset="60%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#1C2541" />
          </linearGradient>
        </defs>

        {/* Distant Flickering Streetlight down on ground (3rd floor view) */}
        <circle
          cx="280"
          cy="460"
          r="8"
          fill="#FDE047"
          opacity={0.6 + Math.sin(frame * 0.9) * 0.25}
          filter="drop-shadow(0 0 16px #EAB308)"
        />
        <text
          x="280"
          y="490"
          fill="rgba(148, 163, 184, 0.6)"
          fontSize="11"
          fontFamily="sans-serif"
          textAnchor="middle"
        >
          Street level (3rd Floor)
        </text>

        {/* Window Cross Mullions (Window frame bars) */}
        <line x1="210" y1="12" x2="210" y2="508" stroke="#1E293B" strokeWidth="8" />
        <line x1="12" y1="240" x2="408" y2="240" stroke="#1E293B" strokeWidth="8" />

        {/* Glass Rain Drops */}
        {rainDrops.map((drop) => {
          const dropY = ((frame * drop.speed + drop.offset) % 460) + 20;
          return (
            <ellipse
              key={drop.id}
              cx={drop.x}
              cy={dropY}
              rx="2.5"
              ry="6"
              fill="rgba(186, 230, 253, 0.45)"
            />
          );
        })}

        {/* --- THE SHADOWY STICK CREATURE OUTSIDE 3RD FLOOR WINDOW --- */}
        {creatureVisible && (
          <g opacity="0.92">
            {/* Creature Torso & Spine clinging to glass outside */}
            <path
              d="M 210 160 Q 185 200 195 240 Q 210 270 215 310"
              stroke="#020617"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            {/* Creature Head */}
            <circle
              cx="210"
              cy="135"
              r="24"
              fill="#020617"
              stroke="#0F172A"
              strokeWidth="4"
            />
            {/* Glowing pinprick white eyes staring in */}
            <circle
              cx="202"
              cy="133"
              r="3.5"
              fill="#FFFFFF"
              filter="drop-shadow(0 0 8px #FFFFFF)"
            />
            <circle
              cx="218"
              cy="133"
              r="3.5"
              fill="#FFFFFF"
              filter="drop-shadow(0 0 8px #FFFFFF)"
            />

            {/* Long, needle-like spindly spider arms reaching around window pane */}
            <g stroke="#020617" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Left arm with long tapping fingers against glass */}
              <path d="M 200 170 L 140 180 L 110 215 L 125 240" />
              {/* Fingers tapping right where knock happens */}
              <line x1="125" y1="240" x2="135" y2="238" strokeWidth="4" />
              <line x1="125" y1="240" x2="137" y2="246" strokeWidth="4" />

              {/* Right arm clinging onto exterior brick/glass */}
              <path d="M 215 170 L 290 175 L 320 220 L 305 250" />
              {/* Lower spindly bent legs clinging to outside sill */}
              <path d="M 195 270 L 150 310 L 130 380" />
              <path d="M 215 270 L 270 315 L 290 385" />
            </g>
          </g>
        )}

        {/* Knock Impact Shockwave Ripples on Glass Pane */}
        {ripple1 > 0 && (
          <g transform="translate(130, 240)">
            <circle
              cx="0"
              cy="0"
              r={ripple1}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3.5"
              opacity={rippleOpacity1}
              filter="drop-shadow(0 0 8px #0284C7)"
            />
            <circle
              cx="0"
              cy="0"
              r={ripple1 * 0.6}
              fill="none"
              stroke="#F43F5E"
              strokeWidth="2.5"
              opacity={rippleOpacity1 * 0.8}
            />
            {/* Impact Spark */}
            <circle cx="0" cy="0" r="4" fill="#FFFFFF" opacity={rippleOpacity1} />
          </g>
        )}
      </svg>
    </div>
  );
};
