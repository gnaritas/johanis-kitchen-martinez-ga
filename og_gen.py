#!/usr/bin/env python3
"""Generate public/og.png (1200x630 share-card art) for johanis-kitchen-martinez-ga.
Palette + type match the site: canal-green field, corn-cream type, ají-red accent, plantain gold rule.
Shop-identity only — no builder names, no preview markers."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1200, 630
FIELD = (18, 56, 41)      # canal green (--deep)
CREAM = (248, 241, 224)
GOLD  = (223, 164, 58)
RED   = (194, 69, 45)
MUTE  = (196, 190, 160)

SERIF   = "/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf"
SERIF_IT = "/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf"
SERIF_R  = "/System/Library/Fonts/Supplemental/Times New Roman.ttf"

def F(path, size):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        for cand in ("/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
                     "/System/Library/Fonts/Supplemental/Georgia.ttf",
                     "/System/Library/Fonts/Helvetica.ttc"):
            try:
                return ImageFont.truetype(cand, size)
            except OSError:
                continue
        return ImageFont.load_default()

img = Image.new("RGB", (W, H), FIELD)
d = ImageDraw.Draw(img)

# ají-red hairline frame (matches mast border-bottom)
d.rectangle((26, 26, W - 27, H - 27), outline=RED, width=3)

def center(text, font, y, fill):
    wpx = d.textlength(text, font=font)
    d.text(((W - wpx) / 2, y), text, font=font, fill=fill)

# kicker
k = F(SERIF_R, 30)
center("PANAMANIAN  KITCHEN   ·   MARTINEZ,  GEORGIA", k, 96, MUTE)

# brand wordmark
b = F(SERIF, 104)
center("JOHANIS' KITCHEN", b, 168, CREAM)

# gold rule + flag dot
d.rectangle((W/2 - 150, 322, W/2 + 150, 325), fill=GOLD)
d.ellipse((W/2 - 7, 316, W/2 + 7, 330), fill=RED)

# lede
l = F(SERIF_IT, 46)
center("The flavors of Panama, cooked fresh.", l, 358, CREAM)

# bottom bar
n = F(SERIF_R, 30)
center("Pollo guisado · Cuban sandwiches · patacones · Mon–Fri 11–8, Sun 11–6", n, 486, MUTE)
n2 = F(SERIF_R, 26)
center("(706) 364-0580 · 3568 River Watch Pkwy, Martinez, GA 30907", n2, 536, MUTE)

img.save("public/og.png", "PNG", optimize=True)
print("wrote public/og.png", img.size)
