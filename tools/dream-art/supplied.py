"""Prepare Valerie's supplied transparent PNGs for the site. Usage: python3 -I supplied.py UPLOAD_DIR OUT_DIR"""
import sys, os
import numpy as np, cv2

SRC, OUT = sys.argv[1], sys.argv[2]

def load(name):
    return cv2.imread(os.path.join(SRC, name), cv2.IMREAD_UNCHANGED)

def trim(im, pad=6):
    ys, xs = np.where(im[..., 3] > 6)
    return im[max(ys.min() - pad, 0):ys.max() + pad, max(xs.min() - pad, 0):xs.max() + pad]

def dehaze(im, sat_full=0.07, keep_alpha=150):
    """Fade out the near-neutral, semi-transparent studio haze around a cut-out, keeping coloured subject pixels."""
    f = im.astype(np.float32)
    bgr, a = f[..., :3], f[..., 3]
    mx, mn = bgr.max(axis=2), bgr.min(axis=2)
    sat = (mx - mn) / np.maximum(mx, 1)
    neutral_light = (mn > 120)
    k = np.clip(sat / sat_full, 0, 1)
    fade = np.where(neutral_light & (a < keep_alpha), k, 1.0)
    f[..., 3] = a * fade
    return np.clip(f, 0, 255).astype(np.uint8)

def save(name, im, width=None, q=86):
    if width and im.shape[1] != width:
        h = int(im.shape[0] * width / im.shape[1])
        im = cv2.resize(im, (width, h), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, name), im, [cv2.IMWRITE_WEBP_QUALITY, q])
    return im.shape

print('ranunculus', save('flora-ranunculus.webp', trim(load('9d44afde-image.png')), 1100))
print('baccara', save('flora-baccara.webp', trim(load('08f2d281-image.png')), 1100))
cur = dehaze(load('ff6a169f-image.png'), sat_full=0.12, keep_alpha=200)
h, w = cur.shape[:2]
print('velvet-l', save('velvet-l.webp', cur[:, : w // 2], q=84))
print('velvet-r', save('velvet-r.webp', cur[:, w // 2:], q=84))
ch = dehaze(load('5a3796db-image.png'), sat_full=0.08, keep_alpha=120)
print('chiffon', save('chiffon.webp', ch, 900, 84))

# ---- round 5: fuller velvet curtains, small ranunculus, ivory logo variant ----
if os.path.exists(os.path.join(SRC, 'c9c5efe2-image.png')):
    cur = load('c9c5efe2-image.png')
    h, w = cur.shape[:2]
    print('curtain-l', save('curtain-l.webp', cur[:, : w // 2], q=84))
    print('curtain-r', save('curtain-r.webp', cur[:, w // 2:], q=84))
if os.path.exists(os.path.join(SRC, '1335dbe4-image.png')):
    print('ranunculus-small', save('flora-ranunculus-small.webp', trim(load('1335dbe4-image.png')), 760))
