#!/usr/bin/env python3
"""
Frame-by-frame camera check (user, Dec 4 2026: "watch every video yourself, frame by frame, and find the mistakes").
Reads EVERY frame of a video and measures, per frame:
  - cuts (the picture changes completely),
  - camera speed (how far the whole picture slides between two frames, phase correlation),
  - POPs: inside one shot, a sudden jump in the picture that is not a cut (something appears/vanishes, a bike pops away),
  - STOP-AND-GO: inside one shot, the camera speed drops to almost nothing and then speeds up again
    (move-stop-move-stop). A follow shot must glide at an even speed.
Usage: python3 tools/motion_check.py out/<video>.mp4 [--fps N] [--plot out/watch/<name>/motion.png] [--times out/x.txt]
(--times writes the problem times, one per line, for tools/watch_video.sh)
Run it on every finished video and fix every STOP-AND-GO and POP it lists (then look at those moments on a sheet).
It also works on reference videos, to measure their shot lengths and camera speeds.
"""
import subprocess, sys, json
import numpy as np

W, H = 144, 256


def frames(path, fps=None):
    vf = f'scale={W}:{H},format=gray'
    if fps:
        vf = f'fps={fps},' + vf
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', vf, '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    n = W * H
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)


def rate(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', path]).decode().strip().split('\n')[0].strip(',')
    a, b = out.split('/')
    return float(a) / float(b)


WIN = np.outer(np.hanning(H), np.hanning(W)).astype(np.float32)


def shift(a, b):
    """global translation between two frames (pixels of the 144x256 picture) + peak strength"""
    A = np.fft.fft2((a - a.mean()) * WIN)
    B = np.fft.fft2((b - b.mean()) * WIN)
    R = A * np.conj(B)
    R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real
    i = np.unravel_index(np.argmax(r), r.shape)
    dy, dx = i
    if dy > H // 2:
        dy -= H
    if dx > W // 2:
        dx -= W
    return float(dx), float(dy), float(r.max())


def analyse(path, fps=None):
    f0 = fps or rate(path)
    prev = None
    rows = []
    for k, fr in enumerate(frames(path, fps)):
        if prev is not None:
            diff = float(np.mean(np.abs(fr - prev)))
            # picture-structure change, insensitive to brightness: correlation of gradients
            ga = np.hypot(*np.gradient(prev)); gb = np.hypot(*np.gradient(fr))
            corr = float(np.corrcoef(ga.ravel(), gb.ravel())[0, 1])
            dx, dy, pk = shift(prev, fr)
            rows.append(dict(f=k, t=k / f0, diff=diff, corr=corr, dx=dx, dy=dy, peak=pk, std=float(fr.std()), mean=float(fr.mean())))
        prev = fr
    return f0, rows


def report(path, fps=None, plot=None, times_out=None):
    f0, rows = analyse(path, fps)
    if not rows:
        print('no frames'); return
    diffs = np.array([r['diff'] for r in rows])
    # cut = picture structure no longer matches
    med = np.median(diffs)
    cuts = []
    for i, r in enumerate(rows):
        lo, hi = max(0, i - 6), min(len(rows), i + 7)
        nb = np.median(np.r_[diffs[lo:i], diffs[i + 1:hi]]) if hi - lo > 1 else med
        if (r['corr'] < 0.35 and r['diff'] > 6) or (r['diff'] > 18 and r['diff'] > 4 * nb):
            cuts.append(r)
    cut_t = [r['t'] for r in cuts]
    # shots
    bounds = [0.0] + cut_t + [rows[-1]['t']]
    shots = [(bounds[i], bounds[i + 1]) for i in range(len(bounds) - 1) if bounds[i + 1] - bounds[i] > 0.05]
    lens = np.array([b - a for a, b in shots])
    speed = np.array([np.hypot(r['dx'], r['dy']) * (30.0 / f0) for r in rows])  # px per 1/30 s
    # smooth the speed over ~0.1 s
    k = max(1, int(round(f0 * 0.1)))
    sm = np.convolve(speed, np.ones(k) / k, mode='same')
    issues = []
    cutset = set(r['f'] for r in cuts)
    # POP: a jump inside a shot (not a cut): diff spike vs. its neighbours
    for i, r in enumerate(rows):
        if r['f'] in cutset:
            continue
        lo, hi = max(0, i - 6), min(len(rows), i + 7)
        nb = np.median(np.r_[diffs[lo:i], diffs[i + 1:hi]]) if hi - lo > 1 else diffs[i]
        if r['diff'] > max(4.0, 3.2 * nb) and r['corr'] > 0.35 and r['diff'] <= 18:
            near_cut = any(abs(r['t'] - c) < 0.08 for c in cut_t)
            if not near_cut:
                issues.append((r['t'], 'POP', f'sudden jump inside a shot (diff {r["diff"]:.1f} vs {nb:.1f} around it)'))
    # STOP-AND-GO inside each shot: speed falls under 30% of the moves around it and climbs back, within 1.2 s
    for a, b in shots:
        idx = [i for i, r in enumerate(rows) if a + 0.1 < r['t'] < b - 0.1]
        if len(idx) < int(f0 * 0.8):
            continue
        s = sm[idx]
        w = int(f0 * 0.6)
        for j in range(w, len(s) - w):
            if s[j] != s[max(0, j - 2):j + 3].min():
                continue
            before, after = s[j - w:j].max(), s[j + 1:j + 1 + w].max()
            if min(before, after) > 1.6 and s[j] < 0.3 * min(before, after):
                issues.append((rows[idx[j]]['t'], 'STOP-AND-GO', f'camera slows to {s[j]:.2f} px between moves of {before:.1f} and {after:.1f} px/frame'))
    # BLANK: a flat picture (empty sky colour, black, white) = nothing rendered or the camera inside something
    for r in rows:
        if r['std'] < 6:
            issues.append((r['t'], 'BLANK', f'flat frame (brightness {r["mean"]:.0f}, contrast {r["std"]:.1f})'))
    # merge issues closer than 0.3 s
    issues.sort()
    merged = []
    for it in issues:
        if merged and it[1] == merged[-1][1] and it[0] - merged[-1][0] < 0.3:
            continue
        merged.append(it)
    print(f'{path}: {len(rows) + 1} frames at {f0:g} fps = {rows[-1]["t"]:.2f} s')
    print(f'shots: {len(shots)}   length avg {lens.mean():.2f} s  median {np.median(lens):.2f} s  min {lens.min():.2f}  max {lens.max():.2f}')
    print(f'camera speed (px/frame at 30fps, 144px wide picture): median {np.median(speed):.2f}  moving (>0.5) {100 * np.mean(speed > 0.5):.0f}% of frames  still (<0.15) {100 * np.mean(speed < 0.15):.0f}%')
    print('cuts at: ' + ' '.join(f'{t:.2f}' for t in cut_t))
    if merged:
        print(f'{len(merged)} PROBLEMS:')
        for t, kind, msg in merged:
            print(f'  {t:6.2f} s  {kind:12s} {msg}')
    else:
        print('no POP / STOP-AND-GO / BLANK found')
    if times_out:
        open(times_out, 'w').write('\n'.join(f'{t:.2f} {k}' for t, k, _ in merged))
    if plot:
        try:
            from PIL import Image, ImageDraw
            Wp, Hp = 1600, 300
            im = Image.new('RGB', (Wp, Hp), 'white'); d = ImageDraw.Draw(im)
            T = rows[-1]['t']
            mx = max(4, np.percentile(sm, 99))
            pts = [(r['t'] / T * Wp, Hp - 20 - sm[i] / mx * (Hp - 40)) for i, r in enumerate(rows)]
            d.line(pts, fill='blue', width=2)
            for c in cut_t:
                d.line([(c / T * Wp, 0), (c / T * Wp, Hp)], fill='gray')
            for t, kind, _ in merged:
                d.ellipse([t / T * Wp - 5, 5, t / T * Wp + 5, 15], fill='red' if kind == 'POP' else 'orange')
            for s in range(int(T) + 1):
                d.text((s / T * Wp + 2, Hp - 14), str(s), fill='black')
            im.save(plot)
            print('plot:', plot)
        except Exception as e:
            print('plot failed', e)
    return dict(shots=shots, cuts=cut_t, issues=merged, speed=speed.tolist())


if __name__ == '__main__':
    a = sys.argv[1:]
    fps = None; plot = None
    if '--fps' in a:
        i = a.index('--fps'); fps = float(a[i + 1]); del a[i:i + 2]
    if '--plot' in a:
        i = a.index('--plot'); plot = a[i + 1]; del a[i:i + 2]
    times = None
    if '--times' in a:
        i = a.index('--times'); times = a[i + 1]; del a[i:i + 2]
    for p in a:
        report(p, fps, plot, times)
