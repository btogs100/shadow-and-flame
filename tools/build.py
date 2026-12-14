import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
order = ['core', 'audio', 'data', 'factions', 'music', 'voice', 'art', 'map', 'path', 'game', 'weather', 'save', 'ai', 'render', 'hud', 'menus', 'net', 'rtc', 'peer', 'main']
js = '\n'.join((root / 'src' / f'{n}.js').read_text() for n in order)
html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shadow &amp; Flame - War in the Third Age</title>
<link rel="icon" type="image/png" sizes="32x32" href="data:image/png;base64,{open(root / 'tools' / 'icons' / 'favicon32.b64').read()}">
<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,{open(root / 'tools' / 'icons' / 'favicon64.b64').read()}">
<link rel="apple-touch-icon" href="data:image/png;base64,{open(root / 'tools' / 'icons' / 'favicon180.b64').read()}">
<style>
html,body{{margin:0;height:100%;background:#000;overflow:hidden}}
body{{display:flex;align-items:center;justify-content:center}}
#wrap{{position:relative;line-height:0}}
#c{{image-rendering:pixelated;image-rendering:crisp-edges;cursor:none;display:block;box-shadow:0 0 40px rgba(255,140,40,.12)}}
#scan{{position:absolute;left:0;top:0;pointer-events:none;background:repeating-linear-gradient(to bottom,rgba(0,0,0,0) 0,rgba(0,0,0,0) 50%,rgba(0,0,0,.16) 50%,rgba(0,0,0,.16) 100%)}}
</style></head>
<body><div id="wrap"><canvas id="c" width="640" height="360"></canvas><div id="scan"></div></div>
<script>
{js}
</script></body></html>'''
(root / 'play' / 'index.html').write_text(html)
print('built', len(html), 'bytes')
