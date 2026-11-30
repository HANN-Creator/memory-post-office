from pathlib import Path
import re

import pypdfium2 as pdfium
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(r"C:\Users\jhlov\AppData\Local\Temp")
OUT = Path(__file__).resolve().parents[1] / "tmp" / "worksheet-rebuild"
OUT.mkdir(parents=True, exist_ok=True)
catalog = (Path(__file__).resolve().parents[1] / "src" / "data" / "worksheetCatalog.ts").read_text(encoding="utf-8")
NUMBERS = re.findall(r"\{ sourceNumber: '([^']+)'", catalog)

for batch in range(0, len(NUMBERS), 12):
    canvas = Image.new("RGB", (1600, 3 * 480), "#f5f1e8")
    draw = ImageDraw.Draw(canvas)
    for n, number in enumerate(NUMBERS[batch:batch + 12]):
        candidates = [p for p in ROOT.glob("*.pdf") if re.match(rf"^{re.escape(number)}(?:-|\.)", p.name)]
        if not candidates:
            print(number, "MISSING")
            continue
        path = candidates[0]
        document = pdfium.PdfDocument(str(path))
        print(number, path.name, len(document))
        page = document[0]
        text = page.get_textpage().get_text_range()
        (OUT / f"{number}.txt").write_text(text, encoding="utf-8")
        image = page.render(scale=1.2).to_pil().convert("RGB")
        image.thumbnail((360, 436))
        col = n % 4
        row = n // 4
        x, y = col * 400, row * 480
        draw.text((x + 12, y + 6), f"{number}  {path.name}", fill="black")
        canvas.paste(image, (x + (400-image.width)//2, y+33))
    canvas.save(OUT / f"remaining-{batch // 12 + 1}.jpg", quality=90)
