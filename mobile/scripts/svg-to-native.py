"""Converts a website component that draws with SVG into a react-native-svg one.

    python3 scripts/svg-to-native.py ../src/components/Monty.tsx src/components/Monty.tsx

Tags become react-native-svg components, web-only attributes are dropped, and imports of the
shared library point at @shared. Check the output: anything with HTML or CSS needs a hand port.
"""
import re, sys

TAGS = {'svg': 'Svg', 'path': 'Path', 'circle': 'Circle', 'ellipse': 'Ellipse', 'rect': 'Rect', 'g': 'G',
        'line': 'Line', 'polygon': 'Polygon', 'polyline': 'Polyline', 'text': 'SvgText', 'tspan': 'TSpan',
        'defs': 'Defs', 'clipPath': 'ClipPath', 'linearGradient': 'LinearGradient',
        'radialGradient': 'RadialGradient', 'stop': 'Stop', 'use': 'Use', 'mask': 'Mask', 'pattern': 'Pattern'}
IMPORT_NAME = {'SvgText': 'Text as SvgText', 'Svg': None}

src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
used = set()
# A name the file already uses (e.g. a colour called G) would clash with an SVG component: rename it.
for clash in set(re.findall(r'\bconst (\w+)\s*=', s)) & set(TAGS.values()):
    s = re.sub(rf'\b{clash}\b', f'{clash}_', s)

def tag(m):
    slash, name = m.group(1), m.group(2)
    if name in TAGS:
        used.add(TAGS[name])
        return f'<{slash}{TAGS[name]}'
    return m.group(0)

s = re.sub(r'<(/?)([a-zA-Z]+)(?=[\s>/])', tag, s)
# Web-only attributes.
s = re.sub(r'\s(className|role|aria-label|aria-hidden|focusable|tabIndex)=(\{[^{}]*\}|"[^"]*")', '', s)
s = re.sub(r'\s(className|role|aria-label|aria-hidden)=\{`[^`]*`\}', '', s)
s = re.sub(r'\saria-hidden(?=[\s>/])', '', s)
# Shared library imports.
s = re.sub(r"from '(\.\./)+lib/", "from '@shared/", s)
names = sorted(n for n in used if n != 'Svg')
imp = 'import Svg' + (', { ' + ', '.join(IMPORT_NAME.get(n) or n for n in names) + ' }' if names else '') + " from 'react-native-svg';\n"
lines = s.split('\n')
last = max((i for i, l in enumerate(lines) if l.startswith('import ')), default=-1)
lines.insert(last + 1, imp.rstrip('\n'))
header = f'// Converted from {src.split("src/", 1)[-1]} by scripts/svg-to-native.py; keep the drawing in step with it.\n'
open(dst, 'w').write(header + '\n'.join(lines))
left = sorted(set(re.findall(r'<(div|span|button|p|img|input|label|ul|li|h\d)\b', s)))
print(dst, 'components:', names, 'HTML left:', left)
