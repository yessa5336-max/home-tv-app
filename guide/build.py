#!/usr/bin/env python3
"""Builds a small TV guide (guide.json) for the owner's channel numbers from public XMLTV guides.
MBC channels use the broadcaster's own Arabic listing. The others come with English titles;
names.json holds the Arabic names, checked by hand."""
import collections, datetime, io, json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
BASES = ["https://raw.githubusercontent.com/bknbauer/amwaj-epg/main/", "https://raw.githubusercontent.com/m3bdelaziz-netizen/amwaj-epg/main/"]
A, R, S = "arabic-tv.xml", "rotana-sports.xml", "shahid.mbc.net-ar.xml"
# channel number -> (guide file, channel id there)
MAP = {
 24: (R, "OnEHD.ae"), 25: (A, "DMC.ae"), 26: (A, "CBC.ae"),
 28: (S, "MBCMasr.eg"), 30: (S, "MBCMasr2.eg"), 31: (A, "SadaElBalad.ae"), 32: (A, "SadaElBalad2.ae"),
 34: (A, "ElMehwarHD.ae"), 36: (A, "AlNaharTV.ae"), 38: (A, "AlKaheraWalNas.ae"), 39: (A, "AlKaheraWalNas2.ae"),
 45: (S, "MBC1.ae"), 46: (S, "MBC4.ae"), 64: (R, "OnDrama.ae"), 65: (A, "DMCDrama.ae"),
 66: (A, "CBCDrama.ae"), 67: (A, "AlNaharDrama.ae"), 69: (S, "MBCMasrDrama.sa"), 70: (S, "MBCDrama.ae"),
 71: (R, "NileDrama.ae"), 75: (R, "RotanaDrama.ae"), 142: (A, "CBCSofra.ae"),
 148: (R, "RotanaCinemaEgypt.ae"), 150: (R, "RotanaCinemaKSA.ae"), 151: (R, "NileCinema.ae"), 152: (S, "MBC2.ae"),
 154: (S, "MBCAction.ae"), 155: (S, "MBCBollywood.ae"), 157: (R, "RotanaClassic.ae"), 160: (R, "ZeeAflam.ae"),
 186: (R, "OnTimeSportsHD.ae"), 187: (R, "OnTimeSport2HD.ae"), 223: (A, "AlJazeeraHD.ae"),
}
SAME = {149: 148, 153: 152}
JUNK = re.compile(r"^(shooting|tv program|to be announced|tba|programme?|برنامج|.*غير متاح.*)$", re.I)
COMMON = {"arabic movie": "فيلم عربي", "indian movie": "فيلم هندي", "foreign movie": "فيلم أجنبي", "movie": "فيلم", "series": "مسلسل", "football match": "ماتش كورة", "live event": "بث مباشر", "news": "الأخبار", "holy quran": "قرآن كريم", "friday prayer": "صلاة الجمعة"}
AR = re.compile("[\u0621-\u064a]"); now = datetime.datetime.now(datetime.timezone.utc)
mins = lambda x: int(datetime.datetime.strptime(x, "%Y%m%d%H%M%S %z").timestamp() // 60)
def load(name):
    for b in BASES:
        try:
            if b.startswith("http"): raw = urllib.request.urlopen(urllib.request.Request(b + name, headers={"User-Agent": "home-tv-guide"}), timeout=90).read(40_000_000)
            else: raw = open(b + name, "rb").read()
            if b"<!ENTITY" in raw[:4000]: raise ValueError("entities")
            t = collections.defaultdict(list)
            for _, e in ET.iterparse(io.BytesIO(raw)):
                if e.tag == "programme":
                    title = re.sub(r"\s+", " ", (e.findtext("title") or "")).strip()
                    try: t[e.get("channel").split("@")[0]].append((mins(e.get("start")), mins(e.get("stop")), title, " ".join(c.text or "" for c in e.findall("category"))))
                    except (TypeError, ValueError): pass
                    e.clear()
            if t and max(p[1] for v in t.values() for p in v) > now.timestamp() / 60 + 360: return {k: sorted(set(v)) for k, v in t.items()}
            print("stale:", b + name)
        except Exception as x: print("failed:", b + name, x)
    return {}
if os.environ.get("GUIDE_BASES"): BASES = os.environ["GUIDE_BASES"].split(",")
src = {f: load(f) for f in (A, R, S)}
NAMES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "names.json"), encoding="utf8"))
def base(t):  # programme name without season and episode
    t = re.sub(r"\s*(ال)?موسم\s*\d+|\s*(ال)?حلقة\s*\d+|\s+ج\d+$|^(برنامج|مسلسل)\s+", " ", t); return re.sub(r"\s+", " ", t).strip(" -:،")
key = lambda t: re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()
lo, hi = int(now.timestamp() // 60) - 240, int(now.timestamp() // 60) + 60 * 60
guide = {}
for n, (f, cid) in MAP.items():
    rows = []
    for p in src[f].get(cid, []):
        if p[1] <= lo or p[0] >= hi or p[1] <= p[0] or not p[2] or JUNK.match(p[2]): continue
        film = 148 <= n <= 185 or "فيلم" in p[3] or "movie" in p[2].lower()
        t = base(p[2]) if AR.search(p[2]) else NAMES.get(key(p[2])) or COMMON.get(key(p[2])) or p[2]
        if JUNK.match(t): continue
        if rows and rows[-1][1] > p[0]: rows[-1][1] = p[0]
        if rows and rows[-1][2] == t and p[0] - rows[-1][1] < 6: rows[-1][1] = p[1]
        else: rows.append([p[0], p[1], t[:80], 1 if film else 0])
    if rows: guide[n] = rows
for a, b in SAME.items():
    if b in guide: guide[a] = guide[b]
if len(guide) < 10: sys.exit("too few channels, keeping the old guide")
os.makedirs(OUT, exist_ok=True)
json.dump({"at": int(now.timestamp() * 1000), "ch": guide}, open(os.path.join(OUT, "guide.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
cur = [r for v in guide.values() for r in v]; print(len(guide), "channels,", len(cur), "programmes,", round(100 * sum(bool(AR.search(r[2])) for r in cur) / len(cur)), "% Arabic titles,")
