import copy
import hashlib
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'dev'
SOURCE = ROOT / 'android/app/src/main/assets/content'

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')

def reword(value, wording, used, language=None):
    if isinstance(value, dict):
        return {key: reword(item, wording, used, key if key in wording else language) for key, item in value.items()}
    if isinstance(value, list):
        return [reword(item, wording, used, language) for item in value]
    if not isinstance(value, str) or language is None:
        return value
    if value in wording[language]:
        used.add((language, value))
        return wording[language][value]
    for old, new in sorted(wording[language].items(), key=lambda pair: len(pair[0]), reverse=True):
        if old in value:
            used.add((language, old))
            value = value.replace(old, new)
    return value

def build(check=False):
    library = read(SOURCE / 'dev-library.json')
    for update in read(OUT / 'data/web-guide-updates.json')['entries']:
        entry = next(x for x in library['items'] if x['id'] == update['id'])
        entry.update(copy.deepcopy(update.get('set', {})))
        for title, patch in update.get('replace', {}).items():
            section = next(s for s in entry['sections'] if s['title']['en'] == title)
            section.update(copy.deepcopy(patch))
        for title, addition in update.get('insertAfter', {}).items():
            index = next(i for i, s in enumerate(entry['sections']) if s['title']['en'] == title)
            entry['sections'].insert(index + 1, copy.deepcopy(addition))
        if 'append' in update:
            entry['sections'].extend(copy.deepcopy(update['append']))
        for index, patch in update.get('rewrite', {}).items():
            entry['sections'][int(index)].update(copy.deepcopy(patch))
        if 'sources' in update:
            urls = {s['url'] for s in entry.get('sources', [])}
            entry.setdefault('sources', []).extend(copy.deepcopy([s for s in update['sources'] if s['url'] not in urls]))
    goals = [x for x in read(ROOT / 'android/content/learning-goals.json')['goals'] if x['workspace'] == 'dev']
    checks = [x for x in read(ROOT / 'android/content/goal-checks.json')['checks'] if x['goalId'] in {g['id'] for g in goals}]
    wording = read(OUT / 'data/web-wording.json')
    used = set()
    payload = reword({'library': library, 'goals': goals, 'checks': checks}, wording, used)
    library, goals, checks = (payload[name] for name in ('library', 'goals', 'checks'))
    unused = [old for language, words in wording.items() for old in words if (language, old) not in used]
    assert not unused, unused
    outputs = {OUT/'data/catalog.js': 'window.AINOW_DEV_DATA='+js(payload)+';\n'}
    media = read(OUT / 'data/guide-media.json')
    resolved = {}
    for entry_id, sections in media['placements'].items():
        entry = next(x for x in library['items'] if x['id'] == entry_id)
        resolved[entry_id] = {}
        for title, image_ids in sections.items():
            index = next(i for i, s in enumerate(entry['sections']) if s['title']['en'] == title)
            assert all(id in media['images'] for id in image_ids)
            resolved[entry_id][str(index)] = image_ids
    outputs[OUT/'guide-media.js'] = 'window.AINOW_DEV_MEDIA='+js({'images': media['images'], 'placements': resolved})+';\n'
    for item in library['items']:
        if item.get('contentFile'):
            raw = (SOURCE/'dev-skills'/item['contentFile']).read_bytes()
            assert hashlib.sha256(raw).hexdigest() == item['contentSha256']
            key = item['contentFile'][:-3]
            outputs[OUT/'data/skills'/(key+'.js')] = 'window.AINOW_DEV_SKILLS=window.AINOW_DEV_SKILLS||{};window.AINOW_DEV_SKILLS['+js(key)+']='+js(raw.decode('utf-8'))+';\n'
    for path, text in outputs.items():
        if check:
            assert path.read_text(encoding='utf-8') == text, path
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text,encoding='utf-8',newline='\n')
    sources = list((ROOT/'android/design/tool-icons').glob('*')) + list((SOURCE/'licenses').glob('*'))
    for source in sources:
        if source.is_file():
            dest = OUT/'assets'/('tool-icons' if source.parent.name == 'tool-icons' else 'licenses')/source.name
            if check:
                assert source.read_bytes() == dest.read_bytes(), dest
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source,dest)
    page = (OUT/'index.html').read_text(encoding='utf-8')
    loaded = [link for link in re.findall(r'<(?:script|link)[^>]*? (?:src|href)="([^"?]+)', page) if not link.startswith('https:')]
    paths = ['./','./index.html']+[link if link.startswith('.') else './'+link for link in loaded]
    shared = json.loads((ROOT/'assets/platform-files.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
    paths += ['../'+path for path in shared]
    paths += ['./'+str(p.relative_to(OUT)).replace('\\','/') for p in outputs if '/skills/' in p.as_posix()]
    paths += ['./'+str(p.relative_to(OUT)).replace('\\','/') for p in (OUT/'assets').rglob('*') if p.is_file()]
    manifest = 'self.AINOW_DEV_FILES='+js(sorted(set(paths)))+';\n'
    if check:
        assert (OUT/'offline-files.js').read_text(encoding='utf-8') == manifest
    else:
        (OUT/'offline-files.js').write_text(manifest,encoding='utf-8')
    print(json.dumps({'mode':'check' if check else 'sync','items':len(library['items']), 'skills':1000,'mcp':1000,'workflows':200,'goals':len(goals),'goalQuestions':sum(len(x['questions']) for x in checks),'skillFiles':sum('/skills/' in p.as_posix() for p in outputs),'windowsCaptures':len(media['images'])}))

if __name__ == '__main__':
    import sys
    build('--check' in sys.argv)
