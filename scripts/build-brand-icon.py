"""Render the supplied Noechun Sidae logo design into the platform icon sizes."""

from pathlib import Path

import aggdraw
import numpy as np
from PIL import Image, ImageColor, ImageDraw, ImageFilter
from fontTools.pens.basePen import BasePen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path

ASSETS = Path(__file__).resolve().parents[1] / "assets"
CREAM = "#F7F5E9"
PINK, VIOLET, GOLD, MAGENTA = "#E6326E", "#9B36B2", "#F0AD4E", "#AC329A"
BODY, ROSE = "#E88B93", "#B85E67"
LEAF, STEM, FACE = "#89BD65", "#5E9244", "#2B2526"
MARK_SIZE = 1320


class IconPen(BasePen):
    def __init__(self):
        super().__init__(None)
        self.path = aggdraw.Path()

    def _moveTo(self, point):
        self.path.moveto(*point)

    def _lineTo(self, point):
        self.path.lineto(*point)

    def _curveToOne(self, start, end, point):
        self.path.curveto(*start, *end, *point)

    def _closePath(self):
        self.path.close()


def draw_path(canvas, commands, fill=None, stroke=None, width=1):
    pen = IconPen()
    parse_path(commands, TransformPen(pen, (2, 0, 0, 2, -440, -96)))
    canvas.path(
        pen.path,
        aggdraw.Brush(fill) if fill else None,
        aggdraw.Pen(stroke, width * 2) if stroke else None,
    )


def ellipse(canvas, left, top, right, bottom, color):
    coords = ((left - 220) * 2, (top - 48) * 2, (right - 220) * 2, (bottom - 48) * 2)
    canvas.ellipse(coords, aggdraw.Brush(color))


def draw_mark():
    y, x = np.ogrid[:MARK_SIZE, :MARK_SIZE]
    angle = (np.degrees(np.arctan2(y - 660, x - 660)) + 135) % 360
    stops = np.array([ImageColor.getrgb(color) for color in (PINK, VIOLET, GOLD, MAGENTA, PINK)])
    gradient = np.stack([
        np.interp(angle, [0, 90, 180, 270, 360], stops[:, channel]) for channel in range(3)
    ], axis=2).round().astype(np.uint8)

    outer = Image.new("L", (MARK_SIZE, MARK_SIZE))
    frame = ImageDraw.Draw(outer)
    frame.rounded_rectangle((0, 0, MARK_SIZE - 1, MARK_SIZE - 1), radius=319, fill=255)
    frame.rounded_rectangle((50, 50, MARK_SIZE - 51, MARK_SIZE - 51), radius=269, fill=0)
    mark = Image.fromarray(gradient, "RGB").convert("RGBA")
    mark.putalpha(outer)
    canvas = aggdraw.Draw(mark)

    draw_path(canvas, "M557 295 C560 270 561 246 556 220", stroke=STEM, width=17)
    draw_path(canvas, "M558 228 C520 184 463 164 426 194 C447 244 508 268 558 228 Z", LEAF, STEM, 14)
    draw_path(canvas, "M555 228 C582 176 651 151 685 177 C694 186 673 216 650 229"
              " C616 248 580 247 555 228 Z", LEAF, STEM, 14)
    draw_path(canvas, "M432 195 C481 211 518 226 551 235 M563 233 C604 218 651 193 682 180", stroke=STEM, width=5)

    draw_path(canvas, "M543 479 C542 515 557 544 583 558 C611 574 628 550 650 532"
              " C675 514 700 509 691 475 C687 454 673 443 646 436 Z", "#CE737F", ROSE, 14)
    draw_path(canvas, "M550 298 C523 272 481 276 448 311 C410 314 382 339 384 376"
              " C368 411 388 443 428 451 C424 481 452 501 482 486"
              " C516 505 554 511 585 490 C620 504 656 484 673 453"
              " C712 451 735 417 720 380 C726 345 696 313 657 313"
              " C633 281 585 271 550 298 Z", BODY, ROSE, 15)
    draw_path(canvas, "M553 296 Q540 316 558 340 M449 350 Q470 334 492 362"
              " M612 345 Q636 333 657 356 M415 402 Q429 389 449 403"
              " M661 404 Q677 390 692 402", stroke=ROSE, width=10)
    for point in ((558, 340), (449, 350), (492, 362), (612, 345), (657, 356),
                  (415, 402), (449, 403), (661, 404), (692, 402)):
        x, y = point
        ellipse(canvas, x - 5, y - 5, x + 5, y + 5, ROSE)

    ellipse(canvas, 486, 392, 514, 420, FACE)
    ellipse(canvas, 594, 392, 622, 420, FACE)
    ellipse(canvas, 444, 414, 484, 440, "#DE7681")
    ellipse(canvas, 624, 414, 664, 440, "#DE7681")
    draw_path(canvas, "M530 418 C541 434 567 435 578 418", stroke=FACE, width=12)
    ellipse(canvas, 524, 412, 536, 424, FACE)
    ellipse(canvas, 572, 412, 584, 424, FACE)

    canvas.flush()
    return mark


def compose(mark, size, mark_size, background=None, shadow=False):
    result = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    offset = (size - mark_size) // 2
    scaled = mark.resize((mark_size, mark_size), Image.Resampling.LANCZOS)
    if shadow:
        silhouette = Image.new("L", (size, size))
        outline = Image.new("L", (mark_size, mark_size))
        ImageDraw.Draw(outline).rounded_rectangle((0, 0, mark_size - 1, mark_size - 1),
                                                   radius=round(mark_size * 0.24), fill=60)
        silhouette.paste(outline, (offset, offset + round(size * 0.027)))
        drop = Image.new("RGBA", result.size, "#74604A")
        drop.putalpha(silhouette.filter(ImageFilter.GaussianBlur(size * 0.035)))
        result.alpha_composite(drop)
        badge = Image.new("RGBA", result.size)
        ImageDraw.Draw(badge).rounded_rectangle((offset, offset, offset + mark_size, offset + mark_size),
                                                radius=round(mark_size * 0.24), fill="#FFF7E7")
        result.alpha_composite(badge)
    result.alpha_composite(scaled, (offset, offset))
    return result


def main():
    mark = draw_mark()
    icon = compose(mark, 1024, 808, CREAM).convert("RGB")
    icon.save(ASSETS / "icon.png", optimize=True)
    icon.resize((64, 64), Image.Resampling.LANCZOS).save(ASSETS / "favicon.png", optimize=True)
    compose(mark, 1024, 518).save(ASSETS / "android-icon-foreground.png", optimize=True)
    mono = Image.new("RGBA", mark.size, "white")
    mono.putalpha(mark.getchannel("A"))
    compose(mono, 432, 218).save(ASSETS / "android-icon-monochrome.png", optimize=True)
    compose(mark, 1024, 860).save(ASSETS / "splash-icon.png", optimize=True)
    compose(mark, 1024, 780, shadow=True).save(ASSETS / "welcome-logo.png", optimize=True)


if __name__ == "__main__":
    main()
