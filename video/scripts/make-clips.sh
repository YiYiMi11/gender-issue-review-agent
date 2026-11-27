#!/bin/zsh
set -euo pipefail

cd "$(dirname "$0")/.."
export DYLD_LIBRARY_PATH="$PWD/node_modules/@remotion/compositor-darwin-arm64"
FF="$PWD/node_modules/@remotion/compositor-darwin-arm64/ffmpeg"
SRC="录屏2026-11-27 00.37.29.mov"
OUT="public/clips"
mkdir -p "$OUT"

# 参数：名称 起点秒 时长秒 裁切模式
# full = 保留左侧任务栏；main = 放大主工作区
while read -r name start duration mode; do
  [[ -z "$name" ]] && continue
  if [[ "$mode" == "main" ]]; then
    CROP="crop=2320:1305:240:180"
  else
    CROP="crop=2560:1440:0:180"
  fi
  echo "生成 $name"
  "$FF" -y -nostdin -hide_banner -loglevel error \
    -ss "$start" -i "$SRC" -t "$duration" -an \
    -vf "$CROP,scale=1920:1080:flags=lanczos" -r 30 \
    -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
    -movflags +faststart "$OUT/$name.mp4"
done <<'LIST'
home 4.5 19.3 full
empty 24.5 3.7 full
settings 28.0 12.0 full
news 43.5 4.0 full
paste 50.2 6.0 full
progress1 56.2 6.8 full
progress2 72.0 6.2 full
report 78.6 5.4 main
suggest 82.5 4.0 main
apply 86.5 3.7 main
diff 90.2 4.0 main
recheck 94.2 9.8 main
compare 110.0 6.0 main
green 116.0 8.2 main
audit 124.2 3.8 main
pdf 180.0 12.0 full
second 204.0 8.0 main
secondapply 224.0 4.0 main
secondrecheck 240.0 16.0 main
role1 228.0 2.0 full
role2 280.0 2.0 full
LIST

echo "全部片段完成"
ls -lh "$OUT"
