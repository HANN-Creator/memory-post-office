"""Extract illustration-only pieces from the original worksheet body renders.

The app lays these pieces beside native answer fields, rather than shrinking a
whole paper worksheet to phone width.
"""

from pathlib import Path
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "images" / "worksheet-source"
DEST = ROOT / "assets" / "images" / "worksheet-pieces"
PANEL_DEST = ROOT / "assets" / "images" / "worksheet-panels"

# Pixel coordinates are for the 180 dpi, margin-cropped source renders.
BOXES = {
    "20": [(0, 0, 1255, 415)],
    "31": [(20, 40, 595, 580), (620, 35, 1310, 580), (25, 855, 660, 1360), (680, 855, 1310, 1360)],
    "68": [(40, 0, 565, 510), (690, 0, 1238, 510), (0, 760, 580, 1300), (700, 760, 1238, 1300)],
    "7": [(0, 0, 440, 450), (680, 0, 1224, 450), (0, 790, 460, 1250), (680, 790, 1224, 1250)],
    "35": [(0, 0, 600, 390), (780, 0, 1267, 390), (0, 710, 620, 1170), (720, 710, 1267, 1170)],
    "57": [(60, 55, 630, 430), (800, 635, 1210, 1010), (60, 1210, 630, 1600)],
    "72": [(50, 30, 470, 440), (690, 700, 1240, 1050), (70, 1230, 760, 1630)],
    "82": [(15, 0, 330, 240), (15, 310, 330, 570), (15, 670, 330, 960), (15, 1030, 340, 1344)],
    "90": [(20, 10, 670, 660), (15, 790, 670, 1430)],
    "92": [
        (50, 0, 415, 275), (485, 0, 850, 275), (930, 0, 1290, 275),
        (50, 495, 415, 770), (485, 495, 850, 770), (930, 495, 1290, 770),
        (50, 985, 415, 1265), (485, 985, 850, 1265), (930, 985, 1290, 1265),
    ],
    "59": [(30, 0, 720, 900), (30, 965, 730, 1570)],
    "42": [(30, 70, 615, 475), (30, 640, 615, 1040), (30, 1210, 615, 1610)],
    "85": [(40, 20, 1270, 1280)],
    "43": [(0, 0, 1364, 730)],
    "56": [(0, 0, 1316, 460)],
    "86": [(230, 650, 1200, 1175)],
}

# Repeated problems become individual large cards in the app.
PANEL_BOXES = {
    "15": [(0, 0, 1400, 400), (0, 400, 1400, 800), (0, 800, 1400, 1200), (0, 1200, 1400, 1686)],
    "18": [(0, 0, 655, 765), (655, 0, 1314, 765), (0, 765, 655, 1530), (655, 765, 1314, 1530)],
    "27": [(0, i * 260, 1400, min((i + 1) * 260, 1563)) for i in range(6)],
    "32": [(0, 0, 640, 835), (640, 0, 1281, 835), (0, 835, 640, 1669), (640, 835, 1281, 1669)],
    "33": [(0, 0, 1129, 545), (0, 545, 1129, 1090), (0, 1090, 1129, 1635)],
    "44": [(0, i * 280, 1376, min((i + 1) * 280, 1684)) for i in range(6)],
    "64": [(0, i * 305, 1314, min((i + 1) * 305, 1524)) for i in range(5)],
    "75": [(0, 0, 1354, 758), (0, 758, 1354, 1516)],
    "79": [(0, 0, 640, 835), (640, 0, 1281, 835), (0, 835, 640, 1669), (640, 835, 1281, 1669)],
    "80": [(0, 0, 1129, 545), (0, 545, 1129, 1090), (0, 1090, 1129, 1635)],
    "89": [(0, 0, 1220, 830), (0, 830, 1220, 1665)],
    "97": [(0, i * 334, 1254, min((i + 1) * 334, 1672)) for i in range(5)],
    "98": [(0, 0, 1220, 795), (0, 795, 1220, 1590)],
}


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    PANEL_DEST.mkdir(parents=True, exist_ok=True)
    for number, boxes in BOXES.items():
        with Image.open(SOURCE / f"{number}.jpg") as source:
            for index, box in enumerate(boxes, start=1):
                crop = source.crop(box).convert("RGB")
                crop.save(DEST / f"{number}-{index}.jpg", quality=92, subsampling=0)
    for number, boxes in PANEL_BOXES.items():
        with Image.open(SOURCE / f"{number}.jpg") as source:
            for index, box in enumerate(boxes, start=1):
                crop = source.crop(box).convert("RGB")
                crop.save(PANEL_DEST / f"{number}-{index}.jpg", quality=92, subsampling=0)
    print(f"Wrote {sum(map(len, BOXES.values()))} illustrations and {sum(map(len, PANEL_BOXES.values()))} activity panels")


if __name__ == "__main__":
    main()
