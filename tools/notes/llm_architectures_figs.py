"""Draw the bilingual attention and routing examples used in the study note."""

from html import escape
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
OUT = SITE / "content/notes/llm-architectures"


class Diagram:
    def __init__(self, name, title, description, w, h):
        identifier = "llm-" + name
        self.elements = [
            f'<svg xmlns="http://www.w3.org/2000/svg" class="fig-svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="{identifier}-title {identifier}-desc">',
            f'<title id="{identifier}-title">{escape(title)}</title>',
            f'<desc id="{identifier}-desc">{escape(description)}</desc>',
            f'<rect class="f-bg" width="{w}" height="{h}" rx="8"/>',
        ]

    def label(self, x, y, text, size=15, css="f-t", weight=400, anchor="middle"):
        self.elements.append(f'<text class="{css}" x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}">{escape(str(text))}</text>')

    def rect(self, x, y, w, h, css, radius=4):
        self.elements.append(f'<rect class="{css}" x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}"/>')

    def save(self, path):
        path.write_text("\n".join(self.elements + ["</svg>", ""]), encoding="utf-8")


def selection(zh):
    title = "可见位置与入选专家" if zh else "Visible positions and selected experts"
    desc = ("第六个词元能读第 4 至 6 个位置，随后进入专家 B 和 D。" if zh else
            "Token six reads positions four through six and then uses experts B and D.")
    g = Diagram("selection", title, desc, 640, 372)
    choices = ("AC", "AB", "CD", "BC", "AD", "BD")
    for x, columns, heading, foot in [
        (72, "123456", "注意力 · 位置" if zh else "Attention · position", "窗口宽度 3" if zh else "Window of 3"),
        (424, "ABCD", "路由 · 专家" if zh else "Routing · expert", "四选二" if zh else "2 of 4 experts")
    ]:
        center = x + len(columns)*20 - 2
        g.label(center, 35, heading, 18, weight=600)
        for col, value in enumerate(columns):
            g.label(x + col*40 + 18, 68, value, 15, "f-m", 500)
        for row in range(6):
            g.label(x-24, 103 + 40*row, f"t{row+1}", 16, "f-h" if row == 5 else "f-m", 600 if row == 5 else 400)
            for col, value in enumerate(columns):
                on = (0 <= row-col < 3) if value.isdigit() else (value in choices[row])
                style = ("f-fillhl" if row == 5 else "f-bar2") if on else "f-node"
                g.rect(x+40*col, 80+40*row, 36, 36, style)
                if on and row == 5:
                    g.label(x+40*col+18, 304, value, 16, "f-onhl", 600)
        g.label(center, 350, foot, 16, "f-h", 600)
    g.save(OUT / ("selection.zh.svg" if zh else "selection.svg"))


def layers(zh):
    title = "四层中保留的历史" if zh else "How four successive layers retain history"
    desc = ("滑窗保留最近的键值，递推保留更新后的状态。第四层能访问全部历史。" if zh else
            "A window stores recent keys and values, recurrent layers store state, and layer four can read all positions.")
    g = Diagram("layers", title, desc, 640, 328)
    g.label(24, 36, "模型" if zh else "Model", 16, "f-m", 500, "start")
    for index in range(4):
        g.label(220+index*112, 36, f"第 {index+1} 层" if zh else f"Layer {index+1}", 16, "f-m", 500)
    for i, (model, first, last, memory) in enumerate([
        ("Olmo 3", "滑窗" if zh else "Window", "全局" if zh else "Full",
         "最近 4,096 个位置" if zh else "Most recent 4,096 positions"),
        ("Qwen3-Next", "DeltaNet", "门控全局" if zh else "Gated full",
         "门控递推状态" if zh else "Gated DeltaNet state"),
        ("Kimi Linear", "KDA", "全局 MLA" if zh else "Full MLA",
         "逐通道门控的递推状态" if zh else "State with per-channel gates")
    ]):
        y = 56+i*92
        g.label(24, y+27, model, 17, "f-t", 600, "start")
        for j in range(4):
            g.rect(168+j*112, y, 104, 44, "f-fillhl" if j == 3 else "f-node", 6)
            g.label(220+j*112, y+27, last if j == 3 else first, 15, "f-onhl" if j == 3 else "f-t", 600 if j == 3 else 500)
        g.label(168, y+68, ("前三层各自保留  ·  " if zh else "Each of layers 1–3 stores  ·  ") + memory, 14, "f-m", 400, "start")
    g.save(OUT / ("layers.zh.svg" if zh else "layers.svg"))


def thumbnail():
    g = Diagram("cover", "A token chooses positions and experts",
                "The last token can read three positions and activates two experts.", 360, 270)
    for start, n, heading in [(24, 6, "Positions"), (224, 4, "Experts")]:
        g.label(start, 38, heading, 17, "f-t", 600, "start")
        for row, routed in enumerate(("AC", "AB", "CD", "BC", "AD", "BD")):
            for col in range(n):
                on = (0 <= row-col < 3) if n == 6 else ("ABCD"[col] in routed)
                g.rect(start+28*col, 60+28*row, 24, 24,
                       ("f-fillhl" if row == 5 else "f-bar2") if on else "f-node", 3)
        g.label(start, 250, "Window 3" if n == 6 else "Top 2", 15, "f-h", 500, "start")
    g.save(SITE / "assets/figs/llm-architectures.svg")


if __name__ == "__main__":
    for chinese in (False, True):
        selection(chinese)
        layers(chinese)
    thumbnail()
    print("MHA, GQA, MQA in GiB:", [2*32*8192*h*128*2/2**30 for h in (32, 8, 1)])
    print("MLA in MiB:", 61*8192*(512+64)*2/2**20)
    print("Window and global accesses:", 5*1024+32768, (5*1024+32768)/(6*32768))
