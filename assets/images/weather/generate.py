"""Rebuild weather artwork from the existing home illustration, without an image API.

Run: python3 assets/images/weather/generate.py
Requires Pillow (python3 -m pip install Pillow). The original PNG is never changed.
All coordinates use the original 1024 x 1104 canvas. Effects are static and seeded.
"""
from pathlib import Path
import json
import math

from PIL import Image, ImageDraw, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / 'home-background.png'
SIZE = (1024, 1104)
THEMES = {
    'neutral': ('#F5EBCB', '#FDF3D8', '#8F9B84', 0.00),
    'cloud': ('#CDD9DF', '#E8EBDF', '#839AA9', 0.12),
    'rain': ('#A6BFCC', '#D7E2DD', '#688C9F', 0.20),
    'snow': ('#D1E4E9', '#F1F6EF', '#D8E8EC', 0.25),
    'fog': ('#D7DFD9', '#EDF0E2', '#DFE7DD', 0.30),
    'storm': ('#667A94', '#ACBAC4', '#465F7C', 0.33),
    'moon': ('#303D5C', '#75869C', '#263953', 0.43),
}


def rgb(color):
    return tuple(bytes.fromhex(color.lstrip('#')))


def remove_sun(source):
    # Sample adjacent empty sky at the same height, preserving the paper texture.
    patch = source.crop((610, 275, 785, 445))
    mask = Image.new('L', patch.size)
    ImageDraw.Draw(mask).ellipse((10, 10, 165, 160), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(5))
    result = source.copy()
    result.paste(patch, (805, 275), mask)
    return result


def sky_mask(source):
    # Sky is the pale yellow connected area above the hills. Protect the house
    # and mailbox explicitly so their cream details never change into sky.
    mask = Image.new('L', SIZE)
    source_pixels, mask_pixels = source.load(), mask.load()
    for y in range(800):
        for x in range(SIZE[0]):
            r, g, b = source_pixels[x, y]
            alpha = min(max((r - 239) / 12, 0), max((g - 210) / 18, 0), 1)
            mask_pixels[x, y] = round(alpha * 255)
    protect = ImageDraw.Draw(mask)
    protect.polygon([(51, 649), (170, 599), (218, 646), (218, 735), (51, 735)], fill=0)
    protect.polygon([(465, 775), (557, 765), (564, 827), (472, 835)], fill=0)
    return mask.filter(ImageFilter.GaussianBlur(0.7))


def recolor(source, mask, top, bottom, tint, strength):
    toned = Image.blend(source, Image.new('RGB', SIZE, rgb(tint)), strength)
    sky = Image.new('RGB', SIZE)
    pixels, original = sky.load(), source.load()
    start, end = rgb(top), rgb(bottom)
    for y in range(SIZE[1]):
        t = min(y / 820, 1)
        color = [start[c] * (1 - t) + end[c] * t for c in range(3)]
        for x in range(SIZE[0]):
            grain = (original[x, y][1] - 239) * 0.15
            pixels[x, y] = tuple(round(max(0, min(255, channel + grain))) for channel in color)
    return Image.composite(sky, toned, mask).convert('RGBA')


def cloud(layer, x, y, width, color):
    # Rounded silhouettes match the original illustration's small clouds.
    scale = width / 240
    cloud_image = Image.new('RGBA', (520, 240))
    draw = ImageDraw.Draw(cloud_image)
    draw.ellipse((44, 65, 190, 205), fill=color)
    draw.ellipse((132, 15, 316, 199), fill=color)
    draw.ellipse((270, 67, 424, 211), fill=color)
    draw.rounded_rectangle((12, 126, 468, 218), radius=46, fill=color)
    cloud_image = cloud_image.resize((round(260 * scale), round(120 * scale)), Image.Resampling.LANCZOS)
    layer.alpha_composite(cloud_image, (round(x), round(y)))


def effects(kind):
    # Draw at 2x for smooth small droplets, snowflakes and stars.
    layer = Image.new('RGBA', (SIZE[0] * 2, SIZE[1] * 2))
    d = ImageDraw.Draw(layer)

    def line(points, fill, width):
        scaled = [(round(x * 2), round(y * 2)) for x, y in points]
        d.line(scaled, fill=fill, width=round(width * 2), joint='curve')
        radius = width
        for x, y in (scaled[0], scaled[-1]):
            d.ellipse((x - radius, y - radius, x + radius, y + radius), fill=fill)

    def dot(x, y, radius, color):
        d.ellipse(((x-radius)*2, (y-radius)*2, (x+radius)*2, (y+radius)*2), fill=color)

    if kind in ('rain', 'storm'):
        for x, y, length in [(800, 452, 27), (862, 476, 24), (930, 444, 31), (978, 508, 23),
                              (52, 425, 25), (250, 472, 20), (730, 573, 24), (924, 650, 29),
                              (294, 720, 24), (73, 816, 25), (763, 830, 26), (935, 978, 23), (238, 986, 21)]:
            line([(x, y), (x-10, y+length)], (233, 248, 251, 205), 4)
        # Restrained rain ripples stay beside, rather than over, the character.
        for x, y, width in [(218, 1008, 70), (798, 976, 85), (875, 1070, 53)]:
            d.arc(((x-width/2)*2, (y-7)*2, (x+width/2)*2, (y+7)*2), 8, 170, fill=(222, 243, 244, 160), width=4)
    if kind == 'storm':
        d.polygon([(x*2, y*2) for x, y in [(884, 411), (848, 475), (879, 472), (859, 524), (924, 450), (891, 453), (915, 410)]], fill=(255, 227, 154, 245))
    if kind == 'snow':
        for x, y, radius in [(791, 449, 6), (883, 474, 7), (973, 452, 5), (742, 540, 5), (932, 589, 6),
                             (55, 411, 5), (265, 457, 7), (310, 588, 5), (53, 772, 7), (280, 803, 5),
                             (751, 743, 6), (885, 804, 5), (970, 919, 7), (205, 990, 6), (773, 1037, 5), (90, 1036, 5)]:
            dot(x, y, radius, (255, 255, 250, 240))
        for x, y in [(832, 549), (942, 705), (169, 843), (835, 934)]:
            for angle in [0, math.pi/3, 2*math.pi/3]:
                dx, dy = math.cos(angle)*10, math.sin(angle)*10
                line([(x-dx, y-dy), (x+dx, y+dy)], (255, 255, 252, 235), 3)
        line([(48, 638), (86, 591), (172, 585), (224, 636)], (250, 253, 247, 240), 11)
    if kind == 'moon':
        crescent = Image.new('L', layer.size)
        moon = ImageDraw.Draw(crescent)
        moon.ellipse((829*2, 306*2, 937*2, 414*2), fill=255)
        moon.ellipse((858*2, 287*2, 958*2, 387*2), fill=0)
        layer.paste((255, 237, 189, 255), (0, 0), crescent)
        d = ImageDraw.Draw(layer)
        for x, y, radius in [(106, 93, 2), (753, 150, 3), (923, 240, 3), (797, 275, 2),
                             (971, 479, 2), (741, 467, 3), (264, 353, 2), (44, 482, 3), (305, 126, 2)]:
            dot(x, y, radius, (253, 239, 203, 215))
        for x, y in [(972, 318), (781, 391), (173, 461)]:
            d.polygon([(x*2, (y-6)*2), ((x+2)*2, (y-2)*2), ((x+6)*2, y*2), ((x+2)*2, (y+2)*2), (x*2, (y+6)*2), ((x-2)*2, (y+2)*2), ((x-6)*2, y*2), ((x-2)*2, (y-2)*2)], fill=(255, 236, 185, 225))
    return layer.resize(SIZE, Image.Resampling.LANCZOS)


def make_scene(kind, base, mask):
    scene = recolor(base, mask, *THEMES[kind])
    clouds = Image.new('RGBA', SIZE)
    if kind in ('cloud', 'rain', 'snow', 'storm'):
        color = {'cloud': '#F2F4EC', 'rain': '#DCE8E9', 'snow': '#F7FAF4', 'storm': '#A7B7C7'}[kind]
        cloud(clouds, 743, 300, 265, color)
        cloud(clouds, -80, 122, 255, color)
        cloud(clouds, 916, 118, 165, color)
        cloud(clouds, 669, 217, 155, color + '70')
    elif kind == 'moon':
        cloud(clouds, -55, 143, 199, '#8794AE55')
        cloud(clouds, 939, 151, 176, '#8794AE44')
    elif kind == 'fog':
        mist_mask = Image.new('L', SIZE)
        draw = ImageDraw.Draw(mist_mask)
        for box, alpha in [((-180, 310, 720, 367), 90), ((650, 380, 1190, 432), 145),
                           ((710, 478, 1150, 514), 125), ((-220, 698, 420, 758), 125),
                           ((668, 804, 1190, 853), 112), ((-140, 1050, 1100, 1100), 90)]:
            draw.rounded_rectangle(box, radius=28, fill=alpha)
        clouds = Image.new('RGBA', SIZE, (251, 252, 244))
        clouds.putalpha(mist_mask.filter(ImageFilter.GaussianBlur(12)))
    scene = Image.alpha_composite(scene, clouds)
    return Image.alpha_composite(scene, effects(kind)).convert('RGB')


def main():
    source = Image.open(SOURCE).convert('RGB')
    if source.size != SIZE:
        raise ValueError(f'Expected {SIZE} original artwork; got {source.size}')
    base = remove_sun(source)
    mask = sky_mask(base)
    palette = {}
    for kind in THEMES:
        scene = make_scene(kind, base, mask)
        scene.save(ROOT / f'{kind}.png', optimize=True)
        top = tuple(round(channel) for channel in ImageStat.Stat(scene.crop((0, 0, 1024, 5))).mean)
        palette[kind] = '#' + ''.join(f'{channel:02X}' for channel in top)
        print(f'{kind}.png: {scene.width} x {scene.height}')
    top = tuple(round(channel) for channel in ImageStat.Stat(source.crop((0, 0, 1024, 5))).mean)
    palette['sun'] = '#' + ''.join(f'{channel:02X}' for channel in top)
    (ROOT / 'palette.json').write_text(json.dumps(palette, indent=2) + '\n')


if __name__ == '__main__':
    main()
