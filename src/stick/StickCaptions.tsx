import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { WordTimestamp } from "./types";

interface StickCaptionsProps {
  words: WordTimestamp[];
}

export const StickCaptions: React.FC<StickCaptionsProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Group words into short dramatic 3-6 word phrases
  const phrases = useMemo(() => {
    const list: { start: number; end: number; words: WordTimestamp[] }[] = [];
    let currentWords: WordTimestamp[] = [];
    let phraseStart = 0;

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (currentWords.length === 0) {
        phraseStart = w.start;
      }
      currentWords.push(w);

      const isPunctuation = /[.?!]$/.test(w.word);
      const isTooLong = currentWords.length >= 5;
      const nextWord = words[i + 1];
      const hasLongPause = nextWord && nextWord.start - w.end > 0.45;

      if (isPunctuation || isTooLong || hasLongPause || i === words.length - 1) {
        list.push({
          start: phraseStart,
          end: Math.max(w.end, (nextWord ? nextWord.start - 0.05 : w.end + 0.3)),
          words: currentWords,
        });
        currentWords = [];
      }
    }
    return list;
  }, [words]);

  // Find active phrase
  const activePhrase = useMemo(() => {
    return phrases.find((p) => currentTime >= p.start && currentTime <= p.end);
  }, [phrases, currentTime]);

  if (!activePhrase) return null;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 220,
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
          maxWidth: "88%",
          backgroundColor: "rgba(3, 7, 18, 0.72)",
          padding: "16px 28px",
          borderRadius: 24,
          backdropFilter: "blur(8px)",
          border: "2px solid rgba(255, 255, 255, 0.12)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.8)",
        }}
      >
        {activePhrase.words.map((w, idx) => {
          const isActive = currentTime >= w.start && currentTime <= w.end;
          const isSpoken = currentTime >= w.start;

          // Pop animation when word starts
          const wordFrame = Math.round(w.start * fps);
          const age = frame - wordFrame;
          const pop =
            isActive && age >= 0
              ? spring({
                  frame: age,
                  fps,
                  config: { damping: 10, mass: 0.5, stiffness: 200 },
                })
              : 1;

          // Color accents
          const isUrgentWord = /Knock|knocks|froze|candle|shadow|strange|inside|wardrobe/i.test(w.word);

          return (
            <span
              key={idx}
              style={{
                fontFamily: "'Impact', 'Arial Black', sans-serif",
                fontSize: 42,
                fontWeight: 900,
                letterSpacing: 1.2,
                textTransform: "uppercase",
                color: isActive
                  ? isUrgentWord
                    ? "#FF0055"
                    : "#FFE600"
                  : isSpoken
                    ? "#FFFFFF"
                    : "rgba(255, 255, 255, 0.4)",
                transform: `scale(${isActive ? 1.05 + (pop - 1) * 0.25 : 1})`,
                display: "inline-block",
                textShadow: isActive
                  ? isUrgentWord
                    ? "0 0 20px #FF0055, 0 4px 8px rgba(0,0,0,0.9)"
                    : "0 0 20px #FFE600, 0 4px 8px rgba(0,0,0,0.9)"
                  : "0 3px 6px rgba(0,0,0,0.9)",
                WebkitTextStroke: isActive ? "2px #000000" : "1.5px #000000",
                transition: "all 0.08s ease-out",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
