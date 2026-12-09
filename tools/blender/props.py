"""Low-poly game objects and furniture of the manor, written to public/models/props.

Run `npm run models`, or add `-- name name` after the Blender command to rebuild a few.
Needs lpm.py from the Blender Low Poly Modelling skill: set LPM_DIR if it is not in ~/.claude/skills.
Units are map cells, Z up, front on -Y; each model is centred on its cell and stands on z = 0."""
import math
import os
import sys

sys.path.insert(0, os.environ.get("LPM_DIR", os.path.expanduser("~/.claude/skills/blender-lpm-skill/scripts")))
import bpy  # noqa: E402
import lpm  # noqa: E402

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "public", "models", "props")

P = lpm.Palette([
    ("wood", "#a56d40", 0.0, 0.8), ("wood_dark", "#6e442a", 0.0, 0.8), ("wood_light", "#b98656", 0.0, 0.8),
    ("red", "#9c2630", 0.0, 0.9), ("red_dark", "#6e1620", 0.0, 0.9), ("green", "#2f6b4a", 0.0, 0.9), ("blue", "#2f4f8f", 0.0, 0.9),
    ("cream", "#eadfc6", 0.0, 0.9), ("white", "#f4f4f0", 0.0, 0.5), ("black", "#1d1b22", 0.0, 0.4),
    ("gold", "#e8b93f", 0.15, 0.4), ("brass", "#c99b45", 0.15, 0.35), ("copper", "#c9784a", 0.15, 0.4),
    ("steel", "#b4bbc5", 0.15, 0.35), ("iron", "#62646e", 0.1, 0.5), ("stone", "#b9b2a4", 0.0, 0.9), ("stone_dark", "#8c8678", 0.0, 0.9),
    ("leaf", "#4f9a46", 0.0, 0.8), ("pot", "#c26238", 0.0, 0.8), ("flame", "#ffc24a", 0.0, 0.5, 1.5), ("glass", "#bfe6f2", 0.0, 0.2),
    ("sky", "#8fc4e8", 0.0, 0.9), ("skin", "#e8bd95", 0.0, 0.8), ("night", "#252a4a", 0.0, 0.9),
])


def box(x, y, z, sx, sy, sz, color, **kw):
    return lpm.box("box", (sx, sy, sz), at=(x, y, z), color=P[color], **kw)


def cyl(x, y, z, r, h, color, sides=10, top=None):
    return lpm.prism("cyl", sides, r, h, at=(x, y, z), color=P[color], radius_top=top)


def corners(w, d):
    return [(sx * w / 2, sy * d / 2) for sx in (-1, 1) for sy in (-1, 1)]


def table(w, d, h=0.5, top="wood", cloth=None):
    parts = [box(0, 0, h, w, d, 0.07, top)]
    parts += [box(x, y, 0, 0.08, 0.08, h + 0.01, "wood_dark") for x, y in corners(w - 0.16, d - 0.16)]
    if cloth:
        parts.append(box(0, 0, h + 0.065, w * 0.55, d + 0.03, 0.015, cloth))
    return parts


def candle(x, y, z):
    return [cyl(x, y, z, 0.025, 0.1, "cream", 6), cyl(x, y, z + 0.098, 0.022, 0.06, "flame", 5, top=0.002)]


def dining_table():
    parts = table(1.9, 0.85, cloth="red")
    for x in (-0.6, 0, 0.6):
        parts += [cyl(x, -0.24, 0.57, 0.11, 0.015, "white"), cyl(x, 0.24, 0.57, 0.11, 0.015, "white")]
    return parts + [cyl(0.3, 0, 0.58, 0.07, 0.04, "gold")] + candle(0.3, 0, 0.61) + candle(-0.3, 0, 0.58)


def chair():
    parts = [box(0, 0, 0.28, 0.42, 0.42, 0.06, "wood"), box(0, 0, 0.335, 0.36, 0.36, 0.03, "red")]
    parts += [box(x, y, 0, 0.055, 0.055, 0.29, "wood_dark") for x, y in corners(0.34, 0.34)]
    parts += [box(x, 0.18, 0.33, 0.055, 0.055, 0.46, "wood_dark") for x in (-0.17, 0.17)]
    return parts + [box(0, 0.18, 0.56, 0.38, 0.045, 0.2, "wood")]


def armchair(width=0.7, color="green"):
    parts = [box(0, 0, 0.06, width, 0.62, 0.22, color), box(0, 0.25, 0.27, width, 0.14, 0.45, color),
             box(0, -0.06, 0.275, width - 0.2, 0.46, 0.08, "cream")]
    parts += [box(x * (width / 2 - 0.06), -0.03, 0.27, 0.14, 0.54, 0.2, color) for x in (-1, 1)]
    return parts + [box(x, y, 0, 0.07, 0.07, 0.07, "wood_dark") for x, y in corners(width - 0.1, 0.5)]


def bookshelf():
    parts = [box(0, 0.16, 0, 0.96, 0.05, 1.15, "wood_dark")]
    parts += [box(x, 0.02, 0, 0.06, 0.32, 1.15, "wood") for x in (-0.47, 0.47)]
    for level, z in enumerate((0.04, 0.4, 0.76)):
        parts.append(box(0, 0.02, z - 0.04, 0.9, 0.3, 0.045, "wood"))
        x = -0.4
        for k in range(10):
            width = 0.055 + 0.02 * ((k + level) % 3)
            if x + width > 0.4:
                break
            parts.append(box(x + width / 2, 0.02, z, width, 0.22, 0.22 + 0.025 * ((k * 5 + level) % 3), ("red", "blue", "green", "cream", "gold")[(k + 2 * level) % 5]))
            x += width + 0.012
    return parts + [box(0, 0.02, 1.12, 1.0, 0.36, 0.06, "wood")]


def desk():
    parts = [box(0, 0, 0.5, 0.95, 0.6, 0.07, "wood"), box(-0.32, 0, 0, 0.26, 0.52, 0.5, "wood_dark"), box(0.4, 0, 0, 0.07, 0.52, 0.5, "wood_dark")]
    parts += [box(-0.32, -0.265, z, 0.18, 0.015, 0.025, "gold") for z in (0.18, 0.38)]
    return parts + [box(0.08, -0.05, 0.568, 0.34, 0.24, 0.012, "cream"), cyl(0.34, 0.14, 0.568, 0.05, 0.06, "black", 8), *candle(-0.34, 0.12, 0.568)]


def painting(sky, ground, motif):
    parts = [box(0, 0, 0, 0.74, 0.05, 0.52, "gold"), box(0, -0.028, 0.06, 0.62, 0.012, 0.4, sky), box(0, -0.036, 0.06, 0.62, 0.012, 0.15, ground)]
    if motif == "portrait":
        return parts + [box(0, -0.044, 0.08, 0.26, 0.012, 0.16, "red"), box(0, -0.052, 0.23, 0.17, 0.012, 0.18, "skin"),
                        box(0, -0.06, 0.31, 0.2, 0.012, 0.035, "black")]
    return parts + [cyl(0.16, -0.04, 0.34, 0.01, 0.01, "gold"), box(0.17, -0.044, 0.31, 0.1, 0.012, 0.1, "flame"),
                    box(-0.12, -0.046, 0.19, 0.22, 0.012, 0.13, "leaf", taper=(0.25, 1.0))]


def plant():
    parts = [cyl(0, 0, 0, 0.14, 0.26, "pot", 8, top=0.2), cyl(0, 0, 0.25, 0.17, 0.02, "wood_dark", 8)]
    for k in range(7):
        angle = k * math.tau / 7
        x, y = math.cos(angle) * 0.13, math.sin(angle) * 0.13
        parts.append(cyl(x, y, 0.28 + 0.07 * (k % 3), 0.12, 0.34, "leaf", 5, top=0.01))
    return parts + [cyl(0, 0, 0.4, 0.13, 0.48, "leaf", 6, top=0.01)]


def candelabra():
    parts = [cyl(0, 0, 0, 0.17, 0.05, "brass"), cyl(0, 0, 0.04, 0.03, 0.85, "brass", 6), box(0, 0, 0.8, 0.44, 0.035, 0.035, "brass")]
    for x, z in ((-0.2, 0.83), (0, 0.89), (0.2, 0.83)):
        parts += [cyl(x, 0, z, 0.05, 0.03, "brass", 8), *candle(x, 0, z + 0.028)]
    return parts


def rug(w, d, color):
    return [box(0, 0, 0, w, d, 0.012, "gold"), box(0, 0, 0.006, w - 0.16, d - 0.16, 0.012, color),
            box(0, 0, 0.012, w * 0.35, d * 0.35, 0.012, "cream")]


def fireplace():
    parts = [box(x, 0.05, 0, 0.26, 0.4, 0.62, "stone") for x in (-0.6, 0.6)]
    parts += [box(0, 0.2, 0, 0.98, 0.1, 0.62, "black"), box(0, 0.02, 0.6, 1.6, 0.5, 0.12, "stone_dark"), box(0, 0.12, 0.71, 1.1, 0.3, 0.45, "stone")]
    parts += [box(x, -0.02, 0, 0.55, 0.1, 0.09, "wood_dark") for x in (-0.12, 0.18)]
    parts += [cyl(x, -0.02, 0.08, 0.09, h, "flame", 5, top=0.01) for x, h in ((-0.18, 0.22), (0.0, 0.32), (0.17, 0.2))]
    return parts + candle(-0.6, -0.05, 0.715) + candle(0.6, -0.05, 0.715)


def piano():
    parts = [box(0, 0.18, 0.4, 1.3, 0.9, 0.22, "black"), box(0, 0.62, 0.4, 0.8, 0.3, 0.215, "black"), box(0, -0.34, 0.4, 1.3, 0.18, 0.1, "black")]
    parts += [box(0, -0.35, 0.495, 1.16, 0.13, 0.025, "white")]
    parts += [box(-0.5 + k * 0.125, -0.31, 0.515, 0.05, 0.07, 0.02, "black") for k in range(9)]
    parts += [box(x, y, 0, 0.09, 0.09, 0.41, "black") for x, y in ((-0.56, -0.3), (0.56, -0.3), (0, 0.66))]
    return parts + [box(0, -0.2, 0.6, 0.5, 0.03, 0.24, "black"), box(0, -0.22, 0.66, 0.38, 0.015, 0.16, "cream"), *candle(0.5, 0.1, 0.62)]


def counter():
    parts = [box(0, 0.05, 0, 0.98, 0.62, 0.5, "wood_light"), box(0, 0.03, 0.49, 1.0, 0.7, 0.07, "stone")]
    parts += [box(x, -0.265, 0.06, 0.4, 0.015, 0.38, "wood") for x in (-0.23, 0.23)]
    parts += [box(x, -0.28, 0.34, 0.03, 0.02, 0.08, "brass") for x in (-0.07, 0.07)]
    return parts + [cyl(-0.22, 0.05, 0.555, 0.15, 0.14, "copper"), cyl(0.2, 0.12, 0.555, 0.09, 0.22, "white", 8), box(0.26, -0.14, 0.555, 0.26, 0.2, 0.025, "wood_dark")]


def stove():
    parts = [box(0, 0.05, 0, 0.9, 0.65, 0.52, "iron"), box(0, 0.05, 0.51, 0.96, 0.7, 0.05, "black"), box(0, -0.285, 0.1, 0.5, 0.02, 0.26, "black"),
             box(0, -0.3, 0.14, 0.38, 0.015, 0.14, "flame"), box(0, -0.31, 0.37, 0.56, 0.03, 0.025, "brass")]
    parts += [cyl(x, 0.05, 0.558, 0.14, 0.012, "iron") for x in (-0.22, 0.22)]
    return parts + [cyl(-0.22, 0.05, 0.565, 0.13, 0.18, "copper"), cyl(0.3, 0.3, 0.55, 0.08, 0.65, "iron", 8)]


def barrel():
    parts = [lpm.lathe("barrel", [(0.0, 0.0), (0.24, 0.0), (0.3, 0.2), (0.3, 0.42), (0.24, 0.62), (0.0, 0.62)], 10, color=P["wood"])]
    return parts + [cyl(0, 0, z, 0.295, 0.035, "iron") for z in (0.1, 0.49)]


def boiler():
    parts = [cyl(0, 0, 0.12, 0.55, 0.8, "copper", 12), cyl(0, 0, 0.91, 0.55, 0.18, "copper", 12, top=0.2), cyl(0, 0, 1.08, 0.12, 0.3, "iron", 8)]
    parts += [cyl(0, 0, z, 0.57, 0.05, "brass", 12) for z in (0.22, 0.78)]
    parts += [box(x, y, 0, 0.12, 0.12, 0.14, "iron") for x, y in corners(0.6, 0.6)]
    return parts + [box(0, -0.54, 0.24, 0.34, 0.06, 0.28, "iron"), box(0, -0.575, 0.29, 0.22, 0.02, 0.14, "flame"),
                    box(0, -0.55, 0.62, 0.2, 0.04, 0.12, "white"), box(0.02, -0.575, 0.66, 0.1, 0.012, 0.02, "red")]


def pew():
    parts = [box(0, 0, 0.26, 1.5, 0.38, 0.07, "wood"), box(0, 0.18, 0.32, 1.5, 0.06, 0.4, "wood")]
    return parts + [box(x, 0.02, 0, 0.08, 0.44, 0.5, "wood_dark") for x in (-0.74, 0.74)]


def altar():
    parts = [box(0, 0, 0, 1.2, 0.55, 0.6, "stone"), box(0, 0, 0.59, 1.36, 0.66, 0.07, "white"), box(0, -0.29, 0.12, 0.3, 0.04, 0.5, "red")]
    parts += [box(0, 0.12, 0.655, 0.06, 0.05, 0.42, "gold"), box(0, 0.12, 0.92, 0.26, 0.045, 0.06, "gold")]
    return parts + candle(-0.48, 0.05, 0.655) + candle(0.48, 0.05, 0.655)


def bust():
    return [box(0, 0, 0, 0.36, 0.36, 0.08, "stone_dark"), cyl(0, 0, 0.07, 0.12, 0.5, "stone", 8), box(0, 0, 0.56, 0.34, 0.34, 0.06, "stone_dark"),
            box(0, 0, 0.61, 0.32, 0.18, 0.16, "white", taper=(0.6, 0.9)), box(0, 0, 0.76, 0.17, 0.18, 0.2, "white"), box(0, -0.1, 0.83, 0.04, 0.04, 0.05, "white")]


def clock():
    return [box(0, 0, 0, 0.42, 0.28, 0.12, "wood_dark"), box(0, 0, 0.11, 0.32, 0.22, 0.72, "wood"), box(0, -0.115, 0.2, 0.18, 0.012, 0.5, "glass"),
            box(0, -0.125, 0.24, 0.03, 0.012, 0.32, "brass"), cyl(0, -0.125, 0.2, 0.06, 0.1, "gold", 8), box(0, 0, 0.82, 0.46, 0.3, 0.38, "wood_dark"),
            box(0, -0.152, 0.87, 0.3, 0.012, 0.28, "white"), box(0, -0.162, 1.0, 0.025, 0.01, 0.12, "black"), box(0.04, -0.162, 1.0, 0.09, 0.01, 0.022, "black"),
            box(0, 0, 1.19, 0.5, 0.32, 0.07, "wood")]


def bell():
    """The emergency bell of the ballroom, on its pedestal."""
    parts = [cyl(0, 0, 0, 0.55, 0.1, "wood_dark", 12), cyl(0, 0, 0.09, 0.42, 0.14, "wood", 12), cyl(0, 0, 0.22, 0.44, 0.03, "gold", 12)]
    parts += [box(x, 0, 0.23, 0.08, 0.08, 0.8, "wood_dark") for x in (-0.32, 0.32)]
    parts += [box(0, 0, 1.0, 0.78, 0.1, 0.09, "wood")]
    parts.append(lpm.lathe("bell", [(0.0, 0.0), (0.27, 0.0), (0.23, 0.07), (0.18, 0.22), (0.14, 0.36), (0.05, 0.42), (0.0, 0.42)], 12, at=(0, 0, 0.56), color=P["gold"]))
    return parts + [cyl(0, 0, 0.5, 0.05, 0.08, "iron", 6), cyl(0, 0, 0.97, 0.03, 0.05, "iron", 6)]


def vent():
    """A trapdoor to the secret passages, flush with the floor."""
    parts = [box(0, 0, 0, 0.9, 0.9, 0.03, "iron"), box(0, 0, 0.012, 0.76, 0.76, 0.025, "black")]
    parts += [box(0, y, 0.025, 0.76, 0.07, 0.025, "steel") for y in (-0.26, -0.09, 0.09, 0.26)]
    return parts + [box(x, y, 0.02, 0.06, 0.06, 0.035, "brass") for x, y in corners(0.8, 0.8)]


def wire_box():
    parts = [box(0, 0.1, 0, 0.12, 0.12, 0.45, "iron"), box(0, 0.08, 0.4, 0.62, 0.2, 0.5, "steel"), box(0, -0.025, 0.45, 0.5, 0.02, 0.4, "black")]
    parts += [box(0, -0.042, 0.5 + 0.09 * k, 0.4, 0.015, 0.035, color) for k, color in enumerate(("red", "blue", "flame", "leaf"))]
    return parts


def card_reader():
    return [box(0, 0, 0, 0.45, 0.35, 0.62, "wood_dark"), box(0, 0, 0.61, 0.52, 0.42, 0.06, "wood"), box(0, 0.02, 0.665, 0.3, 0.2, 0.11, "brass"),
            box(0, 0.02, 0.772, 0.24, 0.03, 0.012, "black"), box(0.02, 0.02, 0.775, 0.17, 0.014, 0.13, "cream"), box(-0.09, -0.09, 0.772, 0.04, 0.02, 0.012, "leaf")]


def safe():
    parts = [box(0, 0, 0.06, 0.66, 0.52, 0.66, "iron"), box(0, -0.265, 0.12, 0.52, 0.03, 0.54, "steel"), box(0.15, -0.29, 0.42, 0.14, 0.025, 0.14, "brass"),
             box(-0.13, -0.29, 0.34, 0.04, 0.04, 0.2, "brass")]
    return parts + [box(x, y, 0, 0.1, 0.1, 0.07, "black") for x, y in corners(0.54, 0.4)]


def butterflies():
    parts = table(0.6, 0.6, 0.42) + [box(0, 0, 0.485, 0.46, 0.46, 0.03, "brass")]
    parts += [box(x, y, 0.5, 0.025, 0.025, 0.46, "brass") for x, y in corners(0.42, 0.42)]
    parts.append(cyl(0, 0, 0.95, 0.31, 0.18, "brass", 4, top=0.02))
    for x, y, z, color in ((-0.08, -0.06, 0.62, "blue"), (0.09, 0.03, 0.76, "flame"), (-0.02, 0.1, 0.85, "red")):
        parts += [box(x - 0.045, y, z, 0.07, 0.015, 0.06, color), box(x + 0.045, y, z, 0.07, 0.015, 0.06, color), box(x, y, z - 0.01, 0.015, 0.02, 0.08, "black")]
    return parts


def gramophone():
    parts = table(0.6, 0.55, 0.42) + [box(0, 0, 0.485, 0.4, 0.4, 0.14, "wood_dark"), cyl(0, 0, 0.62, 0.17, 0.02, "black", 12), cyl(0, 0, 0.636, 0.05, 0.012, "red", 8)]
    horn = lpm.lathe("horn", [(0.0, 0.0), (0.035, 0.0), (0.06, 0.18), (0.12, 0.3), (0.24, 0.38), (0.2, 0.38), (0.0, 0.24)], 10, color=P["brass"])
    lpm.rotate(horn, 35, "X")
    lpm.move(horn, 0.12, 0.1, 0.66)
    return parts + [horn]


def tray_table():
    parts = table(0.75, 0.55, 0.5, cloth="white") + [box(0, 0, 0.58, 0.56, 0.38, 0.025, "steel"), cyl(-0.14, 0, 0.6, 0.12, 0.11, "steel", 10, top=0.02),
                                                     cyl(-0.14, 0, 0.7, 0.025, 0.03, "gold", 6)]
    return parts + [cyl(x, y, 0.6, 0.04, 0.11, "glass", 6, top=0.05) for x, y in ((0.1, -0.07), (0.18, 0.08))]


def mouse_hole():
    parts = [box(0, 0.25, 0, 0.8, 0.14, 0.5, "wood_dark"), box(0, 0.17, 0, 0.84, 0.04, 0.1, "wood"), box(0, 0.165, 0.46, 0.84, 0.05, 0.05, "wood")]
    parts += [box(0, 0.17, 0.1, 0.2, 0.03, 0.16, "black"), cyl(0, 0.17, 0.2, 0.1, 0.03, "black", 8)]
    parts += [box(-0.2, -0.12, 0, 0.26, 0.14, 0.03, "wood_light"), box(-0.2, -0.12, 0.03, 0.2, 0.02, 0.02, "steel"), box(-0.29, -0.12, 0.03, 0.02, 0.12, 0.02, "steel")]
    return parts + [cyl(0.2, -0.1, 0, 0.09, 0.08, "flame", 3)]


def cloche_table():
    parts = table(0.75, 0.6, 0.5, cloth="white")
    for x in (-0.22, 0, 0.22):
        parts += [cyl(x, 0, 0.57, 0.1, 0.015, "steel", 10), cyl(x, 0, 0.585, 0.09, 0.1, "steel", 10, top=0.02), cyl(x, 0, 0.685, 0.02, 0.025, "gold", 6)]
    return parts


def champagne_tower():
    parts = table(0.7, 0.6, 0.5, cloth="white")
    levels = (((-0.16, -0.08), (0, -0.08), (0.16, -0.08), (-0.08, 0.08), (0.08, 0.08)), ((-0.08, 0), (0.08, 0)), ((0, 0),))
    for level, glasses in enumerate(levels):
        z = 0.58 + level * 0.13
        for x, y in glasses:
            parts += [cyl(x, y, z, 0.035, 0.01, "glass", 6), cyl(x, y, z + 0.01, 0.008, 0.06, "glass", 4), cyl(x, y, z + 0.07, 0.025, 0.04, "gold", 6, top=0.06)]
    return parts + [cyl(0.24, 0.12, 0.58, 0.045, 0.2, "green", 8), cyl(0.24, 0.12, 0.78, 0.018, 0.08, "gold", 6)]


def mask_stand():
    parts = [cyl(0, 0, 0, 0.18, 0.04, "wood_dark", 8), cyl(0, 0, 0.04, 0.03, 0.62, "brass", 6), box(0, 0, 0.62, 0.62, 0.04, 0.04, "brass")]
    for x, color in ((-0.22, "red"), (0, "blue"), (0.22, "green")):
        parts += [box(x, -0.03, 0.66, 0.18, 0.03, 0.08, color), box(x - 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, "black"), box(x + 0.045, -0.05, 0.69, 0.04, 0.01, 0.025, "black"),
                  box(x, -0.03, 0.74, 0.02, 0.02, 0.05, "gold")]
    return parts


def fuse_box():
    parts = [box(0, 0.12, 0, 0.14, 0.12, 0.5, "iron"), box(0, 0.08, 0.42, 0.66, 0.22, 0.56, "iron"), box(0, -0.04, 0.47, 0.54, 0.025, 0.46, "stone_dark")]
    parts += [box(-0.18 + 0.12 * k, -0.065, 0.6, 0.06, 0.04, 0.17, "black") for k in range(4)]
    parts += [box(-0.18 + 0.12 * k, -0.09, 0.7, 0.045, 0.035, 0.05, "red") for k in range(4)]
    return parts + [box(0, -0.06, 0.84, 0.16, 0.02, 0.06, "flame")]


def valve():
    parts = [cyl(0, 0.12, 0, 0.11, 0.8, "copper", 8), cyl(0, 0.12, 0.2, 0.14, 0.06, "brass", 8), box(0, -0.04, 0.55, 0.08, 0.24, 0.08, "iron")]
    wheel = lpm.lathe("wheel", [(0.2, 0.0), (0.27, 0.0), (0.27, 0.05), (0.2, 0.05), (0.2, 0.0)], 10, color=P["red"])
    spokes = [box(0, 0, 0.012, 0.44, 0.04, 0.025, "red"), box(0, 0, 0.012, 0.04, 0.44, 0.025, "red"), cyl(0, 0, 0, 0.06, 0.07, "gold", 8)]
    for part in [wheel, *spokes]:
        lpm.rotate(part, 90, "X")
        lpm.move(part, 0, -0.16, 0.59)
    return parts + [wheel, *spokes]


def bed():
    parts = [box(0, 0, 0.1, 1.9, 0.9, 0.12, "wood")]
    parts += [box(x, y, 0, 0.09, 0.09, 0.16, "wood_dark") for x, y in corners(1.8, 0.8)]
    parts += [box(0, 0, 0.22, 1.8, 0.8, 0.14, "cream")]
    parts += [box(0.22, 0, 0.36, 1.35, 0.84, 0.05, "red"), box(-0.58, 0, 0.36, 0.3, 0.7, 0.07, "white")]
    return parts + [box(-0.93, 0, 0.1, 0.07, 0.94, 0.62, "wood_dark"), box(0.93, 0, 0.1, 0.05, 0.94, 0.3, "wood_dark")]


MODELS = {
    "bed": bed,
    "bell": bell, "vent": vent, "wire-box": wire_box, "card-reader": card_reader, "safe": safe, "butterflies": butterflies,
    "gramophone": gramophone, "tray-table": tray_table, "mouse-hole": mouse_hole, "cloche-table": cloche_table, "champagne-tower": champagne_tower, "mask-stand": mask_stand, "fuse-box": fuse_box, "valve": valve,
    "dining-table": dining_table, "table": lambda: table(0.85, 0.85) + candle(0, 0, 0.57), "chair": chair,
    "armchair": armchair, "sofa": lambda: armchair(1.5, "red"), "bookshelf": bookshelf, "desk": desk,
    "painting-portrait": lambda: painting("night", "wood_dark", "portrait"), "painting-landscape": lambda: painting("sky", "leaf", "landscape"),
    "plant": plant, "candelabra": candelabra, "rug-red": lambda: rug(2.8, 1.9, "red_dark"), "rug-green": lambda: rug(1.9, 1.9, "green"),
    "fireplace": fireplace, "piano": piano, "counter": counter, "stove": stove, "barrel": barrel, "boiler": boiler,
    "pew": pew, "altar": altar, "bust": bust, "clock": clock,
}

if __name__ == "__main__":
    names = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else list(MODELS)
    for name in names:
        lpm.reset()
        ob = lpm.finish(name, MODELS[name](), P, budget=2000, center=False, ground=False)
        bpy.ops.object.select_all(action="DESELECT")
        ob.select_set(True)
        bpy.context.view_layer.objects.active = ob
        bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.abspath(OUT), name + ".glb"), use_selection=True, export_format="GLB")
        print("exported", name, lpm.tri_count(ob), "tris")
