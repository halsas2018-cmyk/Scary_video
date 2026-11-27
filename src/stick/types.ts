export interface StoryBeat {
  id: number;
  sentence: string;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
}

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}
