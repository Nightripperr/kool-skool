"""Build index.html (GitHub Pages) and page.html (claude.ai artifact) from src/body.html.

- fills in the blur placeholders from assets/img/manifest.json
- wraps the liner-note words in spans so they can light up on scroll
- writes the SEO head (canonical, Open Graph, Twitter card, JSON-LD) and the analytics tag
"""
import datetime
import hashlib
import json
import re

# ---- site settings -------------------------------------------------------------
SITE_URL = "https://koolskoolmusic.com/"   # the canonical address: the band's own domain (its DNS at GoDaddy points at GitHub Pages)
GA_ID = "G-YY31HC004P"       # Google Analytics measurement ID of the property "Kool Skool" (Analytics account "Nightripper Studios")
GTAG_ID = "GTM-PWMLHF9G"     # the Google tag that carries it, as Analytics gave it. Empty this and no Google code loads.

body = open("src/body.html", encoding="utf-8").read()


def stamp(path):
    """The first 8 characters of the file's hash. On the live site the stylesheet and the script are asked for with it
    (styles.css?v=...), so their address changes whenever they do and no browser goes on showing an old copy."""
    return hashlib.sha1(open(path, "rb").read()).hexdigest()[:8]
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

TITLE = "Kool Skool — Official Band Site, Music &amp; Lineup"
LINEUP = "Kool Skool returns with Craig “Dizzle” Dion, Dee Dee James, Gabriel Estevan Acevedo, Cameron Dion and two DJs."
DESC = LINEUP + " Hear “My Girl” and preview “UCUL.”"
IMAGE = SITE_URL + "assets/img/social-1200.jpg"
# The band's tags. They are not printed on the page: they ride in the head (meta keywords, the JSON-LD) and in llms.txt.
TAGS = ["#KoolSkool", "#CraigDion", "#Dizzle", "#MyGirl", "#YouCantBuyMyLove", "#TheLegacyContinues", "#Coming2027", "#Coming2028"]
TOPICS = ["Kool Skool", "Craig Dion", "Dizzle", "Dee Dee James", "Gabriel Estevan Acevedo", "Cameron Dion", "UCUL", "My Girl", "You Can’t Buy My Love", "The Legacy Continues", "Coming 2027", "Coming 2028",
          "Minneapolis", "Minneapolis Sound", "Da Krash", "Capitol Records", "Jesse Johnson", "Keith Lewis", "R&B", "funk", "new jack swing", "new single", "new video"]
KEYWORDS = ", ".join(TOPICS + TAGS)

ld = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "WebSite",
            "@id": SITE_URL + "#site",
            "url": SITE_URL,
            "name": "Kool Skool",
            "description": DESC,
            "inLanguage": "en",
            "keywords": KEYWORDS,
        },
        {
            "@type": "MusicGroup",
            "@id": SITE_URL + "#band",
            "name": "Kool Skool",
            "url": SITE_URL,
            "image": IMAGE,
            "genre": ["R&B", "Funk", "New jack swing"],
            "keywords": KEYWORDS,
            "sameAs": ["https://www.facebook.com/share/1A61zEdjDb/?mibextid=wwXIfr", "https://www.instagram.com/koolskool27/"],
            "member": [{"@type": "Person", "name": "Craig Dion", "alternateName": ["Dizzle", "Craig Dizzle"],
                        "jobTitle": "Vocalist, drummer and songwriter",
                        "description": "Minneapolis bred. A soulful vocalist, drummer, songwriter and entertainer whose sound blends R&B, soul, "
                                       "funk and gospel with a contemporary edge. Writing and producing Kool Skool’s new music."},
                       {"@type": "Person", "name": "Dee Dee James", "alternateName": "DD", "jobTitle": "Lead guitarist",
                        "description": "Lead guitarist from St. Louis, Missouri. A member of Da Krash, the band that became Kool Skool. "
                                       "After Kool Skool he toured with Bootsy Collins, George Clinton, Color Me Badd and Paula Abdul."},
                       {"@type": "Person", "name": "Gabriel Estevan Acevedo"}, {"@type": "Person", "name": "Cameron Dion"}],
            "foundingLocation": {"@type": "Place", "name": "Minneapolis, Minnesota"},
            "description": LINEUP + " Jesse Johnson brought the group to Capitol Records, which released its self-titled debut in 1990.",
            "album": {
                "@type": "MusicAlbum",
                "name": "Kool Skool",
                "datePublished": "1990",
                "byArtist": {"@id": SITE_URL + "#band"},
                "producer": [{"@type": "Person", "name": "Jesse Johnson"}, {"@type": "Person", "name": "Keith Lewis"}],
                "recordLabel": {"@type": "Organization", "name": "Capitol Records"},
                "track": [
                    {"@type": "MusicRecording", "name": "My Girl", "byArtist": {"@id": SITE_URL + "#band"}, "datePublished": "1990"},
                    {"@type": "MusicRecording", "name": "You Can’t Buy My Love", "byArtist": {"@id": SITE_URL + "#band"}, "datePublished": "1990"},
                ],
            },
        },
    ],
}

analytics = ""
if GTAG_ID:
    # copied from Analytics > Data streams > Kool Skool website > View tag instructions > Install manually
    analytics = f"""<script async src="https://www.googletagmanager.com/gtm.js?id={GTAG_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
</script>
"""

for script in ("merch-checkout.js", "merch.js"):
    body = body.replace(f'src="{script}"', f'src="{script}?v={stamp(script)}"')
site_body = body.replace('<script src="app.js"></script>', f'<script src="app.js?v={stamp("app.js")}"></script>')
assert site_body != body, "app.js script tag not found"
site_body = site_body.replace('src="stage-audio.js"', f'src="stage-audio.js?v={stamp("stage-audio.js")}"')
site_body = site_body.replace('src="tuner.js"', f'src="tuner.js?v={stamp("tuner.js")}"')
assert LINEUP in site_body, "Keep the public lineup and search description in sync"
site = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{analytics}<meta name="theme-color" content="#0a0807">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<meta name="keywords" content="{KEYWORDS.replace('&', '&amp;')}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{SITE_URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kool Skool">
<meta property="og:url" content="{SITE_URL}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="The Kool Skool stage: the banner, the drum kit and a loafer on the red wah pedal.">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{TITLE}">
<meta name="twitter:description" content="{DESC}">
<meta name="twitter:image" content="{IMAGE}">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://www.youtube-nocookie.com">
<link rel="preconnect" href="https://www.youtube.com">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False, separators=(",", ":"))}</script>
<link rel="preload" as="image" href="assets/img/hero-1536.webp" imagesrcset="assets/img/hero-900.webp 900w, assets/img/hero-1200.webp 1200w, assets/img/hero-1536.webp 1536w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="image" href="assets/img/mygirl-900.webp" imagesrcset="assets/img/mygirl-900.webp 900w, assets/img/mygirl-1600.webp 1600w" imagesizes="(max-width: 767px) 88vw, 46vw">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="styles.css?v={stamp('styles.css')}">
<link rel="stylesheet" href="tuner.css?v={stamp('tuner.css')}">
<link rel="stylesheet" href="merch.css?v={stamp('merch.css')}">
</head>
<body>
{site_body}
</body>
</html>
"""
open("index.html", "w", encoding="utf-8").write(site)

artifact = f"""<title>Kool Skool</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="styles.css">
<link rel="stylesheet" href="tuner.css">
<link rel="stylesheet" href="merch.css?v={stamp('merch.css')}">
<script>window.KS_NO_EMBED = true;</script>
{body}
"""
open("page.html", "w", encoding="utf-8").write(artifact)

# ---- crawler files ----------------------------------------------------------------
open("robots.txt", "w", encoding="utf-8").write(f"""# Kool Skool — everyone is welcome, search engines and AI assistants alike.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: {SITE_URL}sitemap.xml
""")

open("sitemap.xml", "w", encoding="utf-8").write(f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>{SITE_URL}</loc>
    <lastmod>{datetime.date.today().isoformat()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>{IMAGE}</image:loc><image:title>Kool Skool on stage</image:title></image:image>
    <image:image><image:loc>{SITE_URL}assets/img/cover-600.webp</image:loc><image:title>Kool Skool, the 1990 album</image:title></image:image>
  </url>
</urlset>
""")

open("llms.txt", "w", encoding="utf-8").write(f"""# Kool Skool

> {DESC}

## Facts

- Band: Kool Skool
- Hometown: Minneapolis, Minnesota
- Label: Capitol Records
- Debut album: Kool Skool (1990), produced by Jesse Johnson and Keith Lewis
- Jesse Johnson brought the band to Capitol Records. The first single from their 1990 debut was "My Girl".
- Singles: "My Girl" (1990), "You Can't Buy My Love" (1990)
- Sound: R&B, funk and new jack swing
- In the lab: preview Kool Skool’s new single UCUL, hear the NTSG pre-release with Cam Deezy & C Dizzle, and hear “Mi Mujer,” the Spanish third verse of Kool Skool’s “My Girl.” Watch Treasure Love by A Bizzle and Craig D (co-written by Keith Woodson) and BOFETON by Noah S.
- Kool Skool is a Minneapolis band; Craig "Dizzle" Dion is Minneapolis bred
- Before it was Kool Skool, the band was Da Krash

## What is on the site

- Stage: the band's wordmark and "My Girl", with a wah-pedal music player that streams the songs
- Record: the 1990 album, the two singles and the full album
- Merch: the Kool Skool clothing and instrument line concepts (sweats, tees, headwear, guitar and picks, drum kit)
- Liner notes: "From Mpls to Capitol", how Jesse Johnson brought the band (formerly Da Krash) to Capitol, with a link to a 1990 Gavin Report feature
- 2027: the band's announced return for 2027–2028 (show dates, original music, new music; preview the new single UCUL), with the lineup: Minneapolis-bred Craig "Dizzle" Dion, Dee Dee James (DD, lead guitar), Gabriel Estevan Acevedo, Cameron Dion, two DJs and new faces; Craig Dion is writing and producing new music

## The band

- Craig "Dizzle" Dion: Minneapolis bred. A soulful vocalist, drummer, songwriter, and entertainer whose sound blends R&B, soul, funk, and gospel with a contemporary edge. Known for his powerful voice, dynamic musicianship, and genuine connection with audiences, he brings passion and authenticity to every performance. Craig D writes and produces for Kool Skool. He’s also producing “Treasure Love” with A Bizzle and “BOFETON” with Noah S.
- Dee Dee James (DD): lead guitarist, from St. Louis, Missouri. A member of Da Krash, the band that became Kool Skool. After Kool Skool he took his guitar chops on the road, including tours with Rock and Roll Hall of Famers Bootsy Collins and George Clinton, and with Color Me Badd and Paula Abdul.

## Tags

{" ".join(TAGS)}

## Contact

Booking, press and merch enquiries go to the band: use the Contact button on the site, or write to koolskoolmusic@gmail.com.

## Links

- Site: {SITE_URL}
- Facebook: https://www.facebook.com/share/1A61zEdjDb/?mibextid=wwXIfr
- Instagram: https://www.instagram.com/koolskool27/
- 1990 Gavin Report feature (PDF): https://www.worldradiohistory.com/Archive-All-Music/Gavin-Report/90/90/Gavin-1990-07-13.pdf#page=21
""")

print("index.html", len(site), "page.html", len(artifact), "robots.txt sitemap.xml llms.txt", "Google tag " + GTAG_ID if GTAG_ID else "no analytics id")
