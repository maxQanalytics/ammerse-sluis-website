"""Draws three coat of arms designs for the Sluis. Run: python3 build.py"""
import math, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
GOLD, BLUE, BLACK, WHITE, RED, WOOD, INK = '#f6c81e', '#1d4f91', '#17191c', '#fbfaf4', '#a63a2b', '#7a4a24', '#17191c'
SHIELD = 'M10 10H210V140C210 200 160 238 110 258C60 238 10 200 10 140Z'

def star(cx, cy, r, fill):
    pts = []
    for i in range(16):
        q = r if i % 2 == 0 else r * .5
        a = math.radians(i * 22.5 - 90)
        pts.append(f'{cx + q * math.cos(a):.1f},{cy + q * math.sin(a):.1f}')
    return f'<polygon points="{" ".join(pts)}" fill="{fill}"/>'

def wave(y, h, fill):
    top = f'M-10 {y}' + ''.join(f'q12.5 {-9 if i % 2 == 0 else 9} 25 0' for i in range(10))
    return f'<path d="{top}V{y + h}' + ''.join(f'q-12.5 {-9 if i % 2 == 0 else 9} -25 0' for i in range(10)) + f'Z" fill="{fill}"/>'

def water(y, a, b, n=6, h=15):
    return f'<rect y="{y + 4}" width="220" height="150" fill="{a}"/>' + ''.join(wave(y + i * h, h, a if i % 2 == 0 else b) for i in range(n))

def bricks(x0, x1, y0, y1, line):
    out, row, y = [], 0, y0
    while y < y1:
        out.append(f'M{x0} {y}H{x1}')
        x = x0 + (10 if row % 2 else 20)
        while x < x1:
            out.append(f'M{x} {y}V{min(y + 9, y1)}')
            x += 20
        row += 1; y += 9
    return f'<path d="{"".join(out)}" stroke="{line}" stroke-width="1" fill="none" opacity=".75"/>'

def sluice(y, wall, line, gate, trim, beam):
    """Brick sluice with an arched opening and two wooden mitre gates; y = top of the wall."""
    b = y + 92
    s = f'<rect x="34" y="{y}" width="152" height="92" fill="{wall}" stroke="{INK}" stroke-width="2.5"/>' + bricks(35, 185, y + 9, b, line)
    s += f'<rect x="26" y="{y - 9}" width="168" height="12" fill="{trim}" stroke="{INK}" stroke-width="2.5"/>'
    arch = f'M72 {b}V{y + 50}A38 34 0 0 1 148 {y + 50}V{b}Z'
    s += f'<path d="{arch}" fill="{gate}" stroke="{trim}" stroke-width="13"/><path d="{arch}" fill="{gate}" stroke="{INK}" stroke-width="2.5"/>'
    s += f'<path d="M65.500 {b}V{y + 50}A44.500 40.500 0 0 1 154.500 {y + 50}V{b}" fill="none" stroke="{INK}" stroke-width="2"/>'
    s += f'<path d="M84 {y + 28}V{b}M97 {y + 20}V{b}M123 {y + 20}V{b}M136 {y + 28}V{b}" stroke="{INK}" stroke-width="1.2" opacity=".6"/>'
    s += f'<path d="M75 {y + 47}H145M75 {y + 70}H145" stroke="{beam}" stroke-width="6"/>'
    return s + f'<path d="M110 {y + 16}V{b}" stroke="{INK}" stroke-width="3"/>'

def save(name, title, body):
    open(name + '.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 268" role="img" aria-label="{title}"><defs><clipPath id="s"><path d="{SHIELD}"/></clipPath></defs><g clip-path="url(#s)">{body}</g><path d="{SHIELD}" fill="none" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/></svg>\n')

field = lambda c: f'<rect width="220" height="268" fill="{c}"/>'
save('a-blauwe-ster', 'Wapen van de Sluis, blauwe ster', field(GOLD) + star(110, 57, 37, BLUE) + sluice(116, RED, '#e9c9b4', WOOD, WHITE, '#d9a866') + water(200, BLUE, WHITE))
save('b-zwarte-ster', 'Wapen van de Sluis, zwarte ster', field(GOLD) + star(110, 57, 37, BLACK) + sluice(116, RED, '#e9c9b4', WOOD, WHITE, '#d9a866') + water(200, BLUE, WHITE))
save('c-geel-en-blauw', 'Wapen van de Sluis, geel en blauw', field(BLUE) + f'<rect width="220" height="103" fill="{GOLD}"/><path d="M0 103H220" stroke="{INK}" stroke-width="2.5"/>' + star(110, 57, 36, BLUE) + sluice(121, GOLD, '#8a6a08', BLUE, WHITE, GOLD) + water(204, WHITE, BLUE))
