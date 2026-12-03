#!/usr/bin/env python3
"""Builds the static pages of kamiyami.com from one list of games.

Run from the repo root:  python3 tools/build.py
It writes index.html, games/**/index.html, stickers/index.html, 404.html,
sitemap.xml and the web app manifest. Edit GAMES or the templates here, not the
generated HTML.
"""
import json, os, html, datetime

SITE = "https://kamiyami.com"
YT = "https://www.youtube.com/@KamiYamiKids"
SUB = YT + "?sub_confirmation=1"
VER = "4"  # bump to refresh cached css/js

SKILLS = {
    "letters": ("🔤", "Letters & words"),
    "numbers": ("🔢", "Numbers"),
    "colors": ("🎨", "Colors & shapes"),
    "logic": ("🧩", "Puzzles & logic"),
    "memory": ("🧠", "Memory"),
    "music": ("🎵", "Music & art"),
    "baby": ("👶", "For babies"),
}

GAMES = [
    dict(slug="bubble-pop-abc", name="Bubble Pop ABC", emoji="🫧", friend="kiki", pose=2, color="#BFE6FF", place="pond", skill="letters", age="2–5",
         title="Bubble Pop ABC: Free Alphabet Game for Toddlers",
         short="Pop the bubbles with the letter Kiki calls out.",
         desc="A free ABC bubble game for toddlers and preschoolers. Kiki the parrot calls a letter, your child pops the matching bubbles and hears the letter sound and a word, from A to Z.",
         how="Kiki says a letter. Tap the bubbles that show that letter. Level 1 is A, level 2 is B, all the way to Z, then small letters. Free pop lets little ones pop anything.",
         learn=["Recognising capital and small letters A to Z", "Letter names with a word for each letter", "Hand–eye coordination and quick tapping"]),
    dict(slug="feed-bo", name="Feed Bo", emoji="🍎", friend="bo", pose=2, color="#FFE0D6", place="kitchen", skill="numbers", age="2–5",
         title="Feed Bo: Free Counting Game for Kids 1 to 10",
         short="Count the snacks Bo asks for, from 1 to 10.",
         desc="A free counting game for toddlers. Bo the hippo asks for a number of snacks and your child counts them onto the plate, out loud, from 1 up to 10.",
         how="Bo shows a number. Tap that many snacks to put them on Bo's plate. Each snack is counted out loud. Later levels use bigger numbers and hide the counter.",
         learn=["Counting objects one by one", "Matching a number to an amount", "Numbers 1 to 10"]),
    dict(slug="color-splash", name="Color Splash", emoji="🎈", friend="dot", pose=2, color="#FFF1B8", place="square", skill="colors", age="1–4",
         title="Color Splash: Free Colors Game for Toddlers",
         short="Dot calls a color. Pop the matching balloon!",
         desc="A free colors game for toddlers. Dot the robot asks for red, blue, yellow and more, and your child pops the right balloon. Up to 10 colors.",
         how="Listen to Dot and tap the balloon in that color. More colors join as the levels go up, and later the balloons start to wiggle and move.",
         learn=["Naming 10 colors", "Color matching", "Listening to a spoken word"]),
    dict(slug="shape-sorter", name="Shape Sorter", emoji="⭐", friend="juno", pose=2, color="#E2F7D8", place="nook", skill="colors", age="2–5",
         title="Shape Sorter: Free Shapes Game for Toddlers",
         short="Drag each shape into its matching home.",
         desc="A free shape sorting game for toddlers and preschoolers. Drag or tap circles, squares, triangles, stars, hearts and more into the matching holes, with Juno the giraffe.",
         how="Drag a shape into the hole with the same outline, or tap a shape and then tap its hole. Later levels add more shapes and turn them around.",
         learn=["Shape names: circle, square, triangle, star, heart, oval, diamond, hexagon…", "Visual matching", "Fine motor skills (drag and drop)"]),
    dict(slug="memory-match", name="Memory Match", emoji="🃏", friend="tumble", pose=2, color="#F2E2FF", place="clubhouse", skill="memory", age="3–5",
         title="Memory Match: Free Memory Card Game for Kids",
         short="Flip the cards and find the matching friends.",
         desc="A free memory card game for kids aged 3 to 5. Flip cards to find pairs of KamiYami Kids friends, from 2 pairs up to 12 pairs.",
         how="Tap two cards. If they show the same friend, they stay up. Find all the pairs. Fewer tries gives more stars.",
         learn=["Working memory", "Concentration", "Taking turns and patience"]),
    dict(slug="picture-puzzle", name="Picture Puzzle", emoji="🧩", friend="juno", pose=1, color="#FFE6B8", place="meadow", skill="logic", age="2–5",
         title="Picture Puzzle: Free Jigsaw Puzzle for Toddlers",
         short="Swap the pieces to fix pictures of KamiYami Land.",
         desc="A free picture puzzle for toddlers and preschoolers. Fix bright pictures of KamiYami Land, from 4 big pieces up to 25 small ones.",
         how="Tap two pieces to swap them, or drag one piece onto another. Pieces in the right place lock. Hold Peek to see the whole picture.",
         learn=["Spatial thinking", "Problem solving", "Seeing part and whole"]),
    dict(slug="shadow-match", name="Shadow Match", emoji="👤", friend="dot", pose=1, color="#DDEBFF", place="square", skill="logic", age="2–5",
         title="Shadow Match: Free Logic Game for Preschoolers",
         short="Which shadow belongs to the friend?",
         desc="A free shadow matching logic game for preschoolers. Look at the friend and find the matching shadow. Later levels add tricky poses and flipped shadows.",
         how="Look at the friend at the top. Tap the shadow with exactly the same shape.",
         learn=["Visual discrimination", "Shape and outline matching", "Attention to detail"]),
    dict(slug="what-comes-next", name="What Comes Next?", emoji="🔁", friend="juno", pose=2, color="#FFE0EE", place="clubhouse", skill="logic", age="3–5",
         title="What Comes Next? Free Pattern Game for Kids",
         short="Finish the pattern: apple, banana, apple, …?",
         desc="A free pattern game for kids aged 3 to 5. Look at the row and pick what comes next, from simple AB patterns to tricky ABBC patterns.",
         how="Look at the row of pictures. What comes next? Tap your answer to fill the question mark.",
         learn=["Patterns and sequences (early maths)", "Logical thinking", "Prediction"]),
    dict(slug="odd-one-out", name="Odd One Out", emoji="🤔", friend="tumble", pose=2, color="#E8F5E9", place="meadow", skill="logic", age="3–5",
         title="Odd One Out: Free Sorting Game for Preschoolers",
         short="Which one doesn't belong? Fruit, animals, colors…",
         desc="A free odd-one-out sorting game for preschoolers. Find the picture that doesn't belong: fruit, animals, things that go, clothes, colors and more.",
         how="Look at all the pictures. Tap the one that is different from the others. Tumble tells you why.",
         learn=["Sorting and grouping", "Categories and vocabulary", "Reasoning"]),
    dict(slug="whos-missing", name="Who's Missing?", emoji="🙈", friend="dot", pose=1, color="#FFF0D9", place="square", skill="memory", age="2–5",
         title="Who's Missing? Free Memory Game for Toddlers",
         short="Look, close your eyes, then spot who went away.",
         desc="A free memory game for toddlers and preschoolers. Look at the friends or toys, close your eyes, and find who is missing. Up to 9 things to remember.",
         how="Look carefully. A curtain closes and one thing hides. Tap who or what is missing.",
         learn=["Visual memory", "Attention", "Naming friends and toys"]),
    dict(slug="maze", name="Maze Adventure", emoji="🌀", friend="juno", pose=1, color="#E0F7F4", place="meadow", skill="logic", age="3–5",
         title="Maze Adventure: Free Mazes for Kids",
         short="Slide along the path to bring a friend home.",
         desc="Free mazes for kids aged 3 to 5. Help Juno, Bo, Kiki, Tumble and Dot find their way, from tiny 3×3 mazes to big puzzles. A new maze every time.",
         how="Slide your finger (or use the arrow keys) along the open path from the friend to the treat. Each level makes the maze bigger.",
         learn=["Planning and problem solving", "Fine motor control", "Directions: up, down, left, right"]),
    dict(slug="first-words", name="First Words", emoji="📖", friend="juno", pose=2, color="#E6F0FF", place="clubhouse", skill="letters", age="1–5",
         title="First Words: Free Vocabulary Game for Toddlers",
         short="Hear a word, then tap the right picture.",
         desc="A free first words game for toddlers. Hear and read 48 everyday words (animals, food, things and places) and tap the matching picture. Later levels find words by their first letter.",
         how="Juno says a word and shows it written. Tap the matching picture. From level 21, find the picture that starts with the letter shown.",
         learn=["First words and vocabulary", "Early reading: seeing words written", "Beginning letter sounds"]),
    dict(slug="music-band", name="Music Band", emoji="🎵", friend="kiki", pose=2, color="#FFE3F1", place="pond", skill="music", age="1–5",
         title="Music Band: Free Xylophone and Music Game for Kids",
         short="Play the rainbow xylophone and copy Kiki's tunes.",
         desc="A free music game for kids. Play a rainbow xylophone, hear each friend's little tune, and copy Kiki's melodies in 30 levels.",
         how="Free play: tap the colored bars. Levels: listen to Kiki's tune, then play it back. Each level adds more notes.",
         learn=["Listening and musical memory", "Rhythm and pitch", "Cause and effect for little ones"]),
    dict(slug="coloring", name="Coloring Fun", emoji="🖍️", friend="tumble", pose=2, color="#FFF3C4", place="nook", skill="music", age="2–5",
         title="Coloring Fun: Free Online Coloring Pages for Toddlers",
         short="Tap to fill pictures with color, then save them.",
         desc="Free online coloring pages for toddlers: a house, a fish, a flower, a rocket and an ice cream. Tap to fill with color and save your picture.",
         how="Pick a color, then tap a part of the picture to fill it. Tap Save picture to keep it.",
         learn=["Creativity and color choice", "Naming colors", "Fine motor skills"]),
    dict(slug="peekaboo", name="Peekaboo Friends", emoji="🌳", friend="tumble", pose=2, color="#E3F6D3", place="meadow", skill="baby", age="1–3",
         title="Peekaboo Friends: Free Baby Game",
         short="Tap the bushes: who's hiding? Made for the littlest.",
         desc="A free peekaboo game for babies and toddlers. Tap anywhere to find Juno, Bo, Kiki, Tumble and Dot hiding behind trees and gifts. Levels add a 'find the friend' challenge.",
         how="Baby play: tap anything and a friend pops out to say hi. Levels: find the friend we ask for.",
         learn=["Object permanence (for babies)", "Cause and effect", "Naming characters"]),
]

FRIENDS = [
    dict(id="juno", name="Juno", kind="Giraffe", color="#FFE9A8", say="Let's go!", text="The brave, curious giraffe who leads every adventure. She loves her red sneakers and her backpack."),
    dict(id="bo", name="Bo", kind="Hippo", color="#CDE9FF", say="Yum yum!", text="The gentle hippo who loves bath time, bubbles and snacks. Big hugs, big smiles."),
    dict(id="kiki", name="Kiki", kind="Parrot", color="#FFD6CF", say="Tweet tweet, sing along!", text="The little parrot who sings every sound she hears and never goes anywhere without her ukulele."),
    dict(id="tumble", name="Tumble", kind="Bear cub", color="#F3DCC0", say="Big hug!", text="The shy, cuddly bear cub who loves cozy naps, his striped scarf and helping friends feel better."),
    dict(id="dot", name="Dot", kind="Robot", color="#CFF3EE", say="Beep boop, let's learn!", text="The friendly little robot teacher. Dot knows letters, numbers, colors and lots of fun facts."),
]
PLACES = [("clubhouse", "The Clubhouse Tree"), ("pond", "Lily Pond"), ("kitchen", "Mama Hippo's Kitchen"), ("nook", "The Starry Nook"), ("square", "Town Square"), ("bathroom", "Bubble Bath"), ("meadow", "Night Meadow")]


def e(s):
    return html.escape(s, quote=True)


def head(title, desc, path, og=None, ld=None, extra=""):
    url = SITE + path
    og = og or "/img/og/home.jpg"
    lds = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + "</script>" for x in (ld or []))
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<link rel="preload" href="/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v={VER}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/img/icon-32.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#7B4FD6">
<meta property="og:type" content="website">
<meta property="og:site_name" content="KamiYami Kids">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{lds}{extra}
</head>
"""


def top():
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="brand" href="/"><img src="/img/badge-88.webp" alt="" width="44" height="44"><span>KamiYami Kids</span></a>
<nav class="nav" aria-label="Main">
<a href="/games/">🎮 Games</a><a class="hide-m" href="/#videos">Songs</a><a class="hide-m" href="/#friends">Friends</a><a href="/stickers/" aria-label="Sticker book">📒<span class="hide-m"> Stickers</span></a>
<span class="stars" data-stars>⭐ 0</span>
<button class="iconbtn" data-sound type="button" aria-label="Sound">🔊</button>
<a class="sub" href="{SUB}" target="_blank" rel="noopener">▶<span class="hide-m"> Subscribe</span></a>
</nav></div></header>
"""


def foot():
    games = "".join(f'<a href="/games/{g["slug"]}/">{g["emoji"]} {e(g["name"])}</a>' for g in GAMES[:8])
    games2 = "".join(f'<a href="/games/{g["slug"]}/">{g["emoji"]} {e(g["name"])}</a>' for g in GAMES[8:])
    return f"""<footer class="foot"><div class="wrap">
<div><h4>KamiYami Kids</h4><a href="/">Home</a><a href="/games/">All free games</a><a href="/stickers/">Sticker book</a><a href="/#grown-ups">For grown-ups</a><a href="{YT}" target="_blank" rel="noopener">YouTube channel</a><a href="{SUB}" target="_blank" rel="noopener">Subscribe</a></div>
<div><h4>Games</h4>{games}</div>
<div><h4>More games</h4>{games2}</div>
<div><h4>Info</h4><a href="/privacy.html">Privacy policy</a><a href="/terms.html">Terms of service</a></div>
<small>© {datetime.date.today().year} KamiYami Kids · Original songs, characters and games for children aged 1 to 5. No ads, no sign-up, no tracking.</small>
</div></footer>
"""


def game_card(g, h="h3"):
    sk = SKILLS[g["skill"]]
    return (f'<a class="gcard" href="/games/{g["slug"]}/" data-skill="{g["skill"]}" style="--c:{g["color"]}">'
            f'<div class="art"><span class="emo">{g["emoji"]}</span><span class="age">Ages {g["age"]}</span>'
            f'<img src="/img/friends/{g["friend"]}-{g["pose"]}.webp" alt="" loading="lazy" width="200" height="140"></div>'
            f'<div class="body"><{h}>{e(g["name"])}</{h}><p>{e(g["short"])}</p><span class="tag">{sk[0]} {sk[1]} · 30 levels</span></div></a>')


ORG = {"@context": "https://schema.org", "@type": "Organization", "name": "KamiYami Kids", "url": SITE, "logo": SITE + "/img/logo.png", "sameAs": [YT]}


def write(path, s):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w") as f:
        f.write(s)


def home():
    hello = "".join(f'<button type="button" data-hi="{f["id"]}"><img src="/img/friends/{f["id"]}-1.webp" alt="" width="170" height="190">{f["name"]}</button>' for f in FRIENDS)
    cards = "".join(game_card(g) for g in GAMES)
    friends = "".join(
        f'<button class="fcard" type="button" data-hi="{f["id"]}"><div class="ph" style="--c:{f["color"]}"><img src="/img/friends/{f["id"]}-2.webp" alt="{f["name"]} the {f["kind"].lower()}" loading="lazy" width="200" height="176"></div>'
        f'<div class="kind">{f["kind"]}</div><h3>{f["name"]}</h3><p>{e(f["text"])}</p><q>{e(f["say"])}</q></button>' for f in FRIENDS)
    friends += ('<div class="fcard" style="cursor:default"><div class="ph" style="--c:#E3EEFF"><img src="/img/friends/mama-hippo-2.webp" alt="Mama Hippo" loading="lazy" width="200" height="176"></div>'
                '<div class="kind">Bo\'s mum</div><h3>Mama Hippo</h3><p>Makes the best fruit snacks in KamiYami Land and always has a song for bedtime.</p><q>Time to wash up!</q></div>')
    places = "".join(f'<figure><img src="/img/places/{p}.webp" alt="{e(n)}" loading="lazy" width="320" height="180"><figcaption>{e(n)}</figcaption></figure>' for p, n in PLACES)
    ld = [ORG, {"@context": "https://schema.org", "@type": "WebSite", "name": "KamiYami Kids", "url": SITE + "/"}]
    s = head("KamiYami Kids: Free Learning Games and Nursery Rhymes for Toddlers",
             "Free learning games and original sing-along songs for kids aged 1 to 5. Play ABC, counting, colors, shapes, puzzles, mazes and memory games with Juno, Bo, Kiki, Tumble and Dot. No ads, no sign-up.",
             "/", ld=ld)
    s += '<body>\n' + top() + f"""<main id="main">
<section class="hero">
<h1 style="margin:0"><img class="logo" src="/img/logo.webp" alt="KamiYami Kids" width="900" height="680" fetchpriority="high"></h1>
<p class="f" style="font-size:clamp(24px,4vw,38px);color:var(--purple-d);margin:4px auto 6px;font-weight:700">Sing, play and learn with five friends!</p>
<p>Free learning games and original songs for little ones aged 1 to 5. No ads, no sign-up, just fun.</p>
<div class="ctas"><a class="btn purple" href="/games/">🎮 Play free games</a><a class="btn yt" href="{SUB}" target="_blank" rel="noopener">▶ Subscribe on YouTube</a></div>
</section>
<section style="padding-top:8px"><div class="wrap">
<div class="sec-h"><h2>Tap a friend to say hi!</h2></div>
<div class="hello">{hello}</div>
</div></section>
<section class="band" id="games"><div class="wrap">
<div class="sec-h"><h2>Free learning games</h2><p>{len(GAMES)} games, 30 levels each, from easy to hard. Win stars and collect stickers!</p></div>
<div class="games">{cards}</div>
<p style="text-align:center;margin-top:22px"><a class="btn purple" href="/stickers/">📒 Open my sticker book</a></p>
</div></section>
<section id="videos"><div class="wrap">
<div class="sec-h"><h2>New songs</h2><p>Original nursery rhymes and action songs to sing and dance along to.</p></div>
<div class="vids" id="vids"></div>
<div class="schedule"><span>🎵 New songs every week</span><span>📱 Shorts</span><span>🎉 Big sing-along mixes</span></div>
<p style="text-align:center;margin-top:20px"><a class="btn yt" href="{SUB}" target="_blank" rel="noopener">▶ Subscribe for new songs</a> <a class="btn white" href="{YT}/videos" target="_blank" rel="noopener">See all videos</a></p>
</div></section>
<section class="band sky" id="friends"><div class="wrap">
<div class="sec-h"><h2>Meet the friends</h2><p>Five best friends from KamiYami Land. Tap one to hear them!</p></div>
<div class="friends">{friends}</div>
<div class="sec-h" style="margin-top:40px"><h2>Welcome to KamiYami Land</h2><p>Where the friends play, sing, splash and sleep.</p></div>
<div class="places">{places}</div>
</div></section>
<section id="grown-ups"><div class="wrap">
<div class="sec-h"><h2>For grown-ups</h2><p>Made with care for children aged 1 to 5.</p></div>
<div class="tips">
<div class="tip"><div class="i">🎓</div><h3>What they learn</h3><ul><li>Letters A–Z and first words</li><li>Counting 1–10</li><li>Colors and shapes</li><li>Memory, patterns and logic</li><li>Music, rhythm and creativity</li></ul></div>
<div class="tip"><div class="i">🛡️</div><h3>Safe by design</h3><p>No ads, no accounts, no chat, no cookies and no tracking. Stars and stickers are saved only on your own device. Our YouTube videos are marked Made for Kids.</p></div>
<div class="tip"><div class="i">⏱️</div><h3>Healthy screen time</h3><p>Short rounds with a clear finish. Play together when you can: name the colors, count out loud, sing along. For under 2s, watching together is best.</p></div>
<div class="tip"><div class="i">📱</div><h3>Phones, tablets, computers</h3><p>Big buttons for little fingers, works offline once loaded. Add kamiyami.com to your home screen to open it like an app.</p></div>
<div class="tip"><div class="i">🎵</div><h3>Original and kind</h3><p>Every song, character and game is our own. Gentle stories, simple words, no scary scenes.</p></div>
<div class="tip"><div class="i">🔔</div><h3>Never miss a song</h3><p>New songs every week on YouTube. <a href="{SUB}" target="_blank" rel="noopener">Subscribe to KamiYami Kids</a> and turn on the bell.</p></div>
</div>
</div></section>
<section style="padding-top:0"><div class="wrap">
<div class="subband"><img src="/img/friends/kiki-2.webp" alt="" loading="lazy" width="140" height="158"><div><h2>Sing along with KamiYami Kids!</h2><p>Original nursery rhymes, action songs and bedtime songs.</p><a class="btn yt" href="{SUB}" target="_blank" rel="noopener">▶ Subscribe on YouTube</a></div></div>
</div></section>
</main>
""" + foot() + f"""<script src="/js/videos.js?v={VER}"></script><script src="/js/kit.js?v={VER}"></script><script src="/js/home.js?v={VER}"></script>
</body></html>
"""
    write("index.html", s)


def hub():
    filt = '<button type="button" data-f="all" aria-pressed="true">All games</button>' + "".join(
        f'<button type="button" data-f="{k}" aria-pressed="false">{v[0]} {v[1]}</button>' for k, v in SKILLS.items())
    cards = "".join(game_card(g, "h2") for g in GAMES)
    items = [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/games/{g['slug']}/", "name": g["name"]} for i, g in enumerate(GAMES)]
    ld = [ORG, {"@context": "https://schema.org", "@type": "ItemList", "name": "Free learning games for toddlers", "itemListElement": items}]
    s = head("Free Learning Games for Toddlers and Preschoolers | KamiYami Kids",
             f"{len(GAMES)} free educational games for kids aged 1 to 5: ABC, first words, counting, colors, shapes, puzzles, mazes, memory and music. 30 levels each, no ads, works on phones and tablets.",
             "/games/", og="/img/og/games.jpg", ld=ld)
    s += '<body>\n' + top() + f"""<main id="main"><section><div class="wrap">
<div class="sec-h"><h1 style="font-size:clamp(30px,5vw,48px);margin:0;color:var(--purple)">Free learning games</h1><p>Pick a game! Each one has 30 levels from easy to hard. Win stars ⭐ and fill your sticker book 📒.</p></div>
<div class="filters">{filt}</div>
<div class="games" id="glist">{cards}</div>
</div></section></main>
""" + foot() + f"""<script src="/js/videos.js?v={VER}"></script><script src="/js/kit.js?v={VER}"></script><script src="/js/home.js?v={VER}"></script>
</body></html>
"""
    write("games/index.html", s)


def game_page(g):
    sk = SKILLS[g["skill"]]
    others = [x for x in GAMES if x["slug"] != g["slug"]]
    same = [x for x in others if x["skill"] == g["skill"]] + [x for x in others if x["skill"] != g["skill"]]
    more = "".join(f'<a href="/games/{x["slug"]}/"><span>{x["emoji"]}</span>{e(x["name"])}</a>' for x in same[:8])
    learn = "".join(f"<li>{e(x)}</li>" for x in g["learn"])
    ld = [{"@context": "https://schema.org", "@type": "VideoGame", "name": g["name"], "description": g["desc"], "url": f"{SITE}/games/{g['slug']}/",
           "image": f"{SITE}/img/og/{g['slug']}.jpg", "genre": ["Educational", sk[1]], "gamePlatform": "Web browser", "applicationCategory": "Game",
           "operatingSystem": "Any", "isAccessibleForFree": True, "inLanguage": "en", "numberOfPlayers": "1",
           "audience": {"@type": "PeopleAudience", "suggestedMinAge": int(g["age"][0]), "suggestedMaxAge": 5},
           "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "publisher": {"@type": "Organization", "name": "KamiYami Kids", "url": SITE}},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "KamiYami Kids", "item": SITE + "/"},
              {"@type": "ListItem", "position": 2, "name": "Games", "item": SITE + "/games/"},
              {"@type": "ListItem", "position": 3, "name": g["name"], "item": f"{SITE}/games/{g['slug']}/"}]}]
    tight = ' tight' if g["slug"] in ("memory-match", "music-band", "shape-sorter", "picture-puzzle", "coloring", "maze", "peekaboo", "whos-missing") else ""
    s = head(g["title"] + " | KamiYami Kids", g["desc"], f"/games/{g['slug']}/", og=f"/img/og/{g['slug']}.jpg", ld=ld,
             extra=f'<link rel="preload" as="image" href="/img/places/{g["place"]}.webp">')
    s += '<body class="gpage">\n' + top() + f"""<main id="main" class="wrap">
<div class="gbar"><a class="back" href="/games/" aria-label="All games">⬅</a><h1>{g["emoji"]} {e(g["name"])}</h1><button class="iconbtn" data-sound type="button" style="background:#fff;color:#000;box-shadow:var(--shadow)">🔊</button></div>
<div class="levels" id="lv"></div>
<div class="stage{tight}" style="background-image:url(/img/places/{g['place']}.webp)"><div class="layer" id="play"></div><div class="say" aria-live="polite"></div><div class="prog" aria-hidden="true"></div><div class="guide"></div></div>
<div class="about">
<div class="box"><h2>How to play</h2><p>{e(g["how"])}</p><h2>What your child learns</h2><ul>{learn}</ul><p>{e(g["desc"])}</p></div>
<div class="box"><h2>Sing along too!</h2><p>{e(g["name"])} stars the KamiYami Kids friends from our YouTube songs.</p><p><a class="btn yt small" href="{SUB}" target="_blank" rel="noopener">▶ Subscribe on YouTube</a></p><p><a class="btn white small" href="/stickers/">📒 My sticker book</a></p></div>
</div>
<h2 class="f" style="color:var(--purple);margin:28px 0 12px">More games</h2>
<div class="more">{more}</div>
</main>
""" + foot() + f"""<script src="/js/videos.js?v={VER}"></script><script src="/js/kit.js?v={VER}"></script><script src="/js/games/{g['slug']}.js?v={VER}"></script>
</body></html>
"""
    write(f"games/{g['slug']}/index.html", s)


def stickers():
    s = head("My Sticker Book | KamiYami Kids", "Your KamiYami Kids sticker book: collect stickers, friend cards and KamiYami Land postcards by winning levels in our free games.", "/stickers/")
    s += '<body>\n' + top() + f"""<main id="main"><section><div class="wrap">
<div class="sec-h"><h1 style="font-size:clamp(30px,5vw,48px);margin:0;color:var(--purple)">📒 My sticker book</h1><p id="count">Win levels in any game to collect stickers. Every 10th level gives a special card!</p></div>
<h2 class="f" style="color:var(--purple)">Friend cards</h2><div class="book big" id="cards"></div>
<h2 class="f" style="color:var(--purple);margin-top:30px">KamiYami Land postcards</h2><div class="book wide" id="places"></div>
<h2 class="f" style="color:var(--purple);margin-top:30px">Stickers</h2><div class="book" id="stk"></div>
<p style="text-align:center;margin-top:30px"><a class="btn purple" href="/games/">🎮 Play to win more</a></p>
<p style="text-align:center;color:var(--muted);font-size:14px">Your stickers are saved only on this device.</p>
</div></section></main>
""" + foot() + f"""<script src="/js/kit.js?v={VER}"></script><script>
(function(){{var own=KY.owned(),n=0;function fill(id,kind){{var b=document.getElementById(id);b.innerHTML=KY.STICKERS.filter(function(s){{return s.kind===kind}}).map(function(s){{var has=own.indexOf(s.id)>-1;if(has)n++;return KY.stickerHTML(s).replace('class="stk','class="stk'+(has?'':' no'))}}).join("")}}
fill("cards","card");fill("places","place");fill("stk","sticker");
document.getElementById("count").innerHTML="You have <b>"+n+"</b> of "+KY.STICKERS.length+" ⭐ Win levels in any game to collect more. Every 10th level gives a special card!";}})();
</script>
</body></html>
"""
    write("stickers/index.html", s)


def notfound():
    s = head("Oops! Page not found | KamiYami Kids", "This page went to play somewhere else.", "/404.html")
    s += '<body>\n' + top() + """<main id="main"><section><div class="wrap" style="text-align:center">
<img src="/img/friends/tumble-2.webp" alt="" width="200" height="190"><h1 class="f" style="color:var(--purple)">Oops! This page is hiding.</h1>
<p><a class="btn purple" href="/games/">🎮 Play games</a> <a class="btn white" href="/">🏠 Home</a></p></div></section></main>
""" + foot() + f'<script src="/js/kit.js?v={VER}"></script></body></html>\n'
    write("404.html", s)


def extras():
    today = datetime.date.today().isoformat()
    urls = ["/", "/games/", "/stickers/"] + [f"/games/{g['slug']}/" for g in GAMES] + ["/privacy.html", "/terms.html"]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
        f"  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod></url>\n" for u in urls) + "</urlset>\n"
    write("sitemap.xml", sm)
    import re
    sw = open("sw.js").read()
    sw = re.sub(r'"ky-\d+"', f'"ky-{VER}"', sw)
    sw = re.sub(r"\?v=\d+", f"?v={VER}", sw)
    write("sw.js", sw)
    write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
    man = {"name": "KamiYami Kids", "short_name": "KamiYami", "description": "Free learning games and songs for kids aged 1 to 5.",
           "start_url": "/games/", "scope": "/", "display": "standalone", "orientation": "any", "background_color": "#FFF6E6", "theme_color": "#7B4FD6",
           "icons": [{"src": "/img/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]}
    write("manifest.webmanifest", json.dumps(man, indent=1) + "\n")


if __name__ == "__main__":
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
    home(); hub(); stickers(); notfound(); extras()
    for g in GAMES:
        game_page(g)
    print("built", len(GAMES), "games")
