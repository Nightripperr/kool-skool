"""Build index.html (GitHub Pages) and page.html (claude.ai artifact) from src/body.html.

- fills in the blur placeholders from assets/img/manifest.json
- wraps the liner-note words in spans so they can light up on scroll
"""
import json
import re

body = open("src/body.html", encoding="utf-8").read()
manifest = json.load(open("assets/img/manifest.json"))

body = re.sub(r"\{\{lqip:(\w+)\}\}", lambda m: manifest[m.group(1)]["lqip"], body)


def wrap_words(html):
    out = []
    for part in re.split(r"(<[^>]+>)", html):
        if part.startswith("<") or not part.strip():
            out.append(part)
            continue
        words = part.split(" ")
        out.append(" ".join(f'<span class="w">{w}</span>' if w else "" for w in words))
    return "".join(out)


start = body.index('<div class="notes-body" id="notes-body">')
end = body.index("</div>", start)
body = body[:start] + wrap_words(body[start:end]) + body[end:]

DESC = "Kool Skool, the St. Louis band Jesse Johnson took to Capitol Records in 1990. Watch My Girl, play the record, and walk the stagewear collection."

site = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0a0807">
<title>Kool Skool — Music, Stagewear &amp; Liner Notes</title>
<meta name="description" content="{DESC}">
<meta property="og:title" content="Kool Skool">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="https://nightripperr.github.io/kool-skool/assets/img/hero-1536.webp">
<meta property="og:type" content="website">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://www.youtube-nocookie.com">
<link rel="preconnect" href="https://www.youtube.com">
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"MusicGroup","name":"Kool Skool","foundingLocation":{{"@type":"Place","name":"St. Louis, Missouri"}},"url":"https://nightripperr.github.io/kool-skool/","album":{{"@type":"MusicAlbum","name":"Kool Skool","datePublished":"1990","byArtist":{{"@type":"MusicGroup","name":"Kool Skool"}},"producer":[{{"@type":"Person","name":"Jesse Johnson"}},{{"@type":"Person","name":"Keith Lewis"}}]}}}}</script>
<link rel="preload" as="image" href="assets/img/hero-1536.webp" imagesrcset="assets/img/hero-900.webp 900w, assets/img/hero-1200.webp 1200w, assets/img/hero-1536.webp 1536w" imagesizes="100vw" fetchpriority="high">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="styles.css">
</head>
<body>
{body}
</body>
</html>
"""
open("index.html", "w", encoding="utf-8").write(site)

artifact = f"""<title>Kool Skool</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="styles.css">
<script>window.KS_NO_EMBED = true;</script>
{body}
"""
open("page.html", "w", encoding="utf-8").write(artifact)
print("index.html", len(site), "page.html", len(artifact))
