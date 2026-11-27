import React from "react";
import { Composition } from "remotion";
import { ShortsComposition, ShortsCompositionMetadata } from "./ShortsComposition";
import { LongFormComposition, LongFormCompositionMetadata } from "./LongFormComposition";
import { StickHorrorComposition } from "./stick/StickHorrorComposition";
import { MarcusComposition } from "./marcus/MarcusComposition";

/**
 * Root component for the Remotion video pipeline.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 2D Stick Character Horror Story Composition — 9:16 vertical Shorts */}
      <Composition
        id="StickHorrorComposition"
        component={StickHorrorComposition}
        durationInFrames={2575}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Marcus Money Lesson — 9:16 vertical Shorts (~98.5s) */}
      <Composition
        id="MarcusMoneyLesson"
        component={MarcusComposition}
        durationInFrames={2955}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Main Shorts Composition — 9:16 vertical video */}
      <Composition
        id="ShortsComposition"
        component={ShortsComposition}
        durationInFrames={1200}
        fps={30}
        width={1080}
        height={1920}
        calculateMetadata={ShortsCompositionMetadata}
        defaultProps={{
          shots: [],
          words: [],
          timing: [],
          narrationSrc: "project_assets/narration.mp3",
        }}
      />

      {/* Long-form Composition — 16:9 landscape video */}
      <Composition
        id="LongFormComposition"
        component={LongFormComposition}
        durationInFrames={5400}
        fps={30}
        width={1920}
        height={1080}
        calculateMetadata={LongFormCompositionMetadata}
        defaultProps={{
          shots: [],
          words: [],
          timing: [],
          narrationSrc: "project_assets/narration.mp3",
        }}
      />
    </>
  );
};

export { ShortsComposition, ShortsCompositionMetadata };
export { LongFormComposition, LongFormCompositionMetadata };
export { StickHorrorComposition };
export { MarcusComposition };
