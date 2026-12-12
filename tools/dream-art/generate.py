"""Generate Freya dream-homepage artwork (balloons, sky, clouds, organza, velvet, florals).
Usage: python3 assets.py OUT_DIR"""
import sys, os, math
import numpy as np, cv2

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def save(name, rgba, q=82):
    img = np.clip(rgba * 255, 0, 255).astype(np.uint8)
    if img.shape[2] == 4:
        img = cv2.cvtColor(img, cv2.COLOR_RGBA2BGRA)
    else:
        img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
    cv2.imwrite(os.path.join(OUT, name), img, [cv2.IMWRITE_WEBP_QUALITY, q])

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)])

def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

def fbm(h, w, octaves=6, base=4, seed=0):
    r = np.random.default_rng(seed); acc = np.zeros((h, w), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        s = base * 2 ** o
        g = r.random((max(2, int(h / w * s) + 2), s + 2)).astype(np.float32)
        acc += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC); tot += amp; amp *= 0.5
    return acc / tot

# ---------------------------------------------------------------- balloons
def balloon(name, base, irid=0.5, chrome=0.3, clear=False, phase=0.0, S=520):
    H = int(S * 1.18)
    y, x = np.mgrid[0:H, 0:S].astype(np.float32)
    cx, cy, R = S / 2, S * 0.5, S * 0.46
    nx = (x - cx) / R; ny = (y - cy) / (R * 1.08)
    shrink = 1 - 0.16 * np.clip(ny, 0, None) ** 2           # egg shape, narrower at the base
    nxs = nx / shrink
    d2 = nxs ** 2 + ny ** 2
    edge = 1.6 / R
    inside = smooth(1 + edge, 1 - edge, np.sqrt(d2))
    nz = np.sqrt(np.clip(1 - d2, 0, 1))
    N = np.stack([nxs, ny, nz], -1)
    L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    diff = np.clip((N * L).sum(-1), 0, 1)
    # reflection of a sky (up) / blush ground (down) environment
    ry = -(2 * nz * ny)  # approximate reflected y for view (0,0,1)
    sky = hexc('#a9cdf2') * (1 - smooth(-0.2, 0.6, ry))[..., None] + hexc('#fff4f0') * smooth(-0.2, 0.6, ry)[..., None]
    g = smooth(0.15, -0.35, ry)[..., None]
    env = sky * (1 - g) + hexc('#f3b6cf') * 0.9 * g
    env = cv2.GaussianBlur(env.astype(np.float32), (0, 0), S * 0.012)
    fres = (1 - nz) ** 2.2
    t = 1.6 * (1 - nz) + 0.35 * nxs + phase
    film = 0.5 + 0.5 * np.stack([np.cos(6.283 * (t + 0.0)), np.cos(6.283 * (t + 0.33)), np.cos(6.283 * (t + 0.67))], -1)
    film = 0.55 + 0.45 * film
    col = base * (0.42 + 0.58 * diff[..., None])
    col = col * (1 - chrome) + env * chrome * (0.6 + 0.4 * fres[..., None]) + base * chrome * 0.25
    col = col * (1 - irid * fres[..., None]) + film * irid * fres[..., None] * 1.05
    # pearl sheen band
    sheen = np.exp(-((nxs + 0.15) ** 2 + (ny + 0.05) ** 2) / 0.35) * 0.12
    col += sheen[..., None]
    Hh = L + np.array([0, 0, 1.0]); Hh /= np.linalg.norm(Hh)
    spec = np.clip((N * Hh).sum(-1), 0, 1) ** 90
    win = np.exp(-(((nxs + 0.38) / 0.16) ** 2 + ((ny + 0.42) / 0.09) ** 2))
    win2 = np.exp(-(((nxs - 0.42) / 0.09) ** 2 + ((ny - 0.35) / 0.18) ** 2)) * 0.35
    col += (spec * 1.2 + win * 0.75 + win2)[..., None]
    alpha = inside.copy()
    if clear:
        alpha = inside * (0.28 + 0.62 * fres + 0.6 * win + 0.6 * spec)
        col = col * 0.8 + 0.2
    # knot
    ky = cy + R * 1.08 * 0.985
    knot = ((np.abs(x - cx) < (y - ky) * 0.55 + 3) & (y > ky - 4) & (y < ky + S * 0.05)).astype(np.float32)
    knot = cv2.GaussianBlur(knot, (0, 0), 1.0)
    kc = base * 0.78
    col = col * (1 - knot[..., None]) + kc * knot[..., None]
    alpha = np.maximum(alpha, knot * (0.6 if clear else 1))
    rgba = np.dstack([np.clip(col, 0, 1), np.clip(alpha, 0, 1)])
    small = cv2.resize(rgba, (S // 2, H // 2), interpolation=cv2.INTER_AREA)
    save(name, small, 84)

balloon('balloon-pearl-pink.webp', hexc('#f6c3d6'), irid=0.55, chrome=0.25, phase=0.1)
balloon('balloon-lilac.webp', hexc('#d4c0f2'), irid=0.7, chrome=0.3, phase=0.45)
balloon('balloon-chrome-rose.webp', hexc('#e9a7c0'), irid=0.35, chrome=0.7, phase=0.8)
balloon('balloon-pearl.webp', hexc('#f7efe9'), irid=0.6, chrome=0.3, phase=0.25)
balloon('balloon-bubble.webp', hexc('#f2e6ff'), irid=0.95, chrome=0.2, clear=True, phase=0.6)
balloon('balloon-peach.webp', hexc('#ffd6c4'), irid=0.5, chrome=0.3, phase=0.95)
balloon('balloon-hero.webp', hexc('#f9d4e2'), irid=0.75, chrome=0.45, phase=0.3, S=1000)

# ---------------------------------------------------------------- sky + clouds
def clouds_layer(W, H, seed, cover, bottom_weight, clouds=None):
    r = np.random.default_rng(seed)
    d = np.zeros((H, W), np.float32)
    for (cx, cy, span, puff) in clouds:
        n = int(span / puff * 6)
        for i in range(n):
            t = r.uniform(-1, 1)
            x = cx + t * span / 2
            rad = puff * r.uniform(0.5, 1.15) * (1 - 0.55 * abs(t))
            y = cy - r.uniform(0, 1) * rad * 0.9
            cv2.circle(d, (int(x), int(y)), int(rad), 1.0, -1, cv2.LINE_AA)
        # flatten the base
        d[int(cy + puff * 0.35):, int(cx - span / 2 - puff):int(cx + span / 2 + puff)] *= 0.0
    detail = fbm(H, W, octaves=5, base=24, seed=seed + 1)
    d = cv2.GaussianBlur(d, (0, 0), max(2, W / 400))
    dens = smooth(0.25, 0.75, d + (detail - 0.5) * 0.45)
    blur = cv2.GaussianBlur(dens, (0, 0), W / 160)
    sh = np.roll(np.roll(blur, int(H * 0.03), 0), -int(W * 0.01), 1)
    lit = np.clip(0.62 + (blur - sh) * 3.0 + (detail - 0.5) * 0.25, 0, 1)
    hi, mid, lo = hexc('#fff7ef'), hexc('#fbd3e2'), hexc('#bfb2e6')
    col = lo * (1 - lit[..., None]) ** 2 + mid * 2 * (lit * (1 - lit))[..., None] + hi * (lit ** 2)[..., None]
    dens = cv2.GaussianBlur(dens, (0, 0), 1.2)
    return col, dens

W, H = 1600, 1000
yy = np.linspace(0, 1, H)[:, None, None]
skyc = hexc('#8fbdec') * (1 - yy) + hexc('#f9d7e6') * yy
skyc = skyc * (1 - smooth(0.5, 1.0, yy)) + hexc('#ffe3ea') * smooth(0.5, 1.0, yy)
skyc = np.broadcast_to(skyc, (H, W, 3)).copy()
col, dens = clouds_layer(W, H, 3, 0, 0, clouds=[(260, 330, 420, 70), (1250, 250, 520, 80), (820, 610, 360, 55), (120, 820, 500, 90), (1480, 760, 460, 85)])
sky = skyc * (1 - dens[..., None] * 0.9) + col * dens[..., None] * 0.9
save('sky.webp', sky, 78)
save('sky-sm.webp', cv2.resize(sky.astype(np.float32), (800, 500), interpolation=cv2.INTER_AREA), 76)

# front cotton-candy cloud bank (transparent)
W2, H2 = 1800, 640
col, dens = clouds_layer(W2, H2, 11, 0, 0, clouds=[(250, 600, 700, 150), (900, 640, 800, 170), (1550, 600, 700, 150)])
save('clouds-front.webp', np.dstack([col, dens]), 80)
col, dens = clouds_layer(W2, H2, 23, 0, 0, clouds=[(500, 560, 800, 120), (1300, 600, 900, 130)])
save('clouds-mid.webp', np.dstack([col * 0.96 + 0.04, dens * 0.85]), 78)

# ---------------------------------------------------------------- organza sheet
W, H = 1400, 1500
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
u = x / W; v = y / H
f = np.zeros_like(u)
for i in range(7):
    fr = rng.uniform(5, 22); ph = rng.uniform(0, 6.28); dr = rng.uniform(-2, 2)
    f += np.sin(u * fr * 6.283 + ph + v * dr) / (i + 1)
f = (f - f.min()) / (f.max() - f.min())
crease = fbm(H, W, octaves=6, base=10, seed=5)
bright = np.clip(f ** 1.6 + (crease - 0.5) * 0.35, 0, 1)
t = u * 1.2 + v * 0.4 + bright * 0.3
irid = 0.5 + 0.5 * np.stack([np.cos(6.283 * (t)), np.cos(6.283 * (t + 0.33)), np.cos(6.283 * (t + 0.67))], -1)
base = hexc('#e6c8f4')
col = base * (0.55 + 0.45 * bright[..., None]) * 0.75 + irid * 0.25 * bright[..., None] + 0.12 * bright[..., None] ** 3
hem = 0.94 + 0.03 * np.sin(u * 40) + 0.02 * np.sin(u * 13 + 1)
alpha = (0.22 + 0.5 * bright ** 1.5) * smooth(0, 0.06, u) * smooth(1, 0.94, u) * smooth(hem + 0.01, hem - 0.01, v)
save('organza.webp', np.dstack([np.clip(col, 0, 1), alpha]), 80)

# ---------------------------------------------------------------- velvet curtain panel (left; mirror for right)
W, H = 900, 1500
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
u = x / W; v = y / H
f = np.zeros_like(u)
for i in range(5):
    fr = [6, 9, 13, 19, 27][i] * (1 + 0.6 * (1 - v) * 0)
    f += np.sin(u * fr * 6.283 * (1 - 0.25 * v) + i * 1.7) / (i + 1)
f = (f - f.min()) / (f.max() - f.min())
pile = fbm(H, W, octaves=5, base=40, seed=9) * 0.08
s = np.clip(f + pile, 0, 1)
dark, mid, hi = hexc('#1d0309'), hexc('#5c0f24'), hexc('#c0566f')
col = dark * (1 - s[..., None]) ** 2 + mid * 2 * (s * (1 - s))[..., None] + hi * (s ** 4)[..., None] * 1.1
col *= (0.7 + 0.3 * smooth(0, 0.25, v))[..., None]  # darker top under the valance
inner = smooth(1.0, 0.86, u)  # inner edge shadow
col *= (0.55 + 0.45 * inner)[..., None]
save('velvet.webp', np.dstack([np.clip(col, 0, 1), np.ones_like(u)]), 80)

# ---------------------------------------------------------------- florals (baby's breath, blush blooms, greenery)
def floral(name, W=900, H=1300, seed=1, blooms=3):
    r = np.random.default_rng(seed)
    K = 2
    img = np.zeros((H * K, W * K, 4), np.float32)
    def put(layer):
        a = layer[..., 3:4]
        img[..., :3] = img[..., :3] * (1 - a) + layer[..., :3] * a
        img[..., 3:4] = img[..., 3:4] + a * (1 - img[..., 3:4])
    def bez(p0, p1, p2, n=40):
        t = np.linspace(0, 1, n)[:, None]
        return (1 - t) ** 2 * p0 + 2 * (1 - t) * t * p1 + t ** 2 * p2
    # greenery stems with eucalyptus-like round leaves
    lay = np.zeros_like(img)
    for s in range(6):
        p0 = np.array([r.uniform(0, 0.15) * W, H * r.uniform(0.85, 1.0)]) * K
        p2 = np.array([r.uniform(0.25, 0.95) * W, H * r.uniform(0.05, 0.6)]) * K
        p1 = (p0 + p2) / 2 + np.array([r.uniform(-120, 120), r.uniform(-160, 60)]) * K
        pts = bez(p0, p1, p2)
        green = hexc(['#5d7a5a', '#7f9b78', '#8fa68a', '#4e6b52'][s % 4])
        cv2.polylines(lay, [pts.astype(np.int32)], False, (*(green * 0.7), 1), 2 * K, cv2.LINE_AA)
        for j in range(6, 40, 5):
            px, py = pts[j]
            ang = math.degrees(math.atan2(*(pts[min(j + 1, 39)] - pts[j])[::-1]))
            for side in (-1, 1):
                rad = r.uniform(20, 34) * K * (1 - j / 70)
                off = np.array([math.cos(math.radians(ang + 90 * side)), math.sin(math.radians(ang + 90 * side))]) * rad * 0.9
                c = green * r.uniform(0.85, 1.2)
                cv2.ellipse(lay, (int(px + off[0] * 1.4), int(py + off[1] * 1.4)), (int(rad), int(rad * 0.42)), ang + 50 * side, 0, 360, (*np.clip(c, 0, 1), 1), -1, cv2.LINE_AA)
                cv2.ellipse(lay, (int(px + off[0] * 1.4), int(py + off[1] * 1.4)), (int(rad * .8), int(rad * .12)), ang + 50 * side, 0, 360, (*np.clip(c * 1.25 + .05, 0, 1), 0.6), -1, cv2.LINE_AA)
    lay[..., 3] = np.clip(lay[..., 3], 0, 1)
    put(lay)
    # baby's breath sprays
    lay = np.zeros_like(img)
    for s in range(7):
        p0 = np.array([r.uniform(0, 0.2) * W, H * r.uniform(0.8, 1.0)]) * K
        p2 = np.array([r.uniform(0.3, 0.9) * W, H * r.uniform(0.02, 0.45)]) * K
        p1 = (p0 + p2) / 2 + np.array([r.uniform(-100, 100), r.uniform(-120, 40)]) * K
        pts = bez(p0, p1, p2)
        cv2.polylines(lay, [pts.astype(np.int32)], False, (0.55, 0.5, 0.42, 0.9), int(1.2 * K), cv2.LINE_AA)
        for j in range(18, 40, 2):
            bx, by = pts[j]
            for b in range(3):
                ex = bx + r.uniform(-60, 60) * K; ey = by + r.uniform(-60, 20) * K
                cv2.line(lay, (int(bx), int(by)), (int(ex), int(ey)), (0.6, 0.55, 0.45, 0.7), K, cv2.LINE_AA)
                for k in range(r.integers(5, 11)):
                    fx = ex + r.normal(0, 9) * K; fy = ey + r.normal(0, 9) * K
                    pink = r.random() < 0.55
                    c = hexc('#f4c6d6') if pink else hexc('#fff7f2')
                    c = c * r.uniform(0.9, 1.05)
                    rr = r.uniform(2.6, 4.6) * K
                    cv2.circle(lay, (int(fx), int(fy)), int(rr), (*np.clip(c, 0, 1), 1), -1, cv2.LINE_AA)
                    cv2.circle(lay, (int(fx), int(fy)), max(1, int(rr * .35)), (*(c * .82), 1), -1, cv2.LINE_AA)
    put(lay)
    # blush five-petal blossoms scattered along the sprays
    lay = np.zeros_like(img)
    for bidx in range(blooms * 9):
        cx = r.uniform(0.15, 0.85) * W * K; cy = r.uniform(0.08, 0.7) * H * K
        R = r.uniform(14, 30) * K
        base = hexc(['#f8c8d8', '#f4b3c8', '#fde3ea', '#f6bcd0'][bidx % 4])
        rot = r.uniform(0, 72)
        for p in range(5):
            a = math.radians(rot + p * 72)
            px, py = cx + math.cos(a) * R * 0.55, cy + math.sin(a) * R * 0.55
            cv2.ellipse(lay, (int(px), int(py)), (int(R * 0.58), int(R * 0.46)), math.degrees(a), 0, 360, (*np.clip(base * 0.9, 0, 1), 1), -1, cv2.LINE_AA)
            cv2.ellipse(lay, (int(px + math.cos(a) * R * .06), int(py + math.sin(a) * R * .06)), (int(R * 0.48), int(R * 0.36)), math.degrees(a), 0, 360, (*np.clip(base * 1.06 + .03, 0, 1), 1), -1, cv2.LINE_AA)
        cv2.circle(lay, (int(cx), int(cy)), int(R * 0.28), (*hexc('#d9708f'), 1), -1, cv2.LINE_AA)
        for k in range(7):
            a = math.radians(k * 51 + rot)
            cv2.circle(lay, (int(cx + math.cos(a) * R * .3), int(cy + math.sin(a) * R * .3)), max(1, int(R * .07)), (*hexc('#e9c27a'), 1), -1, cv2.LINE_AA)
    put(lay)
    out = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
    rgb = out[..., :3] / np.maximum(out[..., 3:4], 1e-4) * (out[..., 3:4] > 0)
    out = np.dstack([np.clip(rgb, 0, 1), out[..., 3]])
    soft = cv2.GaussianBlur(out, (0, 0), 0.9)
    save(name, soft, 82)

floral('florals-left.webp', seed=2, blooms=3)
floral('florals-right.webp', seed=5, blooms=2)
floral('florals-small.webp', W=600, H=800, seed=8, blooms=1)
print('done', sorted(os.listdir(OUT)))
