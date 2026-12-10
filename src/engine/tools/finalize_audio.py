#!/usr/bin/env python3
"""finalize_audio.py - two-pass loudness normalisation of the audio in a finished render (video stream is copied, not re-encoded).
Usage: python3 finalize_audio.py in.mp4 out.mp4 [-14] [-1.5]      (target integrated LUFS, true-peak dBTP).  Needs ffmpeg on PATH.
Mix order BEFORE this step: narration first, music bed about 12 dB under the narration, short SFX on actions; then this tool sets the final level."""
import sys, json, re, subprocess
src, dst = sys.argv[1], sys.argv[2]; I = float(sys.argv[3]) if len(sys.argv) > 3 else -14.0; TP = float(sys.argv[4]) if len(sys.argv) > 4 else -1.5
af = f'loudnorm=I={I}:TP={TP}:LRA=9:print_format=json'
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-vn', '-af', af, '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0))
af2 = (f'loudnorm=I={I}:TP={TP}:LRA=9:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}:'
       f'measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true')
subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-c:v', 'copy', '-af', af2, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
print(f'in: {m["input_i"]} LUFS / {m["input_tp"]} dBTP  ->  target {I} LUFS / {TP} dBTP  ->  {dst}')
