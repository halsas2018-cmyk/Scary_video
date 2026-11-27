import React, { useState, useEffect, useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from "remotion";
import { MarcusStick, MarcusPose } from "./MarcusStick";
import { BigStat, YearBadge, LessonCard, MoneyBar } from "./MarcusUI";

interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

// Kinetic captions for Marcus
const MarcusCaptions: React.FC<{ words: WordTimestamp[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  const phrases = useMemo(() => {
    const list: { start: number; end: number; words: WordTimestamp[] }[] = [];
    let cur: WordTimestamp[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (cur.length === 0) cur = [];
      cur.push(w);
      const isPunct = /[.?!,]$/.test(w.word);
      const next = words[i + 1];
      const longPause = next ? next.start - w.end > 0.4 : true;
      if (isPunct || cur.length >= 5 || longPause || i === words.length - 1) {
        list.push({ start: cur[0].start, end: next ? next.start - 0.05 : w.end + 0.5, words: cur });
        cur = [];
      }
    }
    return list;
  }, [words]);

  const active = phrases.find((p) => currentTime >= p.start && currentTime <= p.end + 0.2);
  if (!active) return null;

  const moneyWords = /million|thousand|eight|percent|interest|salary|income|invest|market|fund|wealth|earning|passive/i;
  const badWords = /broke|dead|zero|panic|borrowed|loss|never|nothing|barely/i;

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 180, zIndex: 40, pointerEvents: "none" }}>
      <div style={{
        display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10,
        maxWidth: "90%", backgroundColor: "rgba(2, 6, 23, 0.82)",
        padding: "16px 30px", borderRadius: 24,
        backdropFilter: "blur(10px)",
        border: "2px solid rgba(255,255,255,0.1)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.9)",
      }}>
        {active.words.map((w, i) => {
          const isNow = currentTime >= w.start && currentTime <= w.end;
          const isMoney = moneyWords.test(w.word);
          const isBad = badWords.test(w.word);
          const age = frame - Math.round(w.start * fps);
          const pop = isNow && age >= 0 ? spring({ frame: age, fps, config: { damping: 10, mass: 0.5 } }) : 1;

          return (
            <span key={i} style={{
              fontFamily: "'Impact','Arial Black',sans-serif",
              fontSize: 44,
              fontWeight: 900,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: isNow ? (isMoney ? "#22C55E" : isBad ? "#EF4444" : "#FBBF24") : "rgba(255,255,255,0.75)",
              transform: `scale(${isNow ? 1 + (pop - 1) * 0.2 : 1})`,
              display: "inline-block",
              textShadow: isNow
                ? isMoney ? "0 0 20px #22C55E" : isBad ? "0 0 20px #EF4444" : "0 0 20px #F59E0B"
                : "0 2px 6px rgba(0,0,0,0.9)",
              WebkitTextStroke: "1.5px #000",
            }}>
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const MarcusComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const [words, setWords] = useState<WordTimestamp[]>([]);

  useEffect(() => {
    fetch(staticFile("marcus_assets/timestamps.json"))
      .then((r) => r.json())
      .then(setWords)
      .catch(() => {});
  }, []);

  // ── Scene timing (based on 98.5s narration @ 30fps = ~2955 frames) ──
  // Scene 0:  F0–210     — Opening title: "Marcus made $8,000/month. For 11 years."
  // Scene 1:  F210–450   — Big stat: $1,000,000 earned
  // Scene 2:  F450–690   — Big stat: $11,400 found at funeral
  // Scene 3:  F690–930   — YEAR 1 — Marcus celebrating new paycheck / car
  // Scene 4:  F930–1170  — YEAR 2 — House purchase, mortgage bars
  // Scene 5:  F1170–1500 — YEAR 4 — Raise → lifestyle inflation chart
  // Scene 6:  F1500–1770 — YEAR 7 — Stock market shock
  // Scene 7:  F1770–2010 — YEAR 9 — Daughter braces, borrowing at 24%
  // Scene 8:  F2010–2250 — YEAR 11 — Retirement, old Marcus hunched
  // Scene 9:  F2250–2490 — Funeral / Dead Marcus
  // Scene 10: F2490–2730 — 4 Lessons revealed
  // Scene 11: F2730–2955 — CTA "Don't be Marcus"

  const scene =
    frame < 210 ? 0
    : frame < 450 ? 1
    : frame < 690 ? 2
    : frame < 930 ? 3
    : frame < 1170 ? 4
    : frame < 1500 ? 5
    : frame < 1770 ? 6
    : frame < 2010 ? 7
    : frame < 2250 ? 8
    : frame < 2490 ? 9
    : frame < 2730 ? 10
    : 11;

  // Background gradient per scene
  const bgColors: Record<number, [string, string]> = {
    0: ["#0F0A1E", "#1A0F3A"],
    1: ["#0A1628", "#0D2545"],
    2: ["#1A0A0A", "#2D0A0A"],
    3: ["#061A0A", "#0A2E10"],
    4: ["#0A100A", "#0F1F0F"],
    5: ["#1A1200", "#2A1E00"],
    6: ["#0A0A1A", "#10102E"],
    7: ["#1A0A0A", "#2D1500"],
    8: ["#0D0D0D", "#1A1A1A"],
    9: ["#070308", "#0D0510"],
    10: ["#070212", "#0E0525"],
    11: ["#0A0010", "#140020"],
  };

  const [bgTop, bgBot] = bgColors[scene] ?? ["#060911", "#0A0F1E"];

  // Marcus pose per scene
  const marcusPoses: Record<number, MarcusPose> = {
    0: "working_desk",
    1: "celebrating",
    2: "dead",
    3: "driving",
    4: "standing_happy",
    5: "standing_sad",
    6: "shocked",
    7: "crying",
    8: "old_hunched",
    9: "dead",
    10: "pointing_lesson",
    11: "pointing_lesson",
  };

  const marcusAge: "young" | "middle" | "old" = scene <= 5 ? "young" : scene <= 8 ? "middle" : "old";
  const currentPose = marcusPoses[scene] ?? "standing_happy";

  // localFrame within current scene
  const sceneStarts = [0, 210, 450, 690, 930, 1170, 1500, 1770, 2010, 2250, 2490, 2730];
  const sceneStart = sceneStarts[scene] ?? 0;
  const localFrame = frame - sceneStart;

  return (
    <AbsoluteFill style={{
      background: `linear-gradient(180deg, ${bgTop} 0%, ${bgBot} 100%)`,
      overflow: "hidden",
    }}>
      {/* ── AUDIO ── */}
      <Audio src={staticFile("marcus_assets/narration.mp3")} volume={1} />

      {/* ── SUBTLE GRID PATTERN OVERLAY ── */}
      <AbsoluteFill style={{ zIndex: 1, pointerEvents: "none", opacity: 0.07 }}>
        <svg width="1080" height="1920">
          <defs>
            <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#94A3B8" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#grid)" />
        </svg>
      </AbsoluteFill>

      {/* ── SCENE CONTENT ── */}
      <AbsoluteFill style={{ zIndex: 5 }}>

        {/* SCENE 0: Intro — Marcus intro text */}
        {scene === 0 && (
          <Sequence from={0} durationInFrames={210}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40, padding: "0 80px" }}>
              <div style={{
                color: "#94A3B8", fontSize: 32, fontWeight: 600, fontFamily: "system-ui",
                letterSpacing: 3, textTransform: "uppercase", opacity: interpolate(localFrame, [0, 20], [0, 1]),
              }}>A True Story About Money</div>

              <div style={{
                color: "#F8FAFC", fontSize: 72, fontWeight: 900, fontFamily: "Impact, sans-serif",
                textAlign: "center", lineHeight: 1.1,
                transform: `scale(${spring({ frame: localFrame, fps, config: { damping: 12, mass: 0.8 } })})`,
                textShadow: "0 0 60px rgba(99,102,241,0.6)",
              }}>
                MARCUS<br />
                <span style={{ color: "#6366F1", fontSize: 52 }}>Made $8,000/month</span><br />
                <span style={{ color: "#94A3B8", fontSize: 40 }}>For 11 Years.</span>
              </div>

              <div style={{
                color: "#EF4444", fontSize: 42, fontWeight: 700, fontFamily: "system-ui",
                opacity: interpolate(localFrame, [80, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}>
                What happened to the million?
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 1: $1,000,000 earned */}
        {scene === 1 && (
          <Sequence from={210} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 60 }}>
              <div style={{ color: "#64748B", fontSize: 36, fontFamily: "system-ui", fontWeight: 600 }}>Total Earned Over 11 Years</div>
              <BigStat label="" value="$1,056,000" subLabel="passed through his hands" color="#F8FAFC" accentColor="#22C55E" revealFrame={0} />
              <div style={{
                marginTop: 20,
                display: "flex", gap: 30, opacity: interpolate(localFrame, [80, 110], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              }}>
                {["💰", "💰", "💰", "💰", "💰", "💰", "💰", "💰"].map((e, i) => (
                  <span key={i} style={{ fontSize: 55, filter: "drop-shadow(0 0 12px #22C55E)" }}>{e}</span>
                ))}
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 2: $11,400 at funeral */}
        {scene === 2 && (
          <Sequence from={450} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 50 }}>
              <div style={{ color: "#94A3B8", fontSize: 32, fontFamily: "system-ui", fontWeight: 600 }}>What they found at his funeral...</div>
              <BigStat label="Bank Account Balance" value="$11,400" subLabel="after 11 years of earning" color="#F8FAFC" accentColor="#EF4444" revealFrame={0} />
              <div style={{
                fontSize: 48, opacity: interpolate(localFrame, [70, 95], [0, 1], { extrapolateLeft: "clamp" }),
              }}>💀</div>
              <div style={{
                color: "#EF4444", fontSize: 36, fontWeight: 700, fontFamily: "system-ui",
                opacity: interpolate(localFrame, [100, 125], [0, 1], { extrapolateLeft: "clamp" }),
              }}>
                Where did $1,044,600 go?
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 3: Year 1 — New car */}
        {scene === 3 && (
          <Sequence from={690} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40, padding: "0 80px" }}>
              <YearBadge year="YEAR 1" subtitle="First Big Paycheck" color="#16A34A" />
              <div style={{ color: "#F1F5F9", fontSize: 42, fontWeight: 700, fontFamily: "system-ui", textAlign: "center", lineHeight: 1.4,
                opacity: interpolate(localFrame, [25, 50], [0, 1], { extrapolateLeft: "clamp" }) }}>
                He bought a car he couldn't afford.
              </div>
              <div style={{
                backgroundColor: "#1E293B", borderRadius: 20, padding: "24px 48px", border: "2px solid #EF4444",
                opacity: interpolate(localFrame, [60, 85], [0, 1], { extrapolateLeft: "clamp" }),
              }}>
                <span style={{ color: "#94A3B8", fontSize: 28, fontFamily: "system-ui" }}>Monthly car payment: </span>
                <span style={{ color: "#EF4444", fontSize: 48, fontWeight: 900, fontFamily: "Impact" }}>$680/mo</span>
              </div>
              <div style={{ color: "#64748B", fontSize: 28, fontStyle: "italic", fontFamily: "system-ui",
                opacity: interpolate(localFrame, [100, 125], [0, 1], { extrapolateLeft: "clamp" }) }}>
                "He stopped noticing it after 3 months."
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 4: Year 2 — House */}
        {scene === 4 && (
          <Sequence from={930} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 36, padding: "0 80px" }}>
              <YearBadge year="YEAR 2" subtitle="FOMO House Purchase" color="#2563EB" />
              <div style={{ color: "#F1F5F9", fontSize: 40, fontWeight: 700, fontFamily: "system-ui", textAlign: "center",
                opacity: interpolate(localFrame, [20, 45], [0, 1], { extrapolateLeft: "clamp" }) }}>
                He bought a house to keep up with friends.
              </div>
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18,
                opacity: interpolate(localFrame, [55, 80], [0, 1], { extrapolateLeft: "clamp" }) }}>
                <MoneyBar label="Housing Costs" percent={55} color="#EF4444" revealFrame={0} />
                <MoneyBar label="Car Payment" percent={8} color="#F97316" revealFrame={15} />
                <MoneyBar label="Daily Expenses" percent={22} color="#EAB308" revealFrame={30} />
                <MoneyBar label="Savings / Investment" percent={2} color="#22C55E" revealFrame={45} />
              </div>
              <div style={{ color: "#EF4444", fontSize: 36, fontWeight: 800, fontFamily: "system-ui",
                opacity: interpolate(localFrame, [120, 145], [0, 1], { extrapolateLeft: "clamp" }) }}>
                Only 2% going toward his future 😬
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 5: Year 4 — Lifestyle inflation */}
        {scene === 5 && (
          <Sequence from={1170} durationInFrames={330}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 36, padding: "0 80px" }}>
              <YearBadge year="YEAR 4" subtitle="Got a Raise 🎉" color="#D97706" />
              <div style={{ display: "flex", gap: 50, alignItems: "flex-end",
                opacity: interpolate(localFrame, [20, 45], [0, 1], { extrapolateLeft: "clamp" }) }}>
                <div style={{ textAlign: "center" }}>
                  <div style={{ color: "#64748B", fontSize: 24, fontFamily: "system-ui" }}>Salary Before</div>
                  <div style={{ color: "#94A3B8", fontSize: 70, fontWeight: 900, fontFamily: "Impact" }}>$8K</div>
                </div>
                <div style={{ color: "#FBBF24", fontSize: 50 }}>→</div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ color: "#64748B", fontSize: 24, fontFamily: "system-ui" }}>Salary After</div>
                  <div style={{ color: "#22C55E", fontSize: 70, fontWeight: 900, fontFamily: "Impact" }}>$10K</div>
                </div>
              </div>
              <div style={{ color: "#EF4444", fontSize: 36, fontWeight: 700, fontFamily: "system-ui", textAlign: "center",
                opacity: interpolate(localFrame, [70, 95], [0, 1], { extrapolateLeft: "clamp" }) }}>
                But expenses grew even faster. 👇
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%",
                opacity: interpolate(localFrame, [110, 135], [0, 1], { extrapolateLeft: "clamp" }) }}>
                {["🖥️ Bigger TV", "🏋️ Gym (never used)", "📺 3 Subscriptions"].map((item, i) => (
                  <div key={i} style={{
                    color: "#F1F5F9", fontSize: 34, fontFamily: "system-ui",
                    backgroundColor: "#1E293B", padding: "14px 28px", borderRadius: 14,
                    border: "2px solid #EF444444",
                    transform: `translateX(${interpolate(Math.max(0, localFrame - 110 - i * 15), [0, 20], [-80, 0], { extrapolateRight: "clamp" })}px)`,
                    opacity: interpolate(Math.max(0, localFrame - 110 - i * 15), [0, 20], [0, 1], { extrapolateRight: "clamp" }),
                  }}>
                    {item}
                  </div>
                ))}
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 6: Year 7 — Stock market panic */}
        {scene === 6 && (
          <Sequence from={1500} durationInFrames={270}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40, padding: "0 80px" }}>
              <YearBadge year="YEAR 7" subtitle="Found the Stock Market" color="#7C3AED" />
              <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%",
                opacity: interpolate(localFrame, [25, 50], [0, 1], { extrapolateLeft: "clamp" }) }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                  backgroundColor: "#1E293B", borderRadius: 16, padding: "20px 30px" }}>
                  <div style={{ color: "#94A3B8", fontSize: 28 }}>Money put in</div>
                  <div style={{ color: "#22C55E", fontSize: 48, fontWeight: 900, fontFamily: "Impact" }}>+$5,000</div>
                </div>
                <div style={{ display: "flex", justifyContent: "center", fontSize: 40,
                  opacity: interpolate(localFrame, [60, 80], [0, 1], { extrapolateLeft: "clamp" }) }}>📉</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                  backgroundColor: "#2D0A0A", borderRadius: 16, padding: "20px 30px", border: "2px solid #EF4444",
                  opacity: interpolate(localFrame, [80, 105], [0, 1], { extrapolateLeft: "clamp" }) }}>
                  <div style={{ color: "#94A3B8", fontSize: 28 }}>Lost 30% — Panicked</div>
                  <div style={{ color: "#EF4444", fontSize: 48, fontWeight: 900, fontFamily: "Impact" }}>-$1,500</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                  backgroundColor: "#1E293B", borderRadius: 16, padding: "20px 30px",
                  opacity: interpolate(localFrame, [120, 145], [0, 1], { extrapolateLeft: "clamp" }) }}>
                  <div style={{ color: "#94A3B8", fontSize: 28 }}>Pulled everything out</div>
                  <div style={{ color: "#F97316", fontSize: 48, fontWeight: 900, fontFamily: "Impact" }}>NEVER BACK</div>
                </div>
              </div>
              <div style={{ color: "#94A3B8", fontSize: 32, fontStyle: "italic", fontFamily: "system-ui",
                textAlign: "center",
                opacity: interpolate(localFrame, [160, 185], [0, 1], { extrapolateLeft: "clamp" }) }}>
                "Investing is gambling," he told his son.
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 7: Year 9 — Emergency / debt */}
        {scene === 7 && (
          <Sequence from={1770} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 36, padding: "0 80px" }}>
              <YearBadge year="YEAR 9" subtitle="No Emergency Fund" color="#DC2626" />
              <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%",
                opacity: interpolate(localFrame, [20, 45], [0, 1], { extrapolateLeft: "clamp" }) }}>
                {[
                  { emoji: "🦷", label: "Daughter's braces", cost: "$4,200" },
                  { emoji: "🚗", label: "Car engine repair", cost: "$3,800" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                    backgroundColor: "#1E293B", borderRadius: 16, padding: "20px 28px",
                    opacity: interpolate(localFrame - i * 20, [0, 25], [0, 1], { extrapolateLeft: "clamp" }),
                  }}>
                    <span style={{ fontSize: 44 }}>{item.emoji}</span>
                    <span style={{ color: "#F1F5F9", fontSize: 30, fontFamily: "system-ui" }}>{item.label}</span>
                    <span style={{ color: "#EF4444", fontSize: 40, fontWeight: 900, fontFamily: "Impact" }}>{item.cost}</span>
                  </div>
                ))}
              </div>
              <div style={{ backgroundColor: "#2D0A0A", borderRadius: 20, padding: "24px 40px",
                border: "3px solid #EF4444", textAlign: "center",
                opacity: interpolate(localFrame, [80, 105], [0, 1], { extrapolateLeft: "clamp" }) }}>
                <div style={{ color: "#94A3B8", fontSize: 28, fontFamily: "system-ui" }}>Emergency Fund: </div>
                <div style={{ color: "#EF4444", fontSize: 72, fontWeight: 900, fontFamily: "Impact", lineHeight: 1 }}>$0</div>
                <div style={{ color: "#F97316", fontSize: 32, fontFamily: "system-ui", marginTop: 8 }}>
                  Borrowed at <span style={{ color: "#EF4444", fontWeight: 900 }}>24% interest</span>
                </div>
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 8: Year 11 — Retirement */}
        {scene === 8 && (
          <Sequence from={2010} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 36, padding: "0 80px" }}>
              <YearBadge year="YEAR 11" subtitle="Time to Retire" color="#475569" />
              <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%",
                opacity: interpolate(localFrame, [25, 50], [0, 1], { extrapolateLeft: "clamp" }) }}>
                {[
                  { label: "Investments", value: "$0", bad: true },
                  { label: "Rental Income", value: "$0", bad: true },
                  { label: "Business", value: "$0", bad: true },
                  { label: "Pension", value: "Barely covers rent", bad: true },
                ].map((row, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between",
                    backgroundColor: "#1E293B", borderRadius: 14, padding: "16px 28px",
                    opacity: interpolate(localFrame - i * 15, [0, 20], [0, 1], { extrapolateLeft: "clamp" }),
                  }}>
                    <span style={{ color: "#94A3B8", fontSize: 30, fontFamily: "system-ui" }}>{row.label}</span>
                    <span style={{ color: row.bad ? "#EF4444" : "#22C55E", fontSize: 32, fontWeight: 700, fontFamily: "Impact" }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 9: Funeral / The verdict */}
        {scene === 9 && (
          <Sequence from={2250} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 40, padding: "0 80px" }}>
              <div style={{ fontSize: 80, opacity: spring({ frame: localFrame, fps, config: { damping: 14 } }) }}>⚰️</div>
              <div style={{ color: "#94A3B8", fontSize: 36, fontFamily: "system-ui", fontWeight: 600, textAlign: "center",
                opacity: interpolate(localFrame, [15, 40], [0, 1], { extrapolateLeft: "clamp" }) }}>
                He earned a million dollars.
              </div>
              <BigStat label="" value="$0" subLabel="in lasting wealth" color="#F8FAFC" accentColor="#EF4444" revealFrame={30} />
              <div style={{ color: "#F1F5F9", fontSize: 38, fontWeight: 700, fontFamily: "system-ui", textAlign: "center",
                opacity: interpolate(localFrame, [100, 125], [0, 1], { extrapolateLeft: "clamp" }) }}>
                He wasn't stupid.<br />
                <span style={{ color: "#F97316" }}>He was just normal.</span>
              </div>
              <div style={{ color: "#64748B", fontSize: 30, fontStyle: "italic", fontFamily: "system-ui",
                opacity: interpolate(localFrame, [145, 170], [0, 1], { extrapolateLeft: "clamp" }) }}>
                And normal, in this economy, is quietly broke.
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 10: The 4 lessons */}
        {scene === 10 && (
          <Sequence from={2490} durationInFrames={240}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 28, padding: "60px 70px" }}>
              <div style={{ color: "#FBBF24", fontSize: 46, fontWeight: 900, fontFamily: "Impact", letterSpacing: 2,
                opacity: spring({ frame: localFrame, fps, config: { damping: 14 } }),
                textShadow: "0 0 30px #F59E0B" }}>
                4 THINGS MARCUS NEVER LEARNED
              </div>
              <LessonCard number="1" text="Your lifestyle should grow SLOWER than your income" revealFrame={15} color="#22C55E" />
              <LessonCard number="2" text="Emergency fund isn't optional — it's your foundation" revealFrame={45} color="#3B82F6" />
              <LessonCard number="3" text="Time IN the market beats timing the market" revealFrame={75} color="#8B5CF6" />
              <LessonCard number="4" text="Earning ≠ Building Wealth. Make money work for you." revealFrame={105} color="#F97316" />
            </AbsoluteFill>
          </Sequence>
        )}

        {/* SCENE 11: CTA */}
        {scene === 11 && (
          <Sequence from={2730} durationInFrames={225}>
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 50, padding: "0 80px" }}>
              <div style={{
                color: "#F8FAFC",
                fontSize: 100,
                fontWeight: 900,
                fontFamily: "Impact, sans-serif",
                textAlign: "center",
                lineHeight: 1.05,
                transform: `scale(${spring({ frame: localFrame, fps, config: { damping: 11, mass: 0.7 } })})`,
                textShadow: "0 0 60px rgba(239,68,68,0.7), 0 8px 24px rgba(0,0,0,0.9)",
              }}>
                DON'T BE<br />
                <span style={{ color: "#EF4444", textShadow: "0 0 60px #DC2626" }}>MARCUS.</span>
              </div>
              <div style={{ color: "#94A3B8", fontSize: 34, fontFamily: "system-ui", textAlign: "center",
                opacity: interpolate(localFrame, [45, 70], [0, 1], { extrapolateLeft: "clamp" }), lineHeight: 1.5 }}>
                Start with an emergency fund.<br />
                Invest early. Live below your means.
              </div>
              <div style={{ color: "#FBBF24", fontSize: 36, fontWeight: 700, fontFamily: "system-ui",
                opacity: interpolate(localFrame, [90, 115], [0, 1], { extrapolateLeft: "clamp" }),
                textAlign: "center" }}>
                💡 Follow for more money lessons 💡
              </div>
            </AbsoluteFill>
          </Sequence>
        )}

      </AbsoluteFill>

      {/* ── MARCUS STICK FIGURE (bottom section) ── */}
      {scene !== 2 && scene !== 9 && (
        <MarcusStick
          pose={currentPose}
          x={320}
          y={scene >= 10 ? 1420 : 1240}
          scale={scene === 11 ? 0.75 : scene >= 10 ? 0.65 : 0.85}
          age={marcusAge}
          color="#F8FAFC"
        />
      )}

      {/* ── FRAME NUMBER / PROGRESS BAR (at the bottom) ── */}
      <AbsoluteFill style={{ zIndex: 50, pointerEvents: "none", justifyContent: "flex-end", alignItems: "stretch" }}>
        <div style={{ height: 8, backgroundColor: "#0F172A" }}>
          <div style={{
            width: `${(frame / durationInFrames) * 100}%`,
            height: "100%",
            background: "linear-gradient(90deg, #6366F1, #22C55E)",
            transition: "none",
          }} />
        </div>
      </AbsoluteFill>

      {/* ── KINETIC CAPTIONS ── */}
      {words.length > 0 && <MarcusCaptions words={words} />}
    </AbsoluteFill>
  );
};
