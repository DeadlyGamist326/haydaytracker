#!/usr/bin/env python3
"""Read https://brawlnetwork.com/hd-rewards/, find every 'Store Code: XXXX', and update data/storecodes.json.
New codes are added; codes that disappeared from the page get expired:true. Ticks live in Firebase, never touched here."""
import re, json, sys, html, datetime, urllib.request
URL = "https://brawlnetwork.com/hd-rewards/"
F = "data/storecodes.json"
MON = {m: i + 1 for i, m in enumerate("january february march april may june july august september october november december".split())}

req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (compatible; HaydayTrackerBot/1.0)"})
raw = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S | re.I)
text = html.unescape(re.sub(r"<[^>]+>", "\n", text))
text = re.sub(r"[ \t\r\f\v]+", " ", text)
lines = [l.strip() for l in text.split("\n") if l.strip()]
flat = "\n".join(lines)

found = []
for m in re.finditer(r"Store Code\s*:?\s*\n?\s*([A-Za-z0-9]{6,24})", flat):
    code = m.group(1).upper()
    before = flat[max(0, m.start() - 400):m.start()].split("\n")
    before = [b for b in before if b.strip()]
    added = None; name = None
    for b in reversed(before):
        d = re.search(r"added\s+(?:on\s+)?([A-Za-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?", b, re.I)
        if d and d.group(1).lower() in MON and not added:
            y = int(d.group(3) or datetime.date.today().year)
            added = "%04d-%02d-%02d" % (y, MON[d.group(1).lower()], int(d.group(2)))
        elif not name and not re.search(r"store code|added|loading|claim", b, re.I) and len(b) < 60:
            name = b
        if added and name: break
    found.append({"code": code, "name": name or "Store code", "added": added})
# de-dup, keep order
seen = set(); uniq = []
for f in found:
    if f["code"] not in seen: seen.add(f["code"]); uniq.append(f)
found = uniq
print("found on page:", [f["code"] for f in found])
if not found:
    print("No 'Store Code:' text in the page HTML (maybe rendered by JS). Leaving file untouched.")
    sys.exit(1)

data = json.load(open(F))
have = {c["id"]: c for c in data["codes"]}
today = datetime.date.today().isoformat()
changed = False
for f in reversed(found):               # page lists newest first -> insert oldest first so newest ends on top
    cid = f["code"].lower()
    if cid not in have:
        data["codes"].insert(0, {"id": cid, "name": f["name"], "code": f["code"], "added": f["added"] or today})
        print("NEW:", f["code"], f["name"]); changed = True
onpage = {f["code"].lower() for f in found}
for c in data["codes"]:
    if len(found) >= 1 and c["id"] not in onpage and not c.get("expired"):   # a code that is no longer listed on brawlnetwork = expired
        c["expired"] = True; print("EXPIRED:", c["code"]); changed = True
if changed:
    data["updated"] = today
    json.dump(data, open(F, "w"), indent=2, ensure_ascii=False); open(F, "a").write("\n")
else:
    print("no changes")
