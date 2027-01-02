"""Keep the header, phone menu, footer, search and viewer the same on every /website/ page.
index.html is the only place to edit them; then run:  python website/sync-shell.py"""
import glob, os, re

W = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(p, encoding='utf-8', newline='').read()
home = read(os.path.join(W, 'index.html'))
top = home[home.index('<header class="ex-nav">'):home.index('<main id="main">')]
bottom = home[home.index('<footer class="ex-foot">'):home.index('<script src="/assets/site-analytics.js"')]

for path in glob.glob(os.path.join(W, '**', 'index.html'), recursive=True):
    rel = os.path.relpath(os.path.dirname(path), W).replace(os.sep, '/')
    if rel == '.' or rel.split('/')[0] not in ('finder', 'pricing', 'why'):
        continue
    section, exact = '/website/%s/' % rel.split('/')[0], '/' not in rel

    def mark(html):
        html = html.replace(' class="on" aria-current="page"', '')
        on = ' class="on"' + (' aria-current="page"' if exact else '')
        return re.sub(r'(<a data-i18n="nav\.\w+" href="%s")>' % section, r'\1%s>' % on, html)

    s = read(path)
    for name, block in (('shell-top', mark(top)), ('shell-bottom', mark(bottom))):
        a, b = '<!--%s-->' % name, '<!--/%s-->' % name
        if a in s:
            s = s[:s.index(a) + len(a)] + block + s[s.index(b):]
        else:  # a page not yet marked
            start, end = ('<header class="ex-nav">', '<main id="main">') if name == 'shell-top' else ('<footer class="ex-foot">', '<div class="ex-exit"')
            if end not in s:
                end = '<script src="/assets/site-analytics.js"'
            i, j = s.index(start), s.index(end)
            s = s[:i] + a + block + b + '\n' + s[j:]
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print('synced', rel)
