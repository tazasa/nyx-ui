import io, os, struct
from PIL import Image, ImageDraw


def draw(size, over=8):
    n = size * over
    k = n / 100
    a, b, c = (255, 122, 82), (255, 96, 111), (255, 70, 140)
    shade = Image.new("RGB", (256, 256))
    dots = shade.load()
    for y in range(256):
        for x in range(256):
            t = (x + y) / 510
            p, q, u = (a, b, t * 2) if t < .5 else (b, c, t * 2 - 1)
            dots[x, y] = tuple(round(p[i] + (q[i] - p[i]) * u) for i in range(3))
    image = shade.resize((n, n), Image.BICUBIC).convert("RGBA")
    mask = Image.new("L", (n, n), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, n - 1, n - 1), 28 * k, fill=255)
    image.putalpha(mask)
    pen = ImageDraw.Draw(image)
    small = size < 32
    thick = (14.5 if small else 12.5) * k
    low, high = (30, 70) if small else (33.5, 66.5)
    points = [(x * k, y * k) for x, y in [(low, high), (low, low), (high, high), (high, low)]]
    pen.line(points, fill="white", width=round(thick))
    for x, y in points:
        pen.ellipse((x - thick / 2, y - thick / 2, x + thick / 2, y + thick / 2), fill="white")
    if not small:
        corners = [(83, 8), (93, 18.5), (83, 29), (73, 18.5)]
        middle = [(84.2, 17.3), (84.2, 19.7), (81.8, 19.7), (81.8, 17.3)]
        star = []
        for i in range(4):
            p, q, r = corners[i], middle[i], corners[(i + 1) % 4]
            star += [((1 - t) ** 2 * p[0] + 2 * (1 - t) * t * q[0] + t * t * r[0], (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * q[1] + t * t * r[1]) for t in [j / 24 for j in range(25)]]
        pen.polygon([(x * k, y * k) for x, y in star], fill="white")
    return image.resize((size, size), Image.LANCZOS)


def entry(image):
    size = image.width
    if size >= 256:
        out = io.BytesIO()
        image.save(out, "PNG", optimize=True)
        return out.getvalue()
    pixels = image.transpose(Image.FLIP_TOP_BOTTOM).tobytes("raw", "BGRA")
    row = (size + 31) // 32 * 4
    alpha = image.getchannel("A").transpose(Image.FLIP_TOP_BOTTOM).load()
    mask = bytearray(row * size)
    for y in range(size):
        for x in range(size):
            if alpha[x, y] < 8:
                mask[y * row + x // 8] |= 128 >> (x % 8)
    return struct.pack("<IiiHHIIiiII", 40, size, size * 2, 1, 32, 0, len(pixels) + len(mask), 0, 0, 0, 0) + pixels + bytes(mask)


def icon(path, sizes=(16, 20, 24, 28, 32, 40, 48, 64, 96, 128, 256)):
    parts = [entry(draw(size)) for size in sizes]
    at = 6 + 16 * len(sizes)
    head = struct.pack("<HHH", 0, 1, len(sizes))
    for size, part in zip(sizes, parts):
        head += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(part), at)
        at += len(part)
    with open(path, "wb") as file:
        file.write(head + b"".join(parts))


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    icon(os.path.join(here, "nyx.ico"))
    draw(192).save(os.path.join(here, "nyx.png"), optimize=True)
