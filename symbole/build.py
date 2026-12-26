# Erzeugt alle App-Symbole aus app-icon.jpg. Aufruf: python3 symbole/build.py (braucht Pillow)
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
Q = Path(__file__).resolve().parent
ROOT = Q.parent
BILD = Image.open(Q / 'app-icon.jpg').convert('RGB')


def symbol(groesse, anteil):
    """Bild auf anteil der Fläche verkleinern und den dunklen Rand ohne sichtbare Kante fortsetzen."""
    n = 1024
    m = round(n * anteil)
    rand = (n - m) // 2
    b = BILD.resize((m, m), Image.LANCZOS)
    if rand:
        # Randpixel nach außen ziehen, weichzeichnen und das Bild mit weicher Kante darüberlegen
        grund = b.transform((n, n), Image.AFFINE, (1, 0, -rand, 0, 1, -rand))
        grund.paste(b.crop((0, 0, m, 1)).resize((m, rand)), (rand, 0))
        grund.paste(b.crop((0, m - 1, m, m)).resize((m, n - rand - m)), (rand, rand + m))
        grund.paste(grund.crop((rand, 0, rand + 1, n)).resize((rand, n)), (0, 0))
        grund.paste(grund.crop((rand + m - 1, 0, rand + m, n)).resize((n - rand - m, n)), (rand + m, 0))
        grund = grund.filter(ImageFilter.GaussianBlur(50))
        k = 44
        maske = Image.new('L', (m, m), 0)
        ImageDraw.Draw(maske).rectangle((k, k, m - k, m - k), fill=255)
        grund.paste(b, (rand, rand), maske.filter(ImageFilter.GaussianBlur(k / 2.5)))
        b = grund
    return b.resize((groesse, groesse), Image.LANCZOS)


def rund(bild, radius):
    n = bild.width
    m = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * 4 * radius, fill=255)
    bild = bild.copy()
    bild.putalpha(m.resize((n, n), Image.LANCZOS))
    return bild


for n in (192, 512):
    rund(symbol(n, 0.94), 0.225).save(ROOT / f'icon-{n}.png')
    symbol(n, 0.8).save(ROOT / f'icon-maskable-{n}.png')  # Android schneidet bis auf den inneren Kreis zu
symbol(180, 0.8).save(ROOT / 'apple-touch-icon.png')  # iPhone zeigt das Symbol stärker herangezoomt
symbol(432, 0.64).save(Q / 'icon-fg.png')  # Android-App: sichtbar sind nur die inneren zwei Drittel
Image.new('RGB', (432, 432), (2, 0, 14)).save(Q / 'icon-bg.png')
rund(symbol(192, 0.86), 0.5).save(Q / 'icon-legacy.png')
