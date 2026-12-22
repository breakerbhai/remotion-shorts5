#!/usr/bin/env bash
set -euo pipefail

COMP="Day4IndiaKiFauj"
TOTAL_FRAMES=2130
CHUNK_SIZE=150
TOTAL_CHUNKS=15
CHUNK_DIR="local_chunks"
FINAL_OUT="india_ki_fauj_day4_final.mp4"
MIN_BYTES=102400

mkdir -p "$CHUNK_DIR"

if [ ! -f "public/audio/day4_india_ki_fauj_sfx.wav" ] && [ -f "scripts/gen-day4-india-sfx.mjs" ]; then
  node scripts/gen-day4-india-sfx.mjs
fi

BROWSER_EXEC="/data/user/0/id.vern.antigravity/files/home/.claude/skills/cartoon-3d-short/templates/scripts/headless_lavapipe.sh"
BIN_DIR="/data/user/0/id.vern.antigravity/files/usr/bin"

START_ALL=$(date +%s)

for ((i = 0; i < TOTAL_CHUNKS; i++)); do
  START_FRAME=$((i * CHUNK_SIZE))
  END_FRAME=$((START_FRAME + CHUNK_SIZE - 1))
  if [ "$END_FRAME" -ge "$TOTAL_FRAMES" ]; then
    END_FRAME=$((TOTAL_FRAMES - 1))
  fi

  PADDED=$(printf "%02d" "$i")
  OUT_FILE="${CHUNK_DIR}/chunk_${PADDED}.mp4"

  if [ -f "$OUT_FILE" ]; then
    FILE_SIZE=$(wc -c < "$OUT_FILE" | tr -d ' ')
    if [ "$FILE_SIZE" -gt "$MIN_BYTES" ]; then
      ELAPSED=$(($(date +%s) - START_ALL))
      echo "Chunk $((i + 1))/${TOTAL_CHUNKS} done (skipped existing ${OUT_FILE}, ${FILE_SIZE} bytes) - elapsed ${ELAPSED}s"
      continue
    fi
    rm -f "$OUT_FILE"
  fi

  echo "Rendering Chunk $((i + 1))/${TOTAL_CHUNKS}: ${COMP} frames ${START_FRAME}-${END_FRAME} -> ${OUT_FILE}"
  if ! node ./node_modules/.bin/remotion render src/index.ts "$COMP" "$OUT_FILE" \
    --frames="${START_FRAME}-${END_FRAME}" \
    --concurrency=1 \
    --browser-executable="$BROWSER_EXEC" \
    --binaries-directory="$BIN_DIR" \
    --chrome-mode=headless-shell \
    --gl=angle \
    --timeout=180000 \
    --log=error; then
    echo "angle failed on chunk ${PADDED}; retrying with --gl=swiftshader..."
    rm -f "$OUT_FILE"
    node ./node_modules/.bin/remotion render src/index.ts "$COMP" "$OUT_FILE" \
      --frames="${START_FRAME}-${END_FRAME}" \
      --concurrency=1 \
      --browser-executable="$BROWSER_EXEC" \
      --binaries-directory="$BIN_DIR" \
      --chrome-mode=headless-shell \
      --gl=swiftshader \
      --timeout=180000 \
      --log=error
  fi

  ELAPSED=$(($(date +%s) - START_ALL))
  echo "Chunk $((i + 1))/${TOTAL_CHUNKS} done - elapsed ${ELAPSED}s"

  if [ "$i" -lt "$((TOTAL_CHUNKS - 1))" ]; then
    echo "Cooling break: sleeping 45s to free RAM and reduce heat..."
    sleep 45
  fi
done

: > chunks.txt
for ((i = 0; i < TOTAL_CHUNKS; i++)); do
  PADDED=$(printf "%02d" "$i")
  echo "file '${CHUNK_DIR}/chunk_${PADDED}.mp4'" >> chunks.txt
done

HAS_AUDIO=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "${CHUNK_DIR}/chunk_00.mp4" | head -n 1 || true)
if [ -n "$HAS_AUDIO" ]; then
  ffmpeg -y -f concat -safe 0 -i chunks.txt -c copy "$FINAL_OUT"
else
  ffmpeg -y -f concat -safe 0 -i chunks.txt -an -c:v copy "${CHUNK_DIR}/video_only.mp4"
  ffmpeg -y -i "${CHUNK_DIR}/video_only.mp4" -i "public/audio/day4_india_ki_fauj.mp3" \
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest "$FINAL_OUT"
fi

TOTAL_ELAPSED=$(($(date +%s) - START_ALL))
echo "All ${TOTAL_CHUNKS} chunks merged into ${FINAL_OUT} - total elapsed ${TOTAL_ELAPSED}s"
