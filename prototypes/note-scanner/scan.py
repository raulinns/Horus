#!/usr/bin/env python3
"""PROTOTYPE, throwaway. Read-only vault scanner for issue #7. Usage: scan.py <Semester-dir> [out.json]"""
import sys, os, re, json, hashlib, unicodedata
from collections import Counter, defaultdict
try:
    import yaml
except ImportError:
    yaml = None

root = os.path.abspath(sys.argv[1]); out = sys.argv[2] if len(sys.argv) > 2 else None
SKIP = {'.git', '.obsidian', 'node_modules', '.venv', '__pycache__', '.agents', 'vendor', 'Materi'}
ASSESS = {'uts': 'uts', 'uas': 'uas', 'praktikum': 'praktikum', 'tugas-besar': 'tugas-besar', 'others': 'others'}
FM = re.compile(r'\A---\r?\n(.*?)\r?\n---\r?\n', re.S)
WL = re.compile(r'(!?)\[\[([^\]\|#\^]*)(?:#([^\]\|]*))?(?:\|([^\]]*))?\]\]')

def slug(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

notes, warns = [], []
for d, dirs, files in os.walk(root):
    dirs[:] = [x for x in dirs if x not in SKIP]
    for f in files:
        if not f.endswith('.md'): continue
        p = os.path.join(d, f); rel = os.path.relpath(p, root); parts = rel.split(os.sep)
        raw = open(p, 'rb').read(); txt = raw.decode('utf-8', 'replace')
        fm, body = {}, txt
        m = FM.match(txt)
        if m:
            body = txt[m.end():]
            try: fm = yaml.safe_load(m.group(1)) or {} if yaml else {}
            except Exception as e: warns.append((rel, 'bad frontmatter: %s' % str(e)[:60]))
            if not isinstance(fm, dict): warns.append((rel, 'frontmatter not a map')); fm = {}
        course = slug(parts[0]) if len(parts) > 1 else None
        assess = None
        if len(parts) > 2:
            assess = ASSESS.get(parts[1].lower())
            if not assess: warns.append((rel, 'unknown assessment folder %r' % parts[1]))
        body_nf = re.sub(r'```.*?```', '', body, flags=re.S)
        links = [(m[1] == '!', m[2].strip(), m[3], m[4]) for m in WL.finditer(body_nf)]
        h1 = re.search(r'^#\s+(.+)$', body, re.M)
        title = fm.get('title') or (h1.group(1).strip() if h1 else os.path.splitext(f)[0])
        tags = fm.get('tags') or []
        tags = [t.strip() for t in re.split(r'[,\s]+', tags)] if isinstance(tags, str) else [str(t) for t in tags]
        stem = os.path.splitext(os.sep.join(parts[1:]))[0] if len(parts) > 1 else os.path.splitext(f)[0]
        nid = fm.get('id') if isinstance(fm.get('id'), str) else course + '/' + '/'.join(slug(x) for x in stem.split(os.sep))
        notes.append(dict(id=nid, title=str(title), path=rel, course=course, assessment=assess, frontmatter=fm if fm else None,
            tags=tags, links=[dict(embed=e, target=t, heading=h, alias=a) for e, t, h, a in links],
            hash=hashlib.sha256(raw).hexdigest()[:16], size=len(raw), crlf=b'\r\n' in raw, mtime=int(os.path.getmtime(p))))

# resolve links: path first, then unique title
by_stem = defaultdict(list)
for n in notes: by_stem[os.path.basename(n['path'])[:-3].lower()].append(n['id'])
by_path = {n['path'][:-3].lower(): n['id'] for n in notes}
stats = Counter()
for n in notes:
    for l in n['links']:
        if l['embed'] and not l['target'].lower().endswith('.md'): stats['embed-asset'] += 1; continue
        t = l['target'].lower().removesuffix('.md')
        if not t: stats['self-heading'] += 1; l['status'] = 'self'; continue
        hit = [i for k, i in by_path.items() if k.endswith(t)] if '/' in t else by_stem.get(t, [])
        l['status'] = 'ok' if len(hit) == 1 else ('ambiguous' if hit else 'broken'); stats[l['status']] += 1
dup = [i for i, c in Counter(n['id'] for n in notes).items() if c > 1]
print('notes', len(notes), '| with frontmatter', sum(1 for n in notes if n['frontmatter']), '| yaml lib', bool(yaml))
print('assessment', dict(Counter(n['assessment'] for n in notes)))
print('links', dict(stats), '| duplicate ids', len(dup), dup[:5])
print('crlf files', sum(n['crlf'] for n in notes), '| over 1MB', sum(n['size'] > 1e6 for n in notes))
print('fm keys', Counter(k for n in notes if n['frontmatter'] for k in n['frontmatter']).most_common(12))
print('warnings', len(warns)); [print('  ', w) for w in warns[:15]]
if out: json.dump(dict(notes=notes, warnings=warns), open(out, 'w'), indent=1, default=str)
