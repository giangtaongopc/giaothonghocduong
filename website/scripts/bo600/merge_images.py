# Câu 362 của bộ 600 câu có 2 hình (biển 1, biển 2) → ghép 1 hình kèm chữ như PDF gốc (trang 90). Cần Pillow.
#   python -I -X utf8 scripts/bo600/merge_images.py "../Doc/Bộ đề/img"
import sys
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]
a, b = Image.open(d + "/c362_1.png").convert("RGB"), Image.open(d + "/c362_2.png").convert("RGB")
h = max(a.height, b.height); pad = 40; label = 44
W = a.width + b.width + pad * 3; H = h + label + pad * 2
out = Image.new("RGB", (W, H), "white")
out.paste(a, (pad, pad + (h - a.height) // 2)); out.paste(b, (pad * 2 + a.width, pad + (h - b.height) // 2))
font = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 26)
dr = ImageDraw.Draw(out)
for text, x0, w in (("Biển 1", pad, a.width), ("Biển 2", pad * 2 + a.width, b.width)):
    tw = dr.textlength(text, font=font); dr.text((x0 + (w - tw) / 2, pad + h + 8), text, fill="black", font=font)
out.save(d + "/c362_ghep.png")
print(out.size)
