// Frame-locked word-by-word captions for Day30Progression (34.41s @ 30fps = 1032 frames)
export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };
export type CaptionChunk = { start: number; end: number; tokens: CaptionToken[] };

const RAW: [number, number, string, string[]][] = [
  [0.00, 0.90, "I spent", ["spent"]],
  [0.90, 1.50, "30 days", ["30", "days"]],
  [1.50, 2.35, "teaching Claude Code", ["Claude", "Code"]],
  [2.35, 3.15, "to make 3D", ["3D"]],
  [3.15, 3.95, "like Ricks Clips", ["Ricks", "Clips"]],
  [4.00, 4.90, "DAY 1", ["DAY", "1"]],
  [4.90, 5.65, "only do", []],
  [5.65, 6.45, "flat 2D", ["flat", "2D"]],
  [6.50, 7.45, "DAY 9", ["DAY", "9"]],
  [7.45, 8.55, "cheap textures", ["cheap", "textures"]],
  [8.55, 9.65, "stiff characters", ["characters"]],
  [9.70, 10.75, "DAY 20", ["DAY", "20"]],
  [10.75, 11.75, "it looked good", ["good"]],
  [11.75, 12.65, "camera didn't", ["didn't"]],
  [12.70, 13.75, "DAY 30", ["DAY", "30"]],
  [13.75, 14.95, "Then I posted it", ["posted"]],
  [14.95, 16.55, "59M VIEWS", ["59M", "VIEWS"]],
  [16.55, 18.45, "$10K+", ["$10K+"]],
  [18.50, 19.65, "the whole month", ["month"]],
  [19.65, 20.85, "into one skill", ["skill"]],
  [20.85, 22.05, "for Claude Code", ["Claude", "Code"]],
  [22.05, 23.05, "230+ people", ["230+"]],
  [23.05, 24.15, "already did", ["did"]],
  [24.15, 24.95, "Rated 4.8", ["4.8"]],
  [25.00, 26.25, "the Studio drops", ["Studio"]],
  [26.25, 27.35, "An editor", ["editor"]],
  [27.35, 28.45, "for all of it", ["all"]],
  [28.50, 29.75, "Most people", ["Most"]],
  [29.75, 30.85, "on DAY 1", ["DAY", "1"]],
  [30.85, 32.05, "Comment ZERO", ["ZERO"]],
  [32.05, 34.41, "and skip to DAY 30", ["skip", "DAY", "30"]],
];

export const CAPTION_CHUNKS: CaptionChunk[] = RAW.map(([start, end, text, hi]) => {
  const words = text.split(" ");
  const dt = (end - start) / Math.max(1, words.length);
  return {
    start,
    end,
    tokens: words.map((w, i) => ({
      text: w,
      highlight: hi.includes(w) || hi.includes(w.replace(/[.,!?+]/g, "")),
      start: Number((start + i * dt).toFixed(3)),
      end: Number((start + (i + 1) * dt).toFixed(3)),
    })),
  };
});
