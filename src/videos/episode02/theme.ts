export const THEME = {
  yellow: "#FFE600", // main caption + number highlight
  white: "#FFFFFF",
  outline: "#1A1A1A", // text stroke
  accent: "#FF3B30", // danger / loss
  green: "#2ECC71", // profit / earning
  cardBg: "#14213D",
  cardBorder: "#FFE600",
} as const;

export const FONT = "'Montserrat', 'Arial Black', 'DejaVu Sans', sans-serif";

export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;
export const TOTAL_DURATION_SEC = 38;
export const TOTAL_FRAMES = VIDEO_FPS * TOTAL_DURATION_SEC; // 1140 frames
