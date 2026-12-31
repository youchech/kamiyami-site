#!/usr/bin/env python3
"""Builds kamiyami.com. Edit here, then run: python3 tools/build.py
New video: add a line to VIDEOS. `--preview <folder>` writes the whole site as one page for a private look."""
import base64, html, json, os, re, sys
VER = '4'
UPDATED = '29 December 2026'
DATE = '2026-12-29'
EMAIL = ''  # studio address for the Contact page; empty shows the YouTube channel instead
CHANNEL = 'https://www.youtube.com/channel/UCOnh0BIDUR7tgpTRTps5bnA'
SITE = 'https://kamiyami.com'
# dict(id='YouTube id', title='', date='2027-01-10', about='', short=True)
VIDEOS = [
    dict(id='cFvtmIm0DgU', title='The Trap That Backfired', date='2026-12-31', about="Kami builds the perfect cage trap and can't wait to show it off. Yami has other plans.", short=True),
]
OLD = ['games', 'stickers'] + ['games/' + s for s in '''bubble-pop-abc color-splash coloring feed-bo first-words maze memory-match music-band odd-one-out peekaboo picture-puzzle shadow-match shape-sorter what-comes-next whos-missing'''.split()]
e = html.escape

SUB = f'<a class="btn" href="{CHANNEL}?sub_confirmation=1">Subscribe on YouTube</a>'

def pic(n, alt, eager=False):
    return (f'<img src="/img/{n}.webp" srcset="/img/{n}-800.webp 800w, /img/{n}.webp 1672w" sizes="SIZES" width="1672" height="941" alt="{alt}"'
            + (' fetchpriority="high"' if eager else ' loading="lazy"') + '>')
half = lambda n, a: pic(n, a).replace('SIZES', '(max-width:760px) 92vw, 580px')

def card(v):
    return f'''<article class="vid{' tall' if v.get('short') else ''}"><button class="play" data-id="{v['id']}" aria-label="Play {e(v['title'])}"><img src="https://i.ytimg.com/vi/{v['id']}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span></span></button><h3>{e(v['title'])}</h3><p>{e(v['about'])}</p></article>'''

def videos(short):
    v = [x for x in VIDEOS if bool(x.get('short')) == short]
    if v: return f'<div class="{"shorts" if short else "two"}">' + ''.join(map(card, v)) + '</div>'
    return ''

def duo(link=True):
    def one(k, name, text):
        more = f'<a href="/characters/#{k}">All about {name}</a>' if link else ''
        return f'<div class="who {k}"><div class="stage"><img src="/img/poses/{k}-front.webp" width="440" height="440" alt="{name}" loading="lazy"></div><div class="tell"><h3>{name}</h3><p>{text}</p>{more}</div></div>'
    return '<div class="two">' + one('kami', 'Kami', 'Tall, tidy and permanently unimpressed. Has a plan for everything.') + one('yami', 'Yami', 'Small, square and completely innocent. Touches everything.') + '</div>'

RULES = '''<section class="rules"><div class="w"><h2>In their world, color has physics</h2><p class="lead">A bucket of paint is never just a bucket of paint.</p></div>
<div class="tri"><div class="red"><h3>Red is hot</h3><p>Sit on it once. Never again.</p></div><div class="blue"><h3>Blue is slippery</h3><p>Best not carried near plates.</p></div><div class="yel"><h3>Yellow is electric</h3><p>Yami will touch it. Yami always touches it.</p></div></div></section>'''

FACES = dict(kami=[('calm', 'Delighted'), ('happy', 'Actually delighted'), ('angry', 'Plan ruined'), ('shocked', 'New problem'), ('sad', 'Plan B ruined'), ('nervous', 'Yami is helping'), ('suspicious', 'Too quiet'), ('dizzy', 'After the plates')],
             yami=[('calm', 'Innocent'), ('happy', 'Found a button'), ('angry', 'Button removed'), ('shocked', 'It did something'), ('sad', 'Very sorry'), ('nervous', 'Not that sorry'), ('suspicious', 'Where is the button'), ('dizzy', 'Worth it')])
POSES = ['walk', 'run', 'jump', 'slip', 'sit', 'sneak']
def person(k, name, lead, facts):
    f = ''.join(f'<li><img src="/img/faces/{k}-{a}.webp" width="220" height="220" alt="{name}, {a}" loading="lazy"><span>{b}</span></li>' for a, b in FACES[k])
    p = ''.join(f'<img src="/img/poses/{k}-{a}.webp" width="300" height="300" alt="{name}: {a}" loading="lazy">' for a in POSES)
    d = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in facts)
    return f'''<section class="person {k}" id="{k}"><div class="w intro"><div class="stage"><img src="/img/poses/{k}-front.webp" width="440" height="440" alt="{name}, standing"></div><div><h2>{name}</h2><p class="lead">{lead}</p><dl>{d}</dl></div></div></section>
<section class="w"><h3>Every mood {name} has</h3><ul class="faces">{f}</ul><h3>{name} in motion</h3><div class="poses">{p}</div></section>'''

def soon(h, t):
    return f'<div class="soon"><div><h2>{h}</h2><p>{t}</p>{SUB}</div>' + half('button', 'Yami’s long arm reaches for a yellow button while Kami says stop') + '</div>'

contact_line = f'<p class="big"><a href="mailto:{EMAIL}">{EMAIL}</a></p>' if EMAIL else f'<p class="big"><a href="{CHANNEL}/about">Our YouTube channel</a></p><p>The channel’s About section shows how to reach us.</p>'
ask = f'write to <a href="mailto:{EMAIL}">{EMAIL}</a>' if EMAIL else f'contact us through our <a href="{CHANNEL}/about">YouTube channel’s About section</a>'

P = {}
P[''] = dict(t='Kami & Yami: silent cartoons, total chaos', d='Kami & Yami is an original cartoon without a single word. Two ink friends, one careful plan and one very bad idea. Funny in every language.', b=f'''
<section class="top"><div class="w"><h1><span>Two friends.</span><span>Zero words.</span><span>Total chaos.</span></h1><div class="btns">{SUB}<a class="btn light" href="/characters/">Meet the duo</a></div></div><div class="hero">{pic('hero', 'Yami rolls blue paint across the floor while Kami slips on it with a stack of plates', True).replace('SIZES', '100vw')}</div></section>
<section class="w"><h2>One has a plan. One has boots.</h2>{duo()}</section>
<section class="cream"><div class="w">{'<h2>Latest accidents</h2>' + videos(True) + videos(False) if VIDEOS else soon('First cartoon, coming soon', 'It has no words, two friends and at least one thing that should not have been touched.')}</div></section>
{RULES}''')
P['characters'] = dict(t='Kami and Yami: meet the characters', n='Characters', d='Meet Kami, the tidy one with the plan, and Yami, the small one with the boots. Every mood, every pose and every bad idea.', b=f'''
<section class="head"><div class="w"><h1>Meet the duo</h1><p class="lead">Two characters made of ink. They share a home, a kettle and most of the blame.</p></div></section>
{person('kami', 'Kami', 'Tall, tidy and permanently unimpressed.', [('Wears', 'A red striped scarf, indoors and out'), ('Good at', 'Plans, lists, straight lines'), ('Bad at', 'Noticing Yami'), ('Weak spot', 'Clean floors')])}
{person('yami', 'Yami', 'Small, square and completely innocent.', [('Wears', 'Turquoise boots, several sizes too big'), ('Good at', 'Reaching things. The arms stretch.'), ('Bad at', 'Not reaching things'), ('Weak spot', 'Buttons')])}
{RULES}''')
P['episodes'] = dict(t='Kami & Yami episodes', n='Episodes', d='Longer Kami & Yami cartoons, two to five minutes each. No words, no subtitles needed.', b=f'''
<section class="head"><div class="w"><h1>Episodes</h1><p class="lead">The longer disasters. Two to five minutes, no words.</p></div></section>
<section class="w">{videos(False) or soon('The first episode is still being drawn', 'Short cartoons come first. Longer episodes follow once Kami has cleaned up.')}</section>''')
P['shorts'] = dict(t='Kami & Yami shorts', n='Shorts', d='Kami & Yami short cartoons: one idea, one accident, under a minute, no words.', b=f'''
<section class="head"><div class="w"><h1>Shorts</h1><p class="lead">One idea, one accident, under a minute.</p></div></section>
<section class="w">{videos(True) or soon('The first short is on its way', 'Subscribe and YouTube can tell you when it lands.')}</section>''')
P['about'] = dict(t='About Kami & Yami', n='About', d='Kami & Yami is an original silent cartoon from a very small studio, made to be funny in every language.', b=f'''
<section class="head"><div class="w"><h1>Funny in every language</h1><p class="lead">Kami &amp; Yami is an original cartoon without a single word, made for everyone who likes a good disaster.</p></div></section>
<section class="w two text"><div><h2>Why nobody talks</h2><p>A person slipping on wet paint needs no translation. So there is no dialogue, no narrator and nothing to read. If a joke needs explaining, it is not finished.</p></div><div><h2>How it is made</h2><p>Kami &amp; Yami comes from a very small studio. The stories and characters are our own. The pictures are made with the help of AI tools, then edited into cartoons.</p></div></section>
<section class="w">{half('logo', 'The Kami &amp; Yami logo, with Kami leaning on the first letter and Yami sitting on top')}</section>
{RULES}''')
P['contact'] = dict(t='Contact Kami & Yami', n='Contact', d='How to reach the studio behind the Kami & Yami cartoons.', b=f'''
<section class="head"><div class="w"><h1>Say something</h1><p class="lead">Somebody has to.</p></div></section>
<section class="w two text"><div><h2>Reach the studio</h2>{contact_line}</div><div class="mid"><img src="/img/poses/yami-jump.webp" width="300" height="300" alt="Yami, jumping"></div></section>''')
P['privacy'] = dict(t='Privacy policy: Kami & Yami', d='What kamiyami.com and the Kami & Yami uploader do, and do not do, with data.', doc=1, b=f'''
<section class="head"><div class="w"><h1>Privacy policy</h1><p class="lead">Last updated: {UPDATED}</p></div></section>
<section class="w doc"><p>Kami &amp; Yami (formerly KamiYami Kids) makes original cartoons and publishes them on YouTube. This policy covers this website (kamiyami.com) and the “Kami &amp; Yami uploader”, formerly the “KamiYami Kids uploader”, the private tool we use to publish videos to our own YouTube channel.</p>
<h2>This website</h2><p>This website does not use cookies, has no ads, no accounts and no analytics, does not ask for any personal information and does not track visitors. It is hosted on GitHub Pages, which may keep standard server logs (such as IP addresses) for security, as described in GitHub’s privacy statement. Our fonts and pictures are served from this website.</p>
<p>An earlier version of this website had games that saved progress in your browser, on your own device only. This version deletes that saved copy the next time you visit.</p>
<h2>Videos on this website</h2><p>Where a page lists videos, the preview picture comes from YouTube. A video player is loaded only when you press Play, using YouTube’s privacy-enhanced mode (youtube-nocookie.com). Links that open YouTube take you to YouTube’s own website or app.</p>
<h2>Our YouTube channel</h2><p>YouTube, not Kami &amp; Yami, runs the YouTube service. Its data practices are described in Google’s privacy policy. We do not collect personal information from anyone watching our videos.</p>
<h2>The uploader (Google API use)</h2><p>The uploader is used only by the channel owner, to sign in to our own YouTube channel. It uses the YouTube Data API to upload and schedule our own videos, set thumbnails, captions and playlists, and the YouTube Analytics API to read our own channel statistics. It does not access any other user’s data. Access tokens are stored only as encrypted secrets in our private GitHub repository and are never shared or sold.</p>
<p>Our use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including the Limited Use requirements. The uploader’s access can be revoked at any time at <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a>.</p>
<h2>Contact</h2><p>For questions about this policy, {ask}.</p></section>''')
P['terms'] = dict(t='Terms of service: Kami & Yami', d='The terms for using kamiyami.com and Kami & Yami cartoons.', doc=1, b=f'''
<section class="head"><div class="w"><h1>Terms of service</h1><p class="lead">Last updated: {UPDATED}</p></div></section>
<section class="w doc"><p>By using kamiyami.com you agree to these terms.</p>
<h2>Our content</h2><p>The Kami &amp; Yami characters, stories, artwork and videos are original works of Kami &amp; Yami. You may watch them and share links to them. You may not copy, re-upload or sell them without written permission.</p>
<h2>YouTube</h2><p>Our videos are hosted on YouTube, and watching them there is subject to YouTube’s Terms of Service.</p>
<h2>AI tools</h2><p>We make our cartoons with the help of AI tools for pictures and editing. Where YouTube’s rules require it, a video is labelled as altered or synthetic content.</p>
<h2>No warranty</h2><p>This website is provided “as is”, without warranties of any kind. Kami &amp; Yami is not liable for any damages arising from the use of this website.</p>
<h2>Changes</h2><p>We may update these terms. The date at the top shows the latest version.</p>
<h2>Contact</h2><p>For questions about these terms, {ask}.</p></section>''')
P['404'] = dict(t='Page not found: Kami & Yami', d='This page is missing.', b='''
<section class="head lost"><div class="w two"><div><h1>Yami touched this page</h1><p class="lead">It is gone now.</p><div class="btns"><a class="btn" href="/">Back to the start</a></div></div><div class="stage"><img src="/img/poses/yami-front.webp" width="440" height="440" alt="Yami, looking innocent"></div></div></section>''')

NAV = [(k, P[k]['n']) for k in P if P[k].get('n')]
def header(cur):
    return ('<a class="skip" href="#main">Skip to content</a><header class="bar"><div class="w nav"><a class="logo" href="/">Kami <b>&amp;</b> Yami</a><nav aria-label="Main">'
        + ''.join(f'<a href="/{k}/"{" aria-current=page" if k == cur else ""}>{n}</a>' for k, n in NAV) + '</nav></div></header>')
FOOT = f'<footer><div class="w"><p class="logo">Kami <b>&amp;</b> Yami</p><nav aria-label="Footer">' + ''.join(f'<a href="/{k}/">{n}</a>' for k, n in NAV) + f'<a href="{CHANNEL}">YouTube</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></nav><p>© 2026 Kami &amp; Yami. Original characters and cartoons.</p></div></footer>'

def ld(k):
    g = [{'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Kami & Yami', 'url': SITE + '/', 'logo': SITE + '/img/icon-512.png', 'sameAs': [CHANNEL]}]
    if k == '': g.append({'@type': 'WebSite', 'name': 'Kami & Yami', 'url': SITE + '/', 'publisher': {'@id': SITE + '/#org'}})
    for v in VIDEOS:
        if k == ('shorts' if v.get('short') else 'episodes'):
            g.append({'@type': 'VideoObject', 'name': v['title'], 'description': v['about'], 'uploadDate': v['date'], 'thumbnailUrl': f"https://i.ytimg.com/vi/{v['id']}/hqdefault.jpg", 'embedUrl': f"https://www.youtube-nocookie.com/embed/{v['id']}"})
    return json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False).replace('<', '\\u003c')

def page(k, p):
    url = f'{SITE}/{k}/' if k else SITE + '/'
    meta = '<meta name="robots" content="noindex">' if k == '404' else f'''<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Kami &amp; Yami"><meta property="og:title" content="{e(p['t'])}"><meta property="og:description" content="{e(p['d'])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/img/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Kami &amp; Yami logo"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld(k)}</script>'''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(p['t'])}</title>
<meta name="description" content="{e(p['d'])}">
{meta}
<meta name="theme-color" content="#fed604">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/img/icon-192.png" type="image/png"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/titanone.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v={VER}">
</head>
<body>
{header(k)}
<main id="main">{p['b']}</main>
{FOOT}
<script src="/site.js?v={VER}" defer></script>
</body>
</html>
'''

def write(path, s):
    if os.path.dirname(path): os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(s)

if '--preview' in sys.argv:
    out = sys.argv[sys.argv.index('--preview') + 1]
    css = re.sub(r'url\(/fonts/([^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open('fonts/' + m[1], 'rb').read()).decode() + ')', open('style.css').read())
    s = ''.join(f'<div class="page" data-p="{k or "home"}" data-t="{e(p["t"])}"{"" if k == "" else " hidden"}>{p["b"]}</div>' for k, p in P.items() if k != '404')
    body = header('') + f'<main id="main">{s}</main>' + FOOT
    body = body.replace('href="/characters/#kami"', 'href="#kami"').replace('href="/characters/#yami"', 'href="#yami"')
    body = re.sub(r'href="/([a-z]+)/"', r'href="#p-\1"', body).replace('href="/"', 'href="#p-home"').replace('"/img/', '"img/').replace(', /img/', ', img/')
    js = '''{const show=()=>{let h=location.hash.slice(1)||'p-home',a='';if(h=='kami'||h=='yami'){a=h;h='p-characters'}if(!h.startsWith('p-'))return;h=h.slice(2);for(const d of document.querySelectorAll('.page')){d.hidden=d.dataset.p!=h}for(const l of document.querySelectorAll('header nav a'))l.getAttribute('href')=='#p-'+h?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current');a?document.getElementById(a).scrollIntoView():scrollTo(0,0)};addEventListener('hashchange',show);show()}'''
    write(out + '/index.html', f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Kami &amp; Yami website preview</title><meta name="claude:search" content="Private preview of the new Kami &amp; Yami cartoon website: home, characters, episodes, shorts, about, contact, privacy and terms, in yellow, black, red and turquoise."><meta name="viewport" content="width=device-width,initial-scale=1"><style>{css}</style></head><body>{body}<script>{js}</script></body></html>')
else:
    for k, p in P.items(): write('404.html' if k == '404' else (k + '/' if k else '') + 'index.html', page(k, p))
    for o in OLD: write(o + '/index.html', f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Kami &amp; Yami</title><meta name="robots" content="noindex"><link rel="canonical" href="{SITE}/"><meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">Go to Kami &amp; Yami</a></body></html>\n')
    for o in ('privacy', 'terms'): write(o + '.html', f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Kami &amp; Yami</title><link rel="canonical" href="{SITE}/{o}/"><meta http-equiv="refresh" content="0;url=/{o}/"></head><body><a href="/{o}/">This page moved</a></body></html>\n')
    write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{SITE}/{k + "/" if k else ""}</loc><lastmod>{DATE}</lastmod></url>\n' for k in P if k != '404') + '</urlset>\n')
    write('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
    write('CNAME', 'kamiyami.com\n')
    write('manifest.webmanifest', json.dumps({'name': 'Kami & Yami', 'short_name': 'Kami & Yami', 'start_url': '/', 'display': 'browser', 'background_color': '#fed604', 'theme_color': '#fed604', 'icons': [{'src': f'/img/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)]}, indent=1))
