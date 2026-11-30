"""Extract the tree and silhouette art from worksheet 27 into transparent app assets."""

from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = Image.open(ROOT / "assets/images/worksheet-source/27.jpg").convert("RGB")
OUTPUT = ROOT / "assets/images/spatial-27"
OUTPUT.mkdir(exist_ok=True)

ROW_TOPS = [0, 240, 503, 765, 1028, 1291]
OPTION_LEFTS = [416, 648, 891, 1134]


def tree_art(row: int, top: int) -> None:
    left = 95
    crop = SOURCE.crop((left, top + 10, 268, min(top + 195, SOURCE.height)))
    rgba = Image.new("RGBA", crop.size)
    source_pixels = crop.load()
    target_pixels = rgba.load()
    for y in range(crop.height):
        for x in range(crop.width):
            red, green, blue = source_pixels[x, y]
            if x < 9 and y < 58:
                alpha = 0  # The numbered badge grazes the top-left of the first crop.
            else:
                whiteness = min(red, green, blue)
                alpha = 0 if whiteness > 246 else 255 if whiteness < 232 else round((246 - whiteness) / 14 * 255)
            target_pixels[x, y] = (red, green, blue, alpha)
    rgba.save(OUTPUT / f"tree-{row}.png")


def shadow_art(row: int, option: int, top: int, left: int) -> None:
    # Keep a safe margin inside each colored worksheet tile; white dividers stay out.
    crop = SOURCE.crop((left + 21, top + 7, left + 215, min(top + 195, SOURCE.height)))
    background = SOURCE.getpixel((left + 31, top + 24))
    rgba = Image.new("RGBA", crop.size)
    source_pixels = crop.load()
    target_pixels = rgba.load()
    direction = tuple(255 - channel for channel in background)
    denominator = sum(channel * channel for channel in direction)
    for y in range(crop.height):
        for x in range(crop.width):
            pixel = source_pixels[x, y]
            fraction = sum((pixel[channel] - background[channel]) * direction[channel] for channel in range(3)) / denominator
            alpha = max(0, min(255, round(fraction * 255)))
            if alpha < 24:
                alpha = 0
            target_pixels[x, y] = (255, 255, 255, alpha)
    rgba.save(OUTPUT / f"shadow-{row}-{option}.png")


def main() -> None:
    for row, top in enumerate(ROW_TOPS, 1):
        tree_art(row, top)
        for option, left in enumerate(OPTION_LEFTS, 1):
            shadow_art(row, option, top, left)
    print("Created six tree illustrations and 24 transparent shadow choices")


if __name__ == "__main__":
    main()
