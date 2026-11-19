"""Framing of a subgrade level whose sheet is only a scan: the framing of the clean sheets above / below (the user's Revit sheets,
and levels already read) is repeated, member by member, where the scan confirms it with ink (the user, v2.0.6: "there is a level of
repetition you can apply from other sheets (either above or below) in the subgrade floors when you have any doubt").
A template member is kept when >= `keep` of its span is drawn on the scan; members the scan draws that no template has are kept
only when drawn along their whole span, long, and framed into supports at both ends (raster_framing's lines).
usage (module): repeat(scan_img, fit, templates, extra=True) -> list of beams {x0,z0,x1,z1,size,src}"""
import cv2, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ink_verify import ink
import raster_framing as RF

def same_line(a, b, tol=0.8):
    ha, hb = abs(a['z1'] - a['z0']) < 0.1, abs(b['z1'] - b['z0']) < 0.1
    if ha != hb: return False
    if ha:
        if abs(a['z0'] - b['z0']) > tol: return False
        lo, hi = max(min(a['x0'], a['x1']), min(b['x0'], b['x1'])), min(max(a['x0'], a['x1']), max(b['x0'], b['x1']))
    else:
        if abs(a['x0'] - b['x0']) > tol: return False
        lo, hi = max(min(a['z0'], a['z1']), min(b['z0'], b['z1'])), min(max(a['z0'], a['z1']), max(b['z0'], b['z1']))
    return hi - lo > 1.0

def repeat(img, fit, templates, keep=0.6, extra=True, extra_cov=0.97, extra_len=10.0):
    g = cv2.imread(img, 0)
    out = []
    for t in templates:
        cov, _ = ink(g, fit, t)
        if cov >= keep and not any(same_line(t, o) for o in out): out.append(dict(t, cov=round(cov, 2)))
    # where the scan gives nothing to go on (no member kept within 12 ft of a template member, alongside it), the template is
    # repeated anyway: in doubt, repetition (the user)
    def lonely(t):
        ht = abs(t['z1'] - t['z0']) < 0.1
        for o in out:
            if (abs(o['z1'] - o['z0']) < 0.1) != ht: continue
            if ht and abs(o['z0'] - t['z0']) < 12 and min(max(o['x0'], o['x1']), max(t['x0'], t['x1'])) > max(min(o['x0'], o['x1']), min(t['x0'], t['x1'])): return False
            if not ht and abs(o['x0'] - t['x0']) < 12 and min(max(o['z0'], o['z1']), max(t['z0'], t['z1'])) > max(min(o['z0'], o['z1']), min(t['z0'], t['z1'])): return False
        return True
    fill = [dict(t, src=t['src'] + ' (scan unclear there)', cov=0) for t in templates if lonely(t)]
    fill = [t for i, t in enumerate(fill) if not any(same_line(t, u) for u in fill[:i])]
    out += fill
    n_t = len(out)
    if extra:
        for q in RF.framing(img, fit, keep_len=10):
            L = abs(q['x1'] - q['x0']) + abs(q['z1'] - q['z0'])
            if L < extra_len or any(same_line(q, o) for o in out): continue
            cov, _ = ink(g, fit, q)
            if cov >= extra_cov: out.append(dict(q, size=None, src='scan only', cov=round(cov, 2)))
    return out, n_t
