#!/usr/bin/env python3
"""qc_video.py - measure a short with CODE (no eyeballing).  Usage:  python3 qc_video.py video.mp4 [out.json] [--family=continuous|mixed|cut] [--long=1]   |   python3 qc_video.py saved.json
Needs: python3, opencv-python, numpy, ffmpeg on PATH.  Measures: resolution, fps, duration, loudness, cuts per minute, shot length,
% frames with camera motion, brightness, saturation, caption band (% of frame height), yellow-highlight pixels, sharpness (Laplacian variance at a
fixed 480 px width, so 480p/720p/1080p files are comparable) and how many frames are blurrier than the video's own median.
Printed as JSON; verdicts against the targets live in references/10_WORKFLOW_MULTI_REF.md (section QC)."""
import sys, json, re, subprocess
import cv2, numpy as np

def loudness(path):
    try:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, timeout=120).stderr
        I = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
        return (float(I[-1]) if I else None), (float(P[-1]) if P else None)
    except Exception:
        return None, None

def analyze(path):
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    prev = prevh = None; mad = []; corr = []; sp = []; sat = []; lum = []; lap = []; rows = None; nrows = 0; yel = 0; nyel = 0; i = 0
    while True:
        ok, fr = cap.read()
        if not ok: break
        s = cv2.resize(fr, (180, 320), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY); hsv = cv2.cvtColor(s, cv2.COLOR_BGR2HSV)
        h = cv2.calcHist([hsv], [0, 1], None, [16, 8], [0, 180, 0, 256]); cv2.normalize(h, h)
        sat.append(float(hsv[..., 1].mean())); lum.append(float(g.mean()))
        if prev is not None:
            mad.append(float(np.abs(g.astype(np.float32) - prev.astype(np.float32)).mean())); corr.append(float(cv2.compareHist(prevh, h, cv2.HISTCMP_CORREL)))
            v = 0.0; p0 = cv2.goodFeaturesToTrack(prev, 150, 0.01, 6)
            if p0 is not None and len(p0) > 8:
                p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None); m = st.ravel() == 1
                if m.sum() > 8:
                    M, _ = cv2.estimateAffinePartial2D(p0[m], p1[m], method=cv2.RANSAC)
                    if M is not None: v = abs(M[0, 2]) / 180 * 100 * fps + abs(float(np.hypot(M[0, 0], M[1, 0])) - 1) * fps * 100
            sp.append(v)
        if i % 10 == 0:   # sharpness + caption analysis on a fixed-size copy
            big = cv2.resize(fr, (480, int(480 * H / W)), interpolation=cv2.INTER_AREA); bg = cv2.cvtColor(big, cv2.COLOR_BGR2GRAY)
            lap.append(float(cv2.Laplacian(bg, cv2.CV_64F).var()))
            wh = (big.min(axis=2) > 235)[:, int(big.shape[1] * .15):int(big.shape[1] * .85)].sum(1).astype(np.float64)
            rows = wh if rows is None else rows + wh; nrows += 1
            bh = cv2.cvtColor(big, cv2.COLOR_BGR2HSV); y0 = int(big.shape[0] * .6); y1 = int(big.shape[0] * .9)
            yel += int(((bh[..., 0] > 18) & (bh[..., 0] < 36) & (bh[..., 1] > 140) & (bh[..., 2] > 190))[y0:y1].sum()); nyel += 1
        prev = g; prevh = h; i += 1
    n = i; dur = n / fps; mad = np.array(mad); corr = np.array(corr); sp = np.convolve(np.array(sp), np.ones(5) / 5, 'same') if len(sp) else np.zeros(1)
    cuts = []
    for k in range(3, len(mad) - 3):
        nb = np.median(np.r_[mad[k - 3:k], mad[k + 1:k + 4]])
        if mad[k] > max(2.5 * nb, 14) and corr[k] < 0.7 and (not cuts or k + 1 - cuts[-1] > 6): cuts.append(k + 1)
    soft = 0; run = 0
    for c in corr:   # dissolve-like: histogram drifts for >= 4 frames without a hard cut
        if c < 0.9: run += 1
        else:
            if run >= 4: soft += 1
            run = 0
    r = rows / max(nrows, 1); band = np.where(r > 0.45 * r.max())[0] if r.max() > 0 else np.array([0])
    lap = np.array(lap) if lap else np.array([0.0]); med = float(np.median(lap))
    return dict(width=W, height=H, fps=round(fps, 2), frames=n, duration=round(dur, 1),
                cuts=len(cuts), cuts_per_min=round(len(cuts) / dur * 60, 1), avg_shot_s=round(dur / (len(cuts) + 1), 1), soft_transitions=soft,
                moving_pct=round(float((sp > 10).mean() * 100)), median_speed=round(float(np.median(sp)), 1),
                brightness=round(float(np.mean(lum)), 1), saturation=round(float(np.mean(sat)), 1),
                caption_band_pct=[round(band.min() / len(r) * 100), round(band.max() / len(r) * 100)], yellow_px_per_frame=int(yel / max(nyel, 1)),
                sharp_median=round(med, 1), sharp_p10=round(float(np.percentile(lap, 10)), 1), blurry_frames_pct=round(float((lap < 0.6 * med).mean() * 100), 1))

# ---- verdicts: HARD = must pass before a video is called finished; SOFT = family range, judge with the beat sheet; PROV = provisional until calibrated ----
FAMILIES = {'continuous': (0, 3.5), 'mixed': (4, 12), 'cut': (14, 30)}
def verdict(d, family='mixed', long_form=False):
    out = []
    def chk(level, name, ok, val, want): out.append((level, name, 'PASS' if ok else 'FAIL', val, want))
    chk('HARD', 'resolution 1080x1920', d['width'] == 1080 and d['height'] == 1920, f"{d['width']}x{d['height']}", '1080x1920')
    chk('HARD', 'fps 30', abs(d['fps'] - 30) < 0.1, d['fps'], 30)
    chk('HARD', 'loudness LUFS', d.get('lufs') is not None and -15.0 <= d['lufs'] <= -13.0, d.get('lufs'), '-15..-13 (target -14)')
    chk('HARD', 'true peak dBFS', d.get('true_peak') is not None and d['true_peak'] <= -1.0, d.get('true_peak'), '<= -1.0')
    chk('HARD', 'caption band % of height', d['caption_band_pct'][0] >= 65 and d['caption_band_pct'][1] <= 75, d['caption_band_pct'], 'inside 65..75 (refs 69-72)')
    lo, hi = (90, 130) if long_form else (45, 72)
    chk('SOFT', 'duration s', lo <= d['duration'] <= hi, d['duration'], f'{lo}..{hi}')
    a, b = FAMILIES[family]
    chk('SOFT', f'cuts per minute ({family})', a <= d['cuts_per_min'] <= b, d['cuts_per_min'], f'{a}..{b}')
    chk('SOFT', 'frames with camera motion %', d['moving_pct'] >= 50, d['moving_pct'], '>= 50 (refs 52-93, median 77)')
    chk('SOFT', 'brightness', 85 <= d['brightness'] <= 135, d['brightness'], '85..135 (refs 87-134)')
    chk('SOFT', 'saturation', 75 <= d['saturation'] <= 155, d['saturation'], '75..155 (refs 78-154)')
    chk('PROV', 'blurry frames % (no-blur rule)', d['blurry_frames_pct'] <= 8, d['blurry_frames_pct'], '<= 8 (refs 13-27 because of DOF; calibrate on first dof=0 render)')
    chk('PROV', 'sharp p10 / median', d['sharp_median'] > 0 and d['sharp_p10'] / d['sharp_median'] >= 0.40, round(d['sharp_p10'] / max(d['sharp_median'], 1e-9), 2), '>= 0.40 (refs 0.32-0.52)')
    return out

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]; flags = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    family = flags.get('family', 'mixed'); lf = flags.get('long', '0') == '1'
    if args[0].endswith('.json'): d = json.load(open(args[0]))          # re-judge a saved measurement
    else:
        d = analyze(args[0]); I, P = loudness(args[0]); d['lufs'] = I; d['true_peak'] = P
        if len(args) > 1: open(args[1], 'w').write(json.dumps(d, indent=1))
    print(json.dumps(d, indent=1)); print()
    bad = 0
    for lvl, name, res, val, want in verdict(d, family, lf):
        print(f'{res:4} [{lvl}] {name}: {val}   (want {want})'); bad += (res == 'FAIL' and lvl == 'HARD')
    print('\nRESULT:', 'READY (all HARD pass)' if not bad else f'NOT READY ({bad} HARD failing)')
    sys.exit(1 if bad else 0)
