"""Run before every push: python3 tools/stamp.py
Stamps every file link with a new version, so a phone can never mix a new page with old saved files."""
import re, time, pathlib
v = time.strftime('%m%d%H%M%S')
root = pathlib.Path(__file__).parent.parent
def swap(name, pattern):
    f = root / name
    f.write_text(re.sub(pattern, lambda m: f'{m[1]}?v={v}{m[2]}', f.read_text()))
for page in ('index.html', 'story.html'):
    swap(page, r'((?:href|src)="(?:styles\.css|story\.css|app\.js|story\.js|rules\.js|shapes\.js|motion\.js))(?:\?v=\w+)?(")')
for script in ('app.js', 'story.js'):
    swap(script, r"((?:from |import\()'\./[\w./-]+\.js)(?:\?v=\w+)?(')")
sw = root / 'sw.js'
sw.write_text(re.sub(r"believe-me-\w+", f'believe-me-{v}', sw.read_text(), count=1))
print('stamped', v)
