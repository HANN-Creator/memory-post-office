"""Draw the supplementary fruit cards, in fruitWordBank order."""

import math
import random
from pathlib import Path

import aggdraw
from PIL import Image, ImageDraw


EDGE = 180
SCALE = 2
OUT = 264
INK = "#68402e"
draw = None
card = None


def rect(box, color, outline=None, radius=0, width=2):
    draw.rounded_rectangle(tuple(v * SCALE for v in box), radius=radius * SCALE,
                           fill=color, outline=outline, width=width * SCALE)


def oval(box, color, outline=None, width=2):
    draw.ellipse(tuple(v * SCALE for v in box), fill=color, outline=outline, width=width * SCALE)


def line(points, color=INK, width=2):
    draw.line([(x * SCALE, y * SCALE) for x, y in points], fill=color, width=width * SCALE, joint="curve")


def curve(commands, color, outline=INK, width=2):
    path = aggdraw.Path()
    for command, *coords in commands:
        if command == "Z":
            path.close()
        else:
            method = {"M": path.moveto, "L": path.lineto, "C": path.curveto}[command]
            method(*(value * SCALE for value in coords))
    canvas = aggdraw.Draw(card)
    canvas.path(path, aggdraw.Brush(color), aggdraw.Pen(outline, width * SCALE) if outline else None)
    canvas.flush()


def light(x, y, color="#fff0c7"):
    oval((x, y, x + 13, y + 7), color)


def leaf(x, y, side=1, color="#76994c"):
    curve([("M", x, y), ("C", x + side * 4, y - 20, x + side * 22, y - 19, x + side * 37, y - 18),
           ("C", x + side * 25, y - 2, x + side * 17, y + 6, x, y), ("Z",)], color, "#4c6638")
    line([(x, y), (x + side * 26, y - 12)], "#4c6638", 1)


def stem(x, y, side=1):
    line([(x, y), (x + side * 2, y - 14), (x + side * 13, y - 22)], "#714a3a", 4)
    leaf(x + side * 5, y - 10, side)


def speckles(cx, cy, rx, ry, color, count, seed):
    rng = random.Random(seed)
    for _ in range(count):
        angle = rng.random() * math.tau
        radius = math.sqrt(rng.random()) * .88
        x, y = cx + rx * math.cos(angle) * radius, cy + ry * math.sin(angle) * radius
        oval((x - 1.15, y - 1.15, x + 1.15, y + 1.15), color)


def stone(fill, shade, cut, seed_color):
    curve([("M", 79, 53), ("C", 105, 34, 139, 58, 140, 90),
           ("C", 142, 125, 115, 143, 81, 141), ("C", 50, 139, 30, 116, 35, 89),
           ("C", 40, 63, 60, 48, 79, 53), ("Z",)], fill)
    curve([("M", 38, 99), ("C", 63, 135, 116, 139, 138, 92),
           ("C", 142, 125, 115, 143, 81, 141), ("C", 56, 139, 40, 125, 38, 99), ("Z",)], shade, None)
    stem(80, 55)
    light(53, 69, "#ffe3b4")
    oval((92, 91, 154, 150), fill, INK)
    oval((97, 96, 149, 145), cut)
    oval((113, 108, 136, 134), seed_color, "#9b6448", 1)
    line([(122, 113), (128, 122), (124, 129)], "#ad7550", 1)


def citrus(fill, inner, rind, spot, bumpy=False, knob=False, shape=None):
    if knob:
        oval((72, 42, 104, 72), fill, INK)
    if shape == "lemon":
        curve([("M", 30, 105), ("C", 35, 96, 31, 77, 53, 66),
               ("C", 69, 56, 97, 59, 109, 65), ("C", 117, 65, 125, 60, 128, 66),
               ("C", 130, 71, 124, 78, 125, 85), ("C", 134, 106, 113, 130, 90, 136),
               ("C", 65, 143, 43, 134, 37, 116), ("C", 33, 116, 25, 112, 30, 105), ("Z",)], fill)
        speckles(80, 101, 43, 30, spot, 22, 5)
        light(48, 78)
    elif shape == "mandarin":
        oval((32, 66, 128, 141), fill, INK)
        speckles(80, 103, 43, 32, spot, 25, 5)
        line([(67, 74), (76, 70), (84, 71), (91, 76)], spot, 2)
        stem(78, 71)
        light(51, 82)
    else:
        oval((32, 58 if knob else 50, 128, 144), fill, INK)
        speckles(80, 97, 47, 43, spot, 49 if bumpy else 20, 5)
        stem(78, 44 if knob else 53)
        light(51, 69)
    oval((92, 90, 154, 151), fill, INK)
    oval((97, 95, 149, 146), rind)
    oval((101, 100, 145, 141), inner)
    for angle in range(0, 360, 45):
        rad = math.radians(angle)
        line([(123, 121), (123 + math.cos(rad) * 20, 121 + math.sin(rad) * 19)], rind, 2)
    oval((120, 118, 126, 124), rind)


def cluster(main, accent, positions, size, style, leaf_left=False):
    stem(89, 62, -1 if leaf_left else 1)
    for i, (x, y) in enumerate(positions):
        color = accent if i % 3 == 0 else main
        oval((x - size, y - size, x + size, y + size), color)
        if style == "crown":
            line([(x - 4, y - 3), (x, y + 1), (x + 4, y - 2), (x + 1, y - 4), (x - 4, y - 3)], "#324679", 2)
            oval((x - size + 4, y + 1, x - size + 8, y + 5), "#b0bbf2")
        elif style == "grape":
            oval((x - size + 5, y - size + 5, x - size + 12, y - size + 10), "#e7eeb0")
        else:
            oval((x - 3, y - 5, x + 2, y - 1), "#996393")


def draw_art(i):
    if i == 0:  # Asian pear
        oval((37, 57, 144, 146), "#d9a65b", INK)
        speckles(91, 102, 52, 42, "#aa783c", 68, 1)
        stem(91, 60)
        light(53, 81, "#ffe0a1")
    elif i == 1:  # Sweet persimmon
        oval((39, 65, 145, 144), "#ed8135", INK)
        draw.arc((53 * SCALE, 69 * SCALE, 134 * SCALE, 133 * SCALE), 5, 154, "#c35c2e", 3 * SCALE)
        draw.polygon([(x * SCALE, y * SCALE) for x, y in
                      [(90, 53), (98, 64), (122, 68), (108, 79), (96, 75), (90, 87), (83, 75), (62, 78), (72, 64)]],
                     fill="#617648", outline="#455733", width=2 * SCALE)
        line([(91, 66), (92, 51)], "#725240", 4)
        light(57, 91, "#ffd098")
    elif i == 2:  # Mandarin
        citrus("#f8952c", "#fbb84e", "#fff0c2", "#d97825", shape="mandarin")
    elif i == 3:  # Peach
        stone("#f79285", "#df677a", "#ffdda1", "#b57951")
    elif i == 4:  # Plum
        stone("#884466", "#69334e", "#edbb74", "#ba8b54")
    elif i == 5:  # Green maesil
        for x, y in [(71, 77), (113, 92), (61, 113)]:
            oval((x - 24, y - 24, x + 24, y + 24), "#a2bb59", "#556b3b")
            light(x - 12, y - 10, "#d9e59e")
        leaf(86, 59, 1)
    elif i == 6:  # Apricot
        stone("#f9ae55", "#eb9140", "#ffd285", "#bb7f44")
    elif i == 7:  # Jujube
        for x, y, color in [(65, 84, "#9b493a"), (106, 83, "#be7850"), (91, 119, "#a35742")]:
            oval((x - 20, y - 29, x + 20, y + 29), color, INK)
            line([(x - 10, y - 14), (x - 5, y - 17), (x - 1, y - 19)], "#d29579", 2)
        leaf(83, 59, 1)
    elif i == 8:  # Kiwi
        oval((32, 58, 115, 141), "#9b7745", INK)
        speckles(72, 100, 39, 39, "#745838", 75, 8)
        oval((83, 85, 153, 150), "#8c693f", INK)
        oval((89, 91, 147, 144), "#8ebf53")
        oval((110, 109, 126, 127), "#ecedb3")
        for angle in range(0, 360, 24):
            a = math.radians(angle)
            x, y = 118 + 20 * math.cos(a), 118 + 17 * math.sin(a)
            oval((x - 1.5, y - 1.5, x + 1.5, y + 1.5), "#37462b")
    elif i == 9:  # Pineapple
        for x, y in [(51, 34), (68, 23), (85, 19), (103, 29), (119, 40)]:
            curve([("M", x, y), ("C", x + 16, y + 8, 99, 67, 91, 83),
                   ("C", 80, 72, x + 8, y + 29, x, y), ("Z",)], "#6b9c55", "#45673d")
        oval((48, 66, 132, 153), "#e1a94e", INK)
        oval((60, 76, 117, 142), "#e9b957")
        for row in range(4):
            for col in range(3):
                x, y = 68 + col * 21 + (row % 2) * 5, 86 + row * 15
                line([(x - 5, y), (x, y + 5), (x + 5, y)], "#a57038", 2)
    elif i == 10:  # Lemon
        citrus("#eeca46", "#f6d76b", "#fff1b9", "#ccaa35", shape="lemon")
    elif i == 11:  # Grapefruit
        citrus("#eea66d", "#eb8185", "#fff2c9", "#d48b57")
    elif i == 12:  # Cherry
        line([(56, 110), (73, 69), (99, 45), (119, 105)], "#577044", 4)
        leaf(98, 49)
        oval((34, 98, 89, 148), "#a73349", "#6d2d46")
        oval((93, 96, 148, 144), "#c34154", "#742d44")
        light(46, 109, "#eba18f")
        light(107, 107, "#eba18f")
    elif i == 13:  # Blueberry
        cluster("#5c70b0", "#707fc5", [(64, 81), (112, 80), (87, 110), (52, 115), (123, 116), (96, 134)], 21, "crown")
    elif i == 14:  # Green grapes
        cluster("#9aba61", "#b5cf75", [(65, 75), (91, 72), (117, 79), (73, 99),
                                            (104, 100), (89, 123), (96, 139)], 19, "grape", True)
    elif i == 15:  # Nectarine
        stone("#d75454", "#b83e4e", "#f9b956", "#97593e")
    elif i == 16:  # Fig
        for x, front in [(66, False), (108, True)]:
            curve([("M", x, 52), ("C", x+5, 70, x+30, 79, x+29, 116),
                   ("C", x+24, 152, x-35, 151, x-32, 114), ("C", x-34, 90, x-9, 66, x, 52), ("Z",)],
                  "#8e6180" if not front else "#df92a1", INK)
            if front:
                oval((x-22, 95, x+22, 139), "#c66986")
                speckles(x, 117, 18, 18, "#f7c68e", 34, 16)
        leaf(68, 62, -1)
    elif i == 17:  # Mulberry
        points = [(61 + (row % 2) * 5 + col * 13 + row * 4, 66 + row * 12)
                  for row, count in enumerate([3, 4, 4, 4, 3, 2, 1]) for col in range(count)]
        cluster("#5c3c62", "#6f4879", points, 8, "dark", True)
    elif i == 18:  # Blackberry
        points = [(66 + col * 13 + abs(row - 2) * 4, 74 + row * 12)
                  for row, count in enumerate([3, 4, 5, 4, 3, 2]) for col in range(count)]
        cluster("#42384e", "#61455f", points, 10, "dark")
    elif i == 19:  # Lime
        citrus("#7fa144", "#bad664", "#f2f3b6", "#638733")
    elif i == 20:  # Yuzu
        citrus("#d8ab46", "#f1d27c", "#fff2bf", "#a87e34", bumpy=True)
    elif i == 21:  # Hallabong
        citrus("#ed8836", "#fcb565", "#fff1c5", "#c86b27", knob=True)
    elif i == 22:  # Papaya
        oval((32, 59, 113, 135), "#9aaf57", "#5e7240")
        curve([("M", 120, 46), ("C", 152, 50, 158, 107, 131, 135),
               ("C", 103, 162, 72, 147, 79, 116), ("C", 86, 86, 89, 49, 120, 46), ("Z",)], "#f7a254", INK)
        oval((104, 78, 136, 130), "#ee7551")
        speckles(120, 103, 13, 23, "#3f3b34", 54, 22)
    elif i == 23:  # Coconut
        oval((36, 61, 128, 147), "#946441", INK)
        line([(45, 120), (52, 83), (81, 64)], "#b58a60", 3)
        for x,y in [(60, 86), (71, 81), (71, 94)]:
            oval((x, y, x + 6, y + 6), "#57392e")
        oval((84, 83, 155, 147), "#8e6242", INK)
        oval((90, 89, 149, 141), "#fff8e1")
        oval((103, 99, 140, 132), "#f0e1c3")
    elif i == 24:  # Dragon fruit
        oval((34, 56, 132, 139), "#df5a86", "#9a3e68")
        for x, y, side in [(65, 72, -1), (92, 68, 1), (55, 95, -1), (79, 104, 1), (55, 121, -1)]:
            leaf(x, y, side, "#76a95b")
        oval((88, 88, 153, 151), "#df5a86", "#9a3e68")
        oval((94, 94, 147, 145), "#fff9e9")
        speckles(120, 120, 23, 21, "#453d48", 40, 24)
    elif i == 25:  # Lychee
        for x, y in [(62, 85), (104, 72), (78, 114)]:
            oval((x-22, y-22, x+22, y+22), "#d6757d", "#813c54")
            speckles(x, y, 19, 19, "#ac5069", 45, x)
        oval((105, 95, 151, 141), "#e78f93", "#813c54")
        oval((110, 100, 146, 136), "#fff2dd")
        oval((122, 112, 135, 125), "#976448")
        leaf(92, 62, 1)
    elif i == 26:  # Pink guava
        oval((31, 54, 125, 142), "#a9b961", "#617743")
        stem(74, 58)
        light(50, 74)
        oval((85, 86, 152, 151), "#a9b961", "#617743")
        oval((91, 92, 146, 145), "#f2d78d")
        oval((96, 97, 141, 140), "#eb8291")
        speckles(119, 118, 19, 18, "#f5d490", 22, 26)
    elif i == 27:  # Passion fruit
        oval((32, 63, 122, 144), "#805776", "#553752")
        speckles(77, 101, 42, 37, "#a4748d", 32, 27)
        leaf(76, 66, 1)
        oval((85, 84, 153, 151), "#805776", "#553752")
        oval((91, 90, 147, 145), "#fff1b6")
        oval((96, 95, 142, 140), "#eda947")
        speckles(119, 117, 23, 22, "#754f3c", 37, 28)


def main():
    global card, draw
    columns, rows = 7, 4
    atlas = Image.new("RGB", (OUT * columns, OUT * rows), "#fff9ec")
    for i in range(columns * rows):
        card = Image.new("RGB", (EDGE * SCALE, EDGE * SCALE), "#fffaf0")
        draw = ImageDraw.Draw(card)
        rect((8, 8, 172, 172), "#fff4df", "#ac865e", radius=10, width=1)
        oval((39, 140, 146, 157), "#efdfbf")
        draw_art(i)
        atlas.paste(card.resize((OUT, OUT), Image.Resampling.LANCZOS), (i % columns * OUT, i // columns * OUT))
    output = Path(__file__).resolve().parents[1] / "assets/images/worksheet-redesign/7-fruits-extra.png"
    atlas.save(output, optimize=True)


if __name__ == "__main__":
    main()
