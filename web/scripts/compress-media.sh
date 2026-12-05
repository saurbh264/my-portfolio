#!/usr/bin/env bash
# Compress images and videos in public in place.
# Resize files proportionally to a maximum width of 1920 pixels.
# Encode videos as H.264 at approximately 2 Mbps with 128 kbps AAC and fast start.
# Re-encode images using the settings for each format below.
# Replace a file only if compression succeeds and produces a smaller file.
set -u
DIRS=("public/works" "public/images")
LOG="scripts/compress-media.log"
: > "$LOG"

# Round video width down to an even number. FFmpeg calculates the even height.
VSCALE="scale=w='trunc(min(1920\,iw)/2)*2':h=-2:flags=lanczos"
ISCALE="scale=w='min(1920\,iw)':h=-2:flags=lanczos"

human() { du -h "$1" 2>/dev/null | cut -f1; }
sizeof() { stat -f%z "$1" 2>/dev/null || echo 0; }

process() {
  local f="$1" ext lc tmp rc before after
  ext="${f##*.}"; lc=$(echo "$ext" | tr '[:upper:]' '[:lower:]')
  tmp="${f%.*}.__c__.${ext}"
  before=$(sizeof "$f")
  case "$lc" in
    mp4|mov|m4v|webm)
      ffmpeg -y -hide_banner -loglevel error -i "$f" -vf "$VSCALE" \
        -c:v libx264 -preset medium -b:v 2M -maxrate 2.6M -bufsize 5M \
        -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k "$tmp" </dev/null ;;
    jpg|jpeg)
      ffmpeg -y -hide_banner -loglevel error -i "$f" -vf "$ISCALE" -q:v 4 "$tmp" </dev/null ;;
    png)
      ffmpeg -y -hide_banner -loglevel error -i "$f" -vf "$ISCALE" -compression_level 100 "$tmp" </dev/null ;;
    webp)
      ffmpeg -y -hide_banner -loglevel error -i "$f" -vf "$ISCALE" -quality 80 "$tmp" </dev/null ;;
    gif)
      ffmpeg -y -hide_banner -loglevel error -i "$f" \
        -vf "${ISCALE},split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer" "$tmp" </dev/null ;;
    *) return ;;
  esac
  rc=$?
  if [ $rc -ne 0 ] || [ ! -s "$tmp" ]; then
    rm -f "$tmp"; echo "FAIL  $f (rc=$rc, original kept)" | tee -a "$LOG"; return
  fi
  after=$(sizeof "$tmp")
  if [ "$after" -lt "$before" ]; then
    mv -f "$tmp" "$f"
    echo "OK    $f  $(numfmt --to=iec $before 2>/dev/null || echo ${before}B) -> $(numfmt --to=iec $after 2>/dev/null || echo ${after}B)" | tee -a "$LOG"
  else
    rm -f "$tmp"; echo "SKIP  $f (compressed file is larger or equal, original kept)" | tee -a "$LOG"
  fi
}

for d in "${DIRS[@]}"; do
  [ -d "$d" ] || continue
  while IFS= read -r -d '' f; do process "$f"; done \
    < <(find "$d" -type f \( -iname '*.mp4' -o -iname '*.mov' -o -iname '*.m4v' -o -iname '*.webm' \
        -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.gif' \) -print0)
done

echo "==== DONE ====" | tee -a "$LOG"
echo "public/works: $(human public/works)  public/images: $(human public/images)" | tee -a "$LOG"
