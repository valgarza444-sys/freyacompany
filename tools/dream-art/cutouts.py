"""Cut out generated balloons and florals; prepare backgrounds. Usage: python3 -I cutouts.py SRC_DIR OUT_DIR"""
import sys, os
import numpy as np, cv2

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def save_rgba(name, bgr, a, q=86):
    im = np.dstack([bgr, a]).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, name), im, [cv2.IMWRITE_WEBP_QUALITY, q])

def save(name, bgr, q=80):
    cv2.imwrite(os.path.join(OUT, name), bgr, [cv2.IMWRITE_WEBP_QUALITY, q])

def crop(bgr, a, pad=6):
    ys, xs = np.where(a > 8)
    y0, y1, x0, x1 = max(ys.min() - pad, 0), ys.max() + pad, max(xs.min() - pad, 0), xs.max() + pad
    return bgr[y0:y1, x0:x1], a[y0:y1, x0:x1]

def keyed(img, bg, t0, t1):
    d = np.linalg.norm(img.astype(np.float32) - bg.astype(np.float32), axis=2)
    a = np.clip((d - t0) / (t1 - t0), 0, 1)
    return a

def unpremult(img, bg, a):
    af = np.maximum(a, 1e-3)[..., None]
    c = (img.astype(np.float32) - (1 - af) * bg.astype(np.float32)) / af
    return np.clip(c, 0, 255)

# ---------------- backgrounds ----------------
sky = cv2.imread(f'{SRC}/sky.png')
save('sky.webp', sky, 80)
save('sky-sm.webp', cv2.resize(sky, (960, 540), interpolation=cv2.INTER_AREA), 78)
def from_black(im, gain):
    f = im.astype(np.float32)
    a = np.clip(f.max(axis=2) / 255 * gain, 0, 1)
    a = np.where(a < 0.04, 0, a)
    c = np.clip(f / np.maximum(a, 1e-3)[..., None], 0, 255)
    return c.astype(np.uint8), (a * 255).astype(np.uint8)
clouds = cv2.resize(cv2.imread(f'{SRC}/clouds.png'), (2000, 1000), interpolation=cv2.INTER_AREA)
c, a = from_black(clouds, 1.1)
c = (c.astype(np.float32) * 0.55 + np.array([234, 242, 255], np.float32) * 0.45).astype(np.uint8)  # soften toward peach-white (BGR)
save_rgba('clouds-bank.webp', c, a, 80)
org = cv2.imread(f'{SRC}/organza.png')
c, a = from_black(org, 1.15)
save_rgba('organza.webp', c, a, 82)
ev = cv2.imread(f'{SRC}/greenery.png')
save('evening.webp', ev, 76)
vel = cv2.imread(f'{SRC}/velvet.png')
h, w = vel.shape[:2]
save('velvet-l.webp', vel[:, :w // 2], 80)
save('velvet-r.webp', vel[:, w // 2:], 80)

# ---------------- balloons ----------------
img = cv2.imread(f'{SRC}/balloons.png')
H, W = img.shape[:2]
s = W / 1200
# (name, x0, y0, x1, y1 at 1200-wide scale, translucent?)
boxes = [('pink', 30, 198, 266, 462, False), ('clear', 262, 100, 478, 340, True), ('rose', 476, 180, 718, 448, False),
         ('pearl', 712, 272, 940, 524, True), ('cotton', 934, 184, 1172, 448, False)]
mask_all = np.zeros((H, W), np.uint8)
for _, x0, y0, x1, y1, _t in boxes:
    cv2.rectangle(mask_all, (int(x0 * s), int(y0 * s)), (int(x1 * s), int(y1 * s)), 255, -1)
small = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
msmall = cv2.resize(mask_all, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST)
bg = cv2.inpaint(small, cv2.dilate(msmall, np.ones((5, 5), np.uint8)), 12, cv2.INPAINT_TELEA)
bg = cv2.GaussianBlur(bg, (0, 0), 6)
bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_CUBIC)

for name, x0, y0, x1, y1, translucent in boxes:
    X0, Y0, X1, Y1 = int(x0 * s), int(y0 * s), int(x1 * s), int(y1 * s)
    sub, sbg = img[Y0:Y1, X0:X1], bg[Y0:Y1, X0:X1]
    # solid silhouette via GrabCut, holes filled
    gm = np.zeros(sub.shape[:2], np.uint8)
    rect = (4, 4, sub.shape[1] - 8, sub.shape[0] - 8)
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(sub, gm, rect, bgd, fgd, 5, cv2.GC_INIT_WITH_RECT)
    fg = np.where((gm == 1) | (gm == 3), 255, 0).astype(np.uint8)
    cnts, _ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    sil = np.zeros_like(fg)
    if cnts:
        big = max(cnts, key=cv2.contourArea)
        cv2.drawContours(sil, [big], -1, 255, -1)
        for c in cnts:  # keep the knot if separate but close
            if cv2.contourArea(c) > 40:
                cv2.drawContours(sil, [c], -1, 255, -1)
    sil = cv2.GaussianBlur(sil, (0, 0), 1.2).astype(np.float32) / 255
    if translucent:
        k = keyed(sub, sbg, 4, 46)
        a = np.minimum(sil, np.maximum(k, sil * 0.22))
        col = unpremult(sub, sbg, a)
    else:
        a = sil
        col = sub.astype(np.float32)
        # decontaminate the edge fringe toward interior colour
        edge = (a > 0.02) & (a < 0.98)
        inner = cv2.erode((a > 0.98).astype(np.uint8), np.ones((5, 5), np.uint8))
        blur = cv2.blur(col * inner[..., None], (9, 9)) / np.maximum(cv2.blur(inner.astype(np.float32), (9, 9)), 1e-3)[..., None]
        col[edge] = blur[edge]
    if name == 'rose':
        # mirrored balloon: reflect the site's own sky (fisheye-mapped) in a rose-gold tint, replacing the studio reflections
        hh, ww = col.shape[:2]
        ys, xs = np.where(a > 0.5)
        cy0, cx0 = (ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2
        R = max(ys.max() - ys.min(), xs.max() - xs.min()) / 2
        yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
        nx, ny = (xx - cx0) / R, (yy - cy0) / R
        rr = np.clip(np.sqrt(nx ** 2 + ny ** 2), 0, 0.999)
        k = np.arcsin(rr) / np.maximum(rr, 1e-4) / (np.pi / 2)  # sphere -> fisheye
        skyimg = cv2.imread(f'{SRC}/sky.png').astype(np.float32)
        sh, sw = skyimg.shape[:2]
        mapx = (0.55 + nx * k * 0.42) * sw
        mapy = (0.42 + ny * k * 0.55) * sh
        env = cv2.remap(skyimg, mapx.astype(np.float32), mapy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        env = cv2.GaussianBlur(env, (0, 0), 1.2)
        tint = np.array([0.74, 0.82, 1.06], np.float32)  # rose gold (BGR)
        lum = cv2.cvtColor(np.clip(col, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
        shade = cv2.GaussianBlur(lum, (0, 0), 18)
        fres = np.clip(rr ** 3, 0, 1)[..., None]
        refl = env * tint * (0.55 + 0.6 * shade[..., None])
        refl = refl * (1 - 0.45 * fres) + np.array([120, 130, 170], np.float32) * 0.45 * fres
        col = refl * 0.78 + col * 0.06 + np.array([150, 150, 214], np.float32) * 0.16
        # one soft key highlight
        hl = np.exp(-(((nx + 0.35) / 0.18) ** 2 + ((ny + 0.42) / 0.11) ** 2))[..., None]
        col = col + 140 * hl
    c, aa = crop(np.clip(col, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8))
    tw = 420
    th = int(c.shape[0] * tw / c.shape[1])
    save_rgba(f'b-{name}.webp', cv2.resize(c, (tw, th), interpolation=cv2.INTER_AREA), cv2.resize(aa, (tw, th), interpolation=cv2.INTER_AREA))

# ---------------- florals ----------------
img = cv2.imread(f'{SRC}/florals.png')
H, W = img.shape[:2]
s = W / 1200
fbg = cv2.dilate(img, np.ones((31, 31), np.uint8))          # paper white peeks through everywhere
fbg = cv2.GaussianBlur(fbg, (0, 0), 25)
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
blab = cv2.cvtColor(fbg, cv2.COLOR_BGR2LAB).astype(np.float32)
dark = blab[..., 0] - lab[..., 0]
chroma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
a = np.maximum(np.clip((chroma - 5) / 9, 0, 1), np.clip((dark - 42) / 26, 0, 1))
a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
a = cv2.GaussianBlur(a, (0, 0), 0.7)
col = unpremult(img, fbg, a)
cols = [('breath', 0, 315), ('pea', 315, 600), ('eucalyptus', 600, 880), ('ivy', 880, 1200)]
for name, x0, x1 in cols:
    X0, X1 = int(x0 * s), int(x1 * s)
    c, aa = crop(col[:, X0:X1].astype(np.uint8), (a[:, X0:X1] * 255).astype(np.uint8))
    tw = 520
    th = int(c.shape[0] * tw / c.shape[1])
    save_rgba(f'flora-{name}.webp', cv2.resize(c, (tw, th), interpolation=cv2.INTER_AREA), cv2.resize(aa, (tw, th), interpolation=cv2.INTER_AREA), 84)
# ---------------- refinement round: woven organza and blush roses (optional sources) ----------------
if os.path.exists(f'{SRC}/organza2.png'):
    o = cv2.resize(cv2.imread(f'{SRC}/organza2.png'), (1400, 788), interpolation=cv2.INTER_AREA).astype(np.float32)
    m = o.max(axis=2) / 255
    a = np.clip((m - 0.1) / 0.62, 0, 1)            # the dark studio backdrop becomes fully transparent
    c = np.clip(o / np.maximum(m, 1e-3)[..., None] * np.clip(m / 0.75, 0, 1)[..., None] * 1.0, 0, 255)
    c = np.where(a[..., None] > 0, np.clip(o / np.maximum(a, 0.05)[..., None], 0, 255), 0)
    save_rgba('organza.webp', c.astype(np.uint8), (a * 255).astype(np.uint8), 74)
if os.path.exists(f'{SRC}/roses.png'):
    im = cv2.imread(f'{SRC}/roses.png').astype(np.float32)
    b, g, r = im[..., 0], im[..., 1], im[..., 2]
    spill = b - np.maximum(r, g)
    a = 1 - np.clip((spill - 12) / 40, 0, 1)
    a = cv2.GaussianBlur(a, (0, 0), 0.8)
    im[..., 0] = np.minimum(b, np.maximum(r, g) * 1.02)  # remove blue spill
    col = np.clip(im, 0, 255).astype(np.uint8)
    c, aa = crop(col, (a * 255).astype(np.uint8))
    tw = 1400
    th = int(c.shape[0] * tw / c.shape[1])
    save_rgba('flora-roses.webp', cv2.resize(c, (tw, th), interpolation=cv2.INTER_AREA), cv2.resize(aa, (tw, th), interpolation=cv2.INTER_AREA), 80)
print(sorted(os.listdir(OUT)))
