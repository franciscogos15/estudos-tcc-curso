"""Ícone do app: o § da Besley, preto no amarelo do marca-texto.

Uso: pip install fonttools brotli cairocffi pillow && python scripts/make_icons.py
O nome do arquivo é novo de propósito: o iPhone guarda o ícone antigo pelo endereço.
"""
from pathlib import Path

import cairocffi as cairo
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
YELLOW = (0xFF / 255, 0xE8 / 255, 0x38 / 255)

font = instantiateVariableFont(TTFont(ROOT / 'src/assets/besley.woff2'), {'wght': 900})
glyphs = font.getGlyphSet()
name = font.getBestCmap()[ord('§')]
bounds = BoundsPen(glyphs)
glyphs[name].draw(bounds)
x0, y0, x1, y1 = bounds.bounds
pen = DecomposingRecordingPen(glyphs)
glyphs[name].draw(pen)


def draw(size: int, share: float) -> cairo.ImageSurface:
    """`share` é a altura do § em relação ao quadrado."""
    surface = cairo.ImageSurface(cairo.FORMAT_RGB24, size, size)
    ctx = cairo.Context(surface)
    ctx.set_source_rgb(*YELLOW)
    ctx.paint()
    scale = size * share / (y1 - y0)
    ctx.translate(size / 2 - (x0 + x1) / 2 * scale, size / 2 + (y0 + y1) / 2 * scale)
    ctx.scale(scale, -scale)
    at = (0.0, 0.0)
    for op, points in pen.value:
        if op == 'moveTo':
            at = points[0]
            ctx.move_to(*at)
        elif op == 'lineTo':
            at = points[0]
            ctx.line_to(*at)
        elif op == 'curveTo':
            ctx.curve_to(*points[0], *points[1], *points[2])
            at = points[2]
        elif op == 'qCurveTo':
            # TrueType: pontos de controle seguidos têm um ponto da curva no meio deles
            *controls, end = points
            for index, control in enumerate(controls):
                last = index == len(controls) - 1
                to = end if last else tuple((a + b) / 2 for a, b in zip(control, controls[index + 1]))
                c1 = tuple(a + 2 / 3 * (c - a) for a, c in zip(at, control))
                c2 = tuple(b + 2 / 3 * (c - b) for b, c in zip(to, control))
                ctx.curve_to(*c1, *c2, *to)
                at = to
        elif op in ('closePath', 'endPath'):
            ctx.close_path()
    ctx.set_source_rgb(0, 0, 0)
    ctx.fill()
    return surface


def main() -> None:
    out = ROOT / 'public'
    for size in (32, 180, 192, 512):
        draw(size, 0.7 if size > 32 else 0.86).write_to_png(str(out / f'paragrafo-{size}.png'))
    # no Android o sistema corta as bordas: o § fica dentro do círculo seguro
    draw(512, 0.54).write_to_png(str(out / 'paragrafo-mask-512.png'))


main()
