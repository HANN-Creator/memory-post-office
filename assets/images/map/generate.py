"""Draw local map markers at 1x/2x/3x. Run with Python and Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent
S = 6


def marker(kind):
    image = Image.new('RGBA', (48 * S, 60 * S))
    shadow = Image.new('RGBA', image.size)
    d = ImageDraw.Draw(shadow)
    d.ellipse((6*S, 6*S, 42*S, 44*S), fill=(67, 65, 42, 45))
    image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(2*S)))
    d = ImageDraw.Draw(image)
    fill, ink = ('#F5CC65', '#775C28') if kind == 'visit' else ('#F2B29D', '#8E493F')
    d.line((24*S, 39*S, 24*S, 52*S), fill=ink, width=3*S)
    d.ellipse((20*S, 50*S, 28*S, 58*S), fill=ink, outline='#FFFDF5', width=S)
    d.ellipse((5*S, 3*S, 43*S, 41*S), fill='#FFFDF5')
    d.ellipse((8*S, 6*S, 40*S, 38*S), fill=fill)
    if kind == 'visit':
        d.ellipse((15*S, 14*S, 25*S, 24*S), fill=ink)
        d.ellipse((23*S, 14*S, 33*S, 24*S), fill=ink)
        d.polygon([(15*S, 20*S), (33*S, 20*S), (24*S, 31*S)], fill=ink)
    else:
        d.line((18*S, 16*S, 30*S, 28*S), fill=ink, width=3*S)
        d.line((30*S, 16*S, 18*S, 28*S), fill=ink, width=3*S)
        for x, y in [(18,16), (30,28), (30,16), (18,28)]:
            d.ellipse(((x-1.5)*S, (y-1.5)*S, (x+1.5)*S, (y+1.5)*S), fill=ink)
    return image


def current():
    image = Image.new('RGBA', (40*S, 40*S))
    d = ImageDraw.Draw(image)
    d.ellipse((S, S, 39*S, 39*S), fill=(115, 138, 102, 40))
    d.ellipse((7*S, 7*S, 33*S, 33*S), fill='#FFFDF5')
    d.ellipse((11*S, 11*S, 29*S, 29*S), fill='#738A66')
    d.ellipse((16*S, 14*S, 20*S, 18*S), fill='#B9C9A8')
    return image


for name, source in [('visit', marker('visit')), ('avoid', marker('avoid')), ('current', current())]:
    for density in (1, 2, 3):
        size = (source.width * density // S, source.height * density // S)
        suffix = '' if density == 1 else f'@{density}x'
        source.resize(size, Image.Resampling.LANCZOS).save(ROOT / f'{name}{suffix}.png')
