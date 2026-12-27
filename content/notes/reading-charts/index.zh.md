---
title: "收了阴线，为什么当天还涨了？从一根 K 线读到整张图"
date: 2026-12-26
description: "用同一组开、高、低、收画出 K 线和美国线，再用九个交易日练习读量柱、画趋势线、检验突破。"
topics: [trading, personal-finance]
---

昨收 99，今天开在 103，收在 100。看报价栏，全天涨了 **1.01%**。看蜡烛图，今天却是一根阴线。两个读数都对，前者跟昨收比，后者跟今开比。下面用虚构的股票行情练习，价格单位为美元。

## 同一组开高低收，两种画法 {#ohlc}

一根普通 K 线只保留所选时段的四个价格，分别是开盘（Open）、最高（High）、最低（Low）和收盘（Close），合称 **OHLC**。今天最高 106，最低 97。K 线的实体从 103 延伸到 100，影线指向 106 和 97。换成美国线（Bars），竖线仍然连接高低点，左边短横指开盘，右边短横指收盘。[TradingView 蜡烛图](https://www.tradingview.com/support/solutions/43000745269-introduction-to-candlestick-charts-and-patterns/) · [美国线](https://www.tradingview.com/support/solutions/43000672403-understanding-bar-charts/)

![同一交易日的蜡烛图和美国线。开盘 103、最高 106、最低 97、收盘 100，虚线标出昨收 99。](ohlc.svg "图 1。收盘比今开低 3 美元，比昨收高 1 美元。实体长 3，全天振幅按价差计为 9。")

**先到 106 再跌到 97，还是先到 97 再涨到 106？** 两种路径都能画出这根线。假设回测中的止盈价和止损价都落在当天区间内，光看日线无法断定哪一个先触发。可以下钻到分钟线，若仍在同一分钟内，就要找更细的记录或标注顺序未知。

看颜色前先查图表设置。TradingView 可以改涨跌色，也可以勾选按前一根收盘价着色。打开这个选项，图 1 可能显示成上涨色。盘中尚未完成的 K 线还会变化。[颜色规则](https://www.tradingview.com/support/solutions/43000473886-the-color-of-bars-or-candlesticks-is-incorrect/)

看影线还可以量出价格回撤了多远。图 1 的上影是 106 − 103 = 3，下影是 100 − 97 = 3。若收盘也变成 103，实体会缩成十字，全天的高低差仍有 9。开收接近只能说明起点和终点接近，不能说明盘中平静。

## 一根高量柱回答什么问题 {#volume}

把十字光标移到 K 线上，向下看同一时段的成交量（Volume）。股票量柱的高度表示成交股数。红绿常按价格方向设置，每笔成交都有买卖双方，整根柱子的颜色无法告诉你哪一方主动成交了多少。

| 要问的问题 | 对应读数 | 例子 |
|---|---|---|
| 今天交易有多活跃？ | 当日成交量 ÷ 前 20 个完整交易日的平均量 | 180 万 ÷ 120 万 = 1.5 倍 |
| 今天开盘 5 分钟算放量吗？ | 与过去多天同一时段的 5 分钟量比较 | 9 万 ÷ 过去同期均值 6 万 = 1.5 倍 |
| 哪些价位成交密集？ | 按价格分组的成交量分布（Volume Profile） | 横条越长，该价格区间的累计量越大 |
| 刚才那笔成交了多少？ | 逐笔明细（Time & Sales） | 看时间、成交价和股数 |

量柱上方的 **Volume MA** 是成交量的移动平均线。若选 20 根简单均线且包含当前柱，分母里就包含了今天，和表中只用前 20 天的算式有差别。开盘不久就拿累计量与全天均量比，容易把正常成交误读成缩量。[均量计算](https://www.tradingview.com/support/solutions/43000745917-how-do-we-calculate-average-volume/) · [同时段相对成交量](https://www.tradingview.com/support/solutions/43000705489-relative-volume-at-time/)

读日内图，还要看相邻时间戳。若依次是 09:30、10:35、11:40，间隔就是 65 分钟。美股常规完整交易日有 390 分钟，恰好分成六根。连续几天都在第一根放量，就拿各天的第一根互比。遇到一根特别高的量柱，把十字光标的竖线向上对准同一根 K 线。量大但实体很短，可能只是大量换手，不能把前一根的上涨算在这根头上。[美股交易时段](/zh/notes/trading-orders/#sessions)

## 画趋势线，再检验一次突破 {#levels}

换一组九天的日线。先遮住最后两天，找出价格反复遇阻的范围。第 3 天和第 6 天分别摸到 104、105 后回落，先把 **104–105** 标为候选压力区。再把第 2 天和第 5 天的低点 96、98 连起来，向右延伸，得到一条待检验的上升支撑线。

![九天的日线与成交量。第 2、5 天低点连线在第 8 天经过 100。第 9 天最高 106，收盘回到压力区下方的 103。](levels.svg "图 2。低点连线每三个交易日升 2 美元。第 9 天量最大，盘中越过阴影区，收盘回到区间下方。")

1. 在 TradingView 选左侧的 **Trend Line**，依次点击两个低点，设置向右延伸。用线性价格刻度，两点间每隔三根上移 2 美元，所以第 8 天投影为 100。画下降趋势线时，可以连接两个依次降低的高点。
2. 揭开第 8 天。最低 100，收盘 102，这次回踩与原来的线吻合。提前约定用影线还是收盘价来判断跌破，保留最初的线，方便复核。
3. 再看第 9 天。成交量升至 180 万股，最高 106，但收在 103。若规则是“日线收在 105 以上”，这天就没有满足条件。盘中越过、收盘站上、后来回踩守住是三个不同的观察结果。

水平区域记录过去在哪些价格发生过反转，斜线则给出一个随时间移动的参照。两者都可能失效。换成小时图或对数刻度时，应重新检查锚点与延长线。[Fidelity 趋势线示例](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/basic-concepts-trend) · [TradingView 画线工具](https://www.tradingview.com/support/solutions/43000518095-trendline-drawing-tool/)

点选手画线时，两个圆形端点可以拖动。若把右端拖到最后一根 K 线右边的空白处，标在轴上的日期和价格只是绘图坐标。要复核斜率，可在 **Coordinates** 中填写两个已有低点，再选择向右延伸。若只标固定价位，改用水平线。移动鼠标时跟着移动的虚线属于十字光标。

## TradingView 的三个价格为什么对不上 {#workspace}

在顶部把周期设为 **1D**，再把十字光标停在图 2 的第 8 天。底部的范围按钮控制屏幕上能看到多长的历史，判断每根代表多久，仍以品种名旁的周期为准。[周期设置](https://www.tradingview.com/support/solutions/43000747934-time-intervals-how-much-market-activity-each-candle-shows/)

![第 8 天的光标读数为收盘 102、成交量 60 万。右侧最新一根收盘 103。画面另列买卖报价和自选股。](workspace.svg "图 3。上方状态栏随光标读第 8 天。右轴和自选表读最后一根。下方同一竖线穿过量柱和三日均量线。")

1. **状态栏。** 在图表设置的 Status line 打开品种名和开高低收。这里的 C = 102 属于光标选中的第 8 天。左上角若有折叠箭头和数字，展开后看每项指标名、参数和值。一个指标可以输出多条线。[状态栏](https://www.tradingview.com/support/solutions/43000748166-how-to-configure-your-supercharts/) · [展开图例](https://www.tradingview.com/support/solutions/43000473925-indicator-titles-parameters-values-disappeared-from-the-legend-top-left-corner-of-the-chart/)
2. **最新价与报价。** 右侧最后一根收在 103。若买一 102.98、卖一 103.02，SELL 和 BUY 中间的 0.04 是价差。两个按钮指向当前报价，不能拿它们还原第 8 天能成交的价格。[报价与价差](https://www.tradingview.com/support/solutions/43000479982-where-can-i-see-the-spread/)
3. **自选表和详情。** 右栏 Watchlist 可通过 Add section 分组，列出最新价 Last、涨跌幅 Chg%、成交量 Vol 等。点选一行，下方的 Symbol details 才是这只股票的详情。这里的 30 日平均量可以和图上设成 3 日的均量线不同。[自选列表设置](https://www.tradingview.com/support/solutions/43000745825-mastering-the-tradingview-watchlists/)

## 复现量柱上方的白线 {#volume-ma}

在指标搜索的内置技术指标里选 **Volume**，在它的设置中显示 Volume MA，调整长度和线色。用 3 根做校验，第 8 天为 (105 + 80 + 60) ÷ 3 ≈ **81.7 万股**，第 9 天变为 (80 + 60 + 180) ÷ 3 ≈ **106.7 万股**。确认算式后再改为想用的周期。若量柱和均线同时出现等间隔蓝色空心圈，先点空白处取消选中，再用对象树逐项隐藏。消失的圈是界面标记，不能直接解释成买卖信号。[对象树](https://www.tradingview.com/support/solutions/43000484389-how-to-restore-hidden-drawings-indicators-charts/)

{{< market-screen "volume" >}}

沿用图 2 的九天数据。先点 **MA 5**，线从第 5 天才出现，第 9 天均量降到 99 万股。再切换“显示选中标记”，蓝圈出现和消失，计算结果完全一样。这里模拟的是选中效果，实际界面要通过取消选择来验证。均量线在深色模式下接近白色，浅色下用深色。点回 MA 3，核对上面的手算。练习用 K 表示千股，990K 就是 99 万股。

| 搜索结果 | 要读的量 | 单位 |
|---|---|---|
| Volume / Volume MA | 当前成交股数 / 多根的平均股数 | 股 |
| Volume Weighted Moving Average（VWMA） | 对固定窗口内的价格按成交量加权 | 美元 |
| Volume Weighted Average Price（VWAP） | 从指定起点累计的成交量加权均价 | 美元 |

若画面仍和视频不同，先对齐代码、交易所数据源、日期、复权、盘前盘后、周期和均量长度，再调主图叠加或独立窗格的高度。图上 K 表示千，M 表示百万。1.8M 与 1,800K 可以是同一根量柱。[VWMA 的窗口](https://www.tradingview.com/support/solutions/43000592293-volume-weighted-moving-average-vwma/) · [美国行情数据源](https://www.tradingview.com/support/solutions/43000473924-is-us-stock-market-data-free-by-default/)

## 富途的逐笔明细怎样变成成交统计 {#tape}

在支持的富途牛牛 App 版本中，通过个股分时图的箭头展开**逐笔明细**和**成交统计**。左边的 5 分钟 K 线把一段时间压成四个价格，右边明细可以在同一秒出现多笔。假设某段时间只成交以下四笔，期间全美最佳买卖报价（NBBO）一直为 99.98 和 100.02。[富途的方向分类与统计口径](https://www.futuhk.com/hans/support/topic1_699)

![四笔成交按报价分类。卖一成交 300 股，买一成交 100 股，价差内成交 100 股。](tape.svg "图 4。左侧逐笔读时间、成交价和股数，右侧按方向汇总。用箭头和文字辨认分类，颜色可自定义。")

切到成交统计，选相同日期和时段。总量 500 股，卖一成交的两笔合计 300 股，按示例规则归入主动买入，占 **60%**。买一成交的 100 股归入主动卖出，剩余 100 股在价差中间，归为中性。若换成价位明细，100.02 这一档成交额为 300 × 100.02 = **30,006 美元**。真实报价会变，要按每一笔成交当时的报价判断。

在 TradingView 要找成交集中的价格，可看 [Volume Profile](https://www.tradingview.com/support/solutions/43000502040-volume-profile-indicators-basic-concepts/)。若想在每根 K 线内按价位看买卖分类，可查 [Volume Footprint 的统计规则](https://www.tradingview.com/support/solutions/43000800526-volume-footprint-charts-how-trades-are-counted/)。后者可能按交易所标记、报价或前后成交价推算方向，统计也可能排除小额成交。两种汇总都无法还原逐笔时间顺序。

## 选工具时先数图表和指标 {#tools}

- **布局。** 日线与 5 分钟图并排要两张图。若每张各加三条独立均线、Volume 和一个波幅指标，每图共五项。把三条均线合并到一个 [Moving Average Ribbon](/zh/notes/price-indicators/#averages) 可缩减为三项。对照 Essential、Plus、Premium、Ultimate 各列时，再核对同时使用的提醒数、历史范围和交易所行情权限。[TradingView 套餐比较](https://www.tradingview.com/pricing/)
- **筛选与提醒。** 可以先用 [Deepvue 的筛选器](https://deepvue.com/features/core-features/screeners/)按量价条件缩小范围，再在图上逐只检查。[MarketSurge 的趋势线提醒](https://marketsurge-files.investors.com/2024/12/StockGuide-End-of-year-2024.pdf#page=29)可以提示价格穿线，仍需另看收盘是否满足规则。
- **看图与下单。** 想用 Robinhood 或 moomoo 的账户下单，先查交易面板中是否有对应地区的券商入口，再查账户权限和订单类型。能看同一只股票的图，不能说明两个账户都能接入。切换平台时核对实盘或模拟盘，再区分[卖出止损和止损限价](/zh/notes/trading-orders/#stop)。[TradingView 券商连接](https://www.tradingview.com/support/solutions/43000784715-finding-your-perfect-broker-on-tradingview/)

## 用导出的数据复画一张图 {#export}

如果账户提供 **Download chart data**，先把需要的历史区间加载到图上，再从顶部菜单下载逗号分隔值文件（CSV）。在表格里确认时间列按升序排列，用收盘价画折线、成交量画柱状图，分别标明单位。两张图共用时间轴。[TradingView 下载说明](https://www.tradingview.com/support/solutions/43000537255-how-to-export-chart-data/)

还想叠加一条“强度线”，可以自定义**收盘在当根区间中的位置**。若 B、C、D 列分别为最高、最低、收盘，在新列填入 `=IF(B2=C2,NA(),(D2-C2)/(B2-C2))`，向下填充。图 1 算出 (100 − 97) ÷ (106 − 97) = **33.3%**。高低相等时跳过。这个数可以复核，不能据此推算资金净流入，或认定复现了某个未公开算法的分数。

![同一组九根日线的收盘价格和收盘在日内区间的位置。第 8 天到第 9 天，前者上升，后者下降。](score.svg "图 5。用图 2 的九天数据复算。实线读左轴的美元，虚线读右轴的百分比。")

[下载九天的练习数据](/notes/reading-charts/bars.csv)。第 8 天收在 102，位于当天区间的 66.7%。第 9 天收在 103，却只在当天区间的 40%。价格上涨的同时读数下降，是因为第 9 天最高涨到了 106。画 **AlgoFlow vs Price** 一类双轴图时，同样要查右轴的单位、公式和时间范围。单靠两线交叉或背离，无法辨认机构吸筹、对冲或买卖意图。

也可以在 TradingView 的 Pine Script 编辑器中把同一公式写成 `high == low ? na : 100 * (close - low) / (high - low)`，用 `plot()` 画在独立窗格。若要重画第三方的原始评分线，还需取得获准使用的分数序列与对应时间戳。[Pine Script 绘图说明](https://www.tradingview.com/pine-script-docs/visuals/plots/)

接着看[均线、成交量加权均价和枢轴点](/zh/notes/price-indicators/)，或返回[交易笔记目录](/zh/notes/trading/)。
