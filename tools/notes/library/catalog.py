"""Compile only Hugo's public, listed notes and their translated destinations."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

SITE = Path(__file__).resolve().parents[3]

# Legacy URLs mounted under /notes/ in hugo.toml are not public notes.
EXCLUDED = {"style-check", "vault", "fraud-detection-practice",
            "ml-stats-fundamentals", "ml-stats-next-layer"}

# Preserve the site's real bilingual heading text. Only supplement it where the
# phrase a reader remembers is likely to differ from either heading.
ALIASES = {
    "texas-private-sale": {
        "wire": "电汇到账时间 银行收款 验款 domestic wire transfer pending",
        "check": "银行本票 现金 支票 兑付 cashier's check cash",
        "buyer": "约见面 英文话术 message to buyer",
        "title": "产权 过户 130-U 收据 空白表格 bill of sale PDF",
        "plates": "拆牌 单程许可 Vehicle Transit Permit",
        "notify": "已售通知 VTN VTR-346 TollTag insurance",
    },
    "michigan-to-texas": {
        "calculator": "SPV 计税 估价 14-128 tax calculator appraisal",
        "documents": "产权 过户 收据 130-U PDF bill of sale title",
        "drive": "自驾 临牌 special registration temporary plates",
        "texas": "车检 排放 保险 上牌 county emissions VIR",
    },
    "airflow": {"recovery": "补数 回填 失败重跑 backfill retry retries rerun"},
    "ab-testing": {"power": "样本量 statistical power sample size MDE", "srm": "样本比例失衡 sample ratio mismatch"},
    "auto-repair-english": {
        "call-07": "刹车片厚度 刹车余量 brake pad measurements",
        "call-08": "刹车报价 报价单 brake quote brake estimate",
        "estimate": "报价回电 维修报价 repair estimate",
    },
    "auto-english-plan": {"day-9": "刹车报价 brake quote"},
    "texas-california-salary": {
        "calculator": "房租 薪资换算 年薪计算器 工资计算器 租金 通勤 税后 salary calculator cost of living rent",
        "saving": "退休储蓄 401k match",
    },
    "japanese-from-zero": {
        "kana": "五十音 片假名 平假名 hiragana katakana",
        "kana-board": "日语点读 假名测验 听音选假名 看字选读音 片假名 平假名 kana quiz hiragana katakana",
        "word-board": "日语单词点读表 单词跟读 听音判调型 选词义 听力练习 word pairs pitch accent quiz",
        "sound": "长音 短音 促音 拨音 拗音 单词对比表 long vowels double consonants",
        "pitch": "高低音调 音高 重音 雨 飴 あめ pitch accent",
        "ga": "はしが 花が 鼻が 加が 箸 橋 端",
        "mora3": "三拍词点读表 平板型 头高型 中高型 尾高型 pitch accent",
        "mora4": "四拍词点读表 中高型 pitch accent",
        "listen": "听力练习 listening quiz", "plan": "日语课程 12周日语 12-week Japanese",
    },
    "spanish-from-zero": {
        "practice": "西语口语 西班牙语对话 跟练 24组问答 Spanish conversation practice",
        "check": "自测 测验 quiz", "weeks": "西语课程 8周西语 8-week Spanish",
    },
    "spanish-56-days": {
        "books": "西语教材 西班牙语教材 教材下载 练习册 答案 本机教材 现代西班牙语 外研社 配套录音 PDF workbook COCC Cervantes",
    },
    "synology-media-library": {
        "network": "Tailscale 远程访问 外网连接 异地访问",
        "container": "Docker Jellyfin Container Manager", "phone": "Infuse Finamp iPhone",
        "checks": "排查 连接失败 网络故障 SSH SMB troubleshooting",
    },
    "mlops-learning-guide": {
        "monitoring": "模型监控 线上监控 monitoring",
        "time-leakage": "数据泄漏 时间泄露 data leakage", "drift": "数据漂移 概念漂移",
    },
    "langchain-langgraph-guide": {"rag": "知识库 检索增强生成 RAG"},
    "herman-miller-embody": {"seat-depth": "座深 坐垫深度 seat depth"},
    "garage": {
        "start": "修车入门 beginner workshop",
        "videos": "视频课程 video lessons", "tools": "工具清单 tools",
        "shopping": "淘宝 天猫 中美比价 工具 易损件 保养耗材 空调滤芯 购物清单 RS7 Taobao shopping list parts tools Excel",
        "shopping/mods": "淘宝 RS7 改装件 换挡拨片 迎宾灯 中控膜 后四环 记录仪 风刀 前唇 进气 运费 体积重 到手价 改装件清单 Excel 下载 Taobao upgrades mods shipping spreadsheet",
        "tuning": "RS7 达拉斯 DFW 调校 一阶 二阶 三阶 程序 人工 费用 改装 tuning",
        "tuning/apr": "RS7 APR UltraLink 一阶 自刷 店刷 门店 风险 比价 故障 91 93 ECU DIY flash shop",
        "service": "RS7 保养周期 换油 maintenance service cost",
        "faults": "故障排查 故障码 维修费用 Audi troubleshooting faults repair costs",
        "ppi": "验车清单 购前检查 二手车 预购检查 6万英里 60K pre purchase inspection checklist pdf",
        "ppi/budget": "费用试算 购车预算 calculator estimate budget",
        "ppi/letter": "英文委托 inspection request",
        "cost": "五年持有成本 养车费用 养车预算 总成本 TCO cost of ownership RS7",
        "cost/inputs": "持有成本计算器 养车成本试算 报价输入 ownership cost calculator",
        "cost/market": "二手车价格 残值 resale value depreciation",
        "cost/fuel": "油钱 油费 油耗 油价 premium gas fuel insurance",
        "cost/service": "保养费用 DIY maintenance savings",
        "cost/wear": "刹车 轮胎价格 维修预留 tires brakes repairs",
        "cost/fees": "税费 车贷 利息 续牌 taxes fees financing",
        "cost/cases": "顺利 基准 压力 预算情景 scenarios",
        "insurance": "车险报价 汽车保险 德州 达拉斯 DFW RS7 auto insurance quotes",
        "insurance/rates": "车险预算 保费估算 insurance rates premiums",
        "insurance/agents": "保险公司 保险经纪 车险代理 insurance companies agents",
        "insurance/limits": "车险保障 自付额 coverage limits deductible",
        "insurance/car": "车险核保 冰雹 玻璃 原厂配件 改装 全损 hail OEM ACV GAP RS7",
        "insurance/steps": "车险投保流程 insurance checklist",
        "insurance/message": "车险询价信 英文报价邮件 insurance quote request email template",
        "insurance/save": "车险折扣 省钱 insurance discounts",
        "insurance/years": "车险年化 五年保费 annual premiums",
        "insurance/compare": "车险比价 保险报价对比 保费计算器 compare insurance quotes calculator",
        "checks": "随车自检 owner manual", "scan": "诊断 读报告 OBD scan",
        "english": "汽修英语 听力 通话 repair shop English", "library": "教材 资料 resources",
        "faults/brakes": "brakes tire wear 轮胎偏磨", "faults/pump": "coolant water pump 水泵",
    },
}


class ListedNotes(HTMLParser):
    """Read the Hugo list as an allowlist. Never enumerate output directories."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "article" and "item" in a.get("class", "").split():
            slug = a.get("id", "")
            if not re.fullmatch(r"[a-z0-9][a-z0-9_-]*", slug) or slug in EXCLUDED:
                raise ValueError(f"Invalid listed note ID {slug!r}")
            self.current = {"id": slug, "topics": [], "links": set()}
        if self.current is None:
            return
        if tag == "time" and "datetime" in a:
            self.current["date"] = a["datetime"][:10]
        if tag == "a":
            url = urlsplit(a.get("href", ""))
            if url.scheme or url.netloc:
                return
            path = url.path
            self.current["links"].add(path)
            if match := re.fullmatch(r"/topics/([^/]+)/", path):
                self.current["topics"].append(match[1])

    def handle_endtag(self, tag):
        if tag == "article" and self.current is not None:
            self.rows.append(self.current)
            self.current = None


class Page(HTMLParser):
    """Collect visible heading labels, metadata and supported reader routes."""

    def __init__(self, path, slug):
        super().__init__()
        self.slug = slug
        self.ids = set()
        self.headings = []
        self.title = self.desc = ""
        self.capture = self.pending = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()
        if not self.title:
            raise ValueError(f"Missing title in {path}")

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        ident = a.get("id", "")
        if ident:
            self.ids.add(ident)
        if tag == "meta" and a.get("name") == "description":
            self.desc = a["content"].strip()
        if self.capture:
            # Garage summaries append a <small> caption; omit that and icons.
            if tag == "small" or a.get("aria-hidden") == "true":
                self.finish()
            return
        if tag == "h1" and not self.title:
            self.begin(tag, "")
        elif self.slug == "garage":
            self.garage(tag, ident, a)
        elif self.slug == "japanese-from-zero" and tag == "figure" and ident in ("kana-board", "word-board"):
            self.headings.append((tag, ident, a["aria-label"], ""))
        elif tag in ("h2", "h3") and ident and self.slug != "auto-parts":
            if self.slug == "spanish-56-days" and ident == "books-title":
                self.begin(tag, "books")
            elif self.slug in ("auto-english-plan", "spanish-56-days"):
                if m := re.fullmatch(r"(?:name|es-title)-(\d+)", ident):
                    self.begin(tag, "day-" + m[1])
            else:
                self.begin(tag, ident)

    def garage(self, tag, ident, attrs):
        # The garage reader switches hidden sections in JS. Its routed links
        # use e.g. #faults/brakes; raw DOM targets like #fx-brakes do not work.
        if tag == "section" and ident:
            self.pending = ("h2", ident, "", "")
        elif tag == "article" and (m := re.fullmatch(r"video(\d{2})", ident)):
            self.pending = ("h4", "videos/" + m[1], "视频 " + m[1] + " · ", "video youtube")
        elif tag == "details" and (m := re.fullmatch(r"(fx|sv|ppi|cost|insurance)-(.+)", ident)):
            prefix = {"fx": "faults", "sv": "service"}.get(m[1], m[1])
            self.pending = ("summary", prefix + "/" + m[2], "", attrs.get("data-terms", ""))
        elif ident in ("ppi-budget", "cost-inputs", "insurance-compare"):
            label = {"ppi-budget": "费用试算", "cost-inputs": "养车成本", "insurance-compare": "车险比价"}[ident]
            self.pending = ("h3", ident.replace("-", "/"), label + " · ", ident.split("-")[0])
        elif tag == "div" and (m := re.fullmatch(r"kit([1-5])", ident)):
            self.pending = ("h3", "tools/" + m[1], "工具 · ", "tools")
        elif ident == "tu-apr":
            self.pending = ("h2", "tuning/apr", "", "")
        elif ident == "shopping-mods":
            self.pending = ("h3", "shopping/mods", "", "")
        elif ident == "phrases":
            self.pending = ("h3", "phrases", "", "汽修英语 phrases")
        elif self.pending and tag == self.pending[0]:
            self.begin(*self.pending)
            self.pending = None

    def begin(self, tag, anchor, prefix="", keywords=""):
        self.capture = (tag, anchor, keywords)
        self.parts = [prefix]

    def handle_data(self, data):
        if self.capture:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if self.capture and tag == self.capture[0]:
            self.finish()

    def finish(self):
        tag, anchor, keywords = self.capture
        text = " ".join("".join(self.parts).split()).rstrip(" ↗¶")
        if tag == "h1":
            self.title = text
        elif text:
            self.headings.append((tag, anchor, text, keywords))
        self.capture = None


def section(slug, anchors, titles, keywords=""):
    extra = ALIASES.get(slug, {}).get(anchors[0], "")
    return {"t": titles, "h": anchors, "k": (keywords + " " + extra).strip()}


def sections(slug, en, zh):
    if slug == "spanish-56-days":
        course = SITE / "content/notes" / slug
        days = [d for f in sorted(course.glob("week-*.json"))
                for d in json.loads(f.read_text(encoding="utf-8"))]
        books = json.loads((course / "books.json").read_text(encoding="utf-8"))
        expected = [f"day-{n}" for n in range(1, 57)] + ["books"]
        if len(days) != 56 or any([h[1] for h in page.headings] != expected for page in (en, zh)):
            raise ValueError("Check Spanish course outline")
    if slug == "auto-parts":
        for group in json.loads((SITE / "data/autoParts.json").read_text(encoding="utf-8")):
            for part in group["parts"]:
                key = part["id"]
                if key not in en.ids or key not in zh.ids:
                    raise ValueError(f"Missing part target {key}")
                terms = " ".join([part.get("terms", ""), group["en"], group["zh"]])
                yield section(slug, [key, key], [part["name"], part["zh"]], terms)
        return
    if [h[0] for h in en.headings] != [h[0] for h in zh.headings]:
        raise ValueError(f"Different translated outlines in {slug}, check section mapping")
    for (_, key, title, aliases), (_, zkey, ztitle, _) in zip(en.headings, zh.headings):
        if slug == "spanish-56-days" and key == "books":
            aliases = " ".join(name for book in books.values() for name in book["name"])
        elif slug in ("auto-english-plan", "spanish-56-days"):
            day = key.removeprefix("day-")
            title, ztitle = f"Day {day} · {title}", f"第 {day} 天 · {ztitle}"
            if slug == "spanish-56-days":
                row = days[int(day) - 1]
                week = (int(day) - 1) // 7 + 1
                aliases = " ".join([f"week {week} 第{week}周 西语", *row["line"]])
        if slug != "garage" and (key not in en.ids or zkey not in zh.ids):
            raise ValueError(f"Missing section target in {slug} ({key}, {zkey})")
        yield section(slug, [key, zkey], [title, ztitle], aliases)
        if slug == "garage" and key == "english":
            dialogs = SITE / "content/notes/garage/dialogs.json"
            for n, drill in enumerate(json.loads(dialogs.read_text(encoding="utf-8"))["drills"], 1):
                yield section(slug, [f"english/{n:02}"] * 2, [f"听说 {n:02} · {drill[0]}"] * 2, "听力 audio")


def build(public):
    listing = ListedNotes()
    listing.feed((public / "notes/index.html").read_text(encoding="utf-8"))
    listing.close()
    if not listing.rows or len({r["id"] for r in listing.rows}) != len(listing.rows):
        raise ValueError("Empty or duplicate public note list")
    catalog = []
    for row in listing.rows:
        slug = row["id"]
        urls = row.pop("links")
        path = f"/notes/{slug}/"
        if path not in urls or not row.get("date"):
            raise ValueError(f"Missing public note link or date for {slug}")
        alt = "/zh" + path if "/zh" + path in urls else path
        en = Page(public / path.lstrip("/") / "index.html", slug)
        zh = Page(public / alt.lstrip("/") / "index.html", slug) if alt != path else en
        items = list(sections(slug, en, zh))
        for lang in (0, 1):
            if len({s["h"][lang] for s in items}) != len(items):
                raise ValueError(f"Duplicate section links in {slug}")
        catalog.append(dict(row, title=[en.title, zh.title], desc=[en.desc, zh.desc],
                            url=[path, alt], sections=items))
    return catalog
