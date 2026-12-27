---
title: "收了阴线，为什么当天还涨了？从一根 K 线读到整张图"
date: 2026-12-26
description: "用同一组开、高、低、收画出 K 线和美国线，再用九个交易日练习读量柱、画趋势线、检验突破。"
topics: [trading, personal-finance]
---

昨收 99，今天开在 103，收在 100。看报价栏，全天涨了 **1.01%**。看蜡烛图，今天却是一根阴线。两个读数都对，前者跟昨收比，后者跟今开比。下面用两组虚构的股票行情练习，价格单位为美元。

## 同一组开高低收，两种画法 {#ohlc}

一根普通 K 线只保留所选时段的四个价格，分别是开盘（Open）、最高（High）、最低（Low）和收盘（Close），合称 **OHLC**。今天最高 106，最低 97。K 线的实体从 103 延伸到 100，影线指向 106 和 97。换成美国线（Bars），竖线仍然连接高低点，左边短横指开盘，右边短横指收盘。[TradingView 蜡烛图](https://www.tradingview.com/support/solutions/43000745269-introduction-to-candlestick-charts-and-patterns/) · [美国线](https://www.tradingview.com/support/solutions/43000672403-understanding-bar-charts/)

![同一交易日的蜡烛图和美国线。开盘 103、最高 106、最低 97、收盘 100，虚线标出昨收 99。](ohlc.svg "图 1。收盘比今开低 3 美元，比昨收高 1 美元。实体长 3，全天振幅按价差计为 9。")

**先到 106 再跌到 97，还是先到 97 再涨到 106？** 两种路径都能画出这根线。假设回测中的止盈价和止损价都落在当天区间内，光看日线无法断定哪一个先触发。可以下钻到分钟线，若仍在同一分钟内，就要找更细的记录或标注顺序未知。

看颜色前先查图表设置。TradingView 可以改涨跌色，也可以勾选按前一根收盘价着色。打开这个选项，图 1 可能显示成上涨色。盘中尚未完成的 K 线还会变化。[颜色规则](https://www.tradingview.com/support/solutions/43000473886-the-color-of-bars-or-candlesticks-is-incorrect/)

## 一根高量柱回答什么问题 {#volume}

把十字光标移到 K 线上，向下看同一时段的成交量（Volume）。股票量柱的高度表示成交股数。红绿常按价格方向设置，每笔成交都有买卖双方，整根柱子的颜色无法告诉你哪一方主动成交了多少。

| 要问的问题 | 对应读数 | 例子 |
|---|---|---|
| 今天交易有多活跃？ | 当日成交量 ÷ 前 20 个完整交易日的平均量 | 180 万 ÷ 120 万 = 1.5 倍 |
| 今天开盘 5 分钟算放量吗？ | 与过去多天同一时段的 5 分钟量比较 | 9 万 ÷ 过去同期均值 6 万 = 1.5 倍 |
| 哪些价位成交密集？ | 按价格分组的成交量分布（Volume Profile） | 横条越长，该价格区间的累计量越大 |
| 刚才那笔成交了多少？ | 逐笔明细（Time & Sales） | 看时间、成交价和股数 |

量柱上方的 **Volume MA** 是成交量的移动平均线。若选 20 根简单均线且包含当前柱，分母里就包含了今天，和表中只用前 20 天的算式有差别。开盘不久就拿累计量与全天均量比，容易把正常成交误读成缩量。[均量计算](https://www.tradingview.com/support/solutions/43000745917-how-do-we-calculate-average-volume/) · [同时段相对成交量](https://www.tradingview.com/support/solutions/43000705489-relative-volume-at-time/)

## 画趋势线，再检验一次突破 {#levels}

换一组九天的日线。先遮住最后两天，找出价格反复遇阻的范围。第 3 天和第 6 天分别摸到 104、105 后回落，先把 **104–105** 标为候选压力区。再把第 2 天和第 5 天的低点 96、98 连起来，向右延伸，得到一条待检验的上升支撑线。

![九天的日线与成交量。第 2、5 天低点连线在第 8 天经过 100。第 9 天最高 106，收盘回到压力区下方的 103。](levels.svg "图 2。低点连线每三个交易日升 2 美元。第 9 天量最大，盘中越过阴影区，收盘回到区间下方。")

1. 在 TradingView 选左侧的 **Trend Line**，依次点击两个低点，设置向右延伸。用线性价格刻度，两点间每隔三根上移 2 美元，所以第 8 天投影为 100。画下降趋势线时，可以连接两个依次降低的高点。
2. 揭开第 8 天。最低 100，收盘 102，这次回踩与原来的线吻合。提前约定用影线还是收盘价来判断跌破，保留最初的线，方便复核。
3. 再看第 9 天。成交量升至 180 万股，最高 106，但收在 103。若规则是“日线收在 105 以上”，这天就没有满足条件。盘中越过、收盘站上、后来回踩守住是三个不同的观察结果。

水平区域记录过去在哪些价格发生过反转，斜线则给出一个随时间移动的参照。两者都可能失效。换成小时图或对数刻度时，应重新检查锚点与延长线。[Fidelity 趋势线示例](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/basic-concepts-trend) · [TradingView 画线工具](https://www.tradingview.com/support/solutions/43000518095-trendline-drawing-tool/)

## 在 TradingView 和富途里找到对应数据 {#workspace}

- **日线与分时。** 在 TradingView 顶部周期菜单选 1D，每根代表一个交易日。想只看某一天的走势，就改成 5 分钟等日内周期并缩小可见日期范围。核对交易所、时区、是否包含盘前盘后和复权方式。[周期设置](https://www.tradingview.com/support/solutions/43000747934-time-intervals-how-much-market-activity-each-candle-shows/)
- **图例与自选股。** 通过左上角的展开按钮查看指标名、参数和值。点右侧 Watchlist 中的一行，下方会显示对应的品种详情。截图里一条白线或一个圆点的含义，可以逐个切换指标可见性来确认。[图例](https://www.tradingview.com/support/solutions/43000473925-indicator-titles-parameters-values-disappeared-from-the-legend-top-left-corner-of-the-chart/) · [自选列表](https://www.tradingview.com/support/solutions/43000745825-mastering-the-tradingview-watchlists/)
- **富途牛牛逐笔明细。** 在支持的 App 版本里，打开个股图表，用分时图的箭头展开逐笔明细和成交统计。美股成交方向根据成交时的报价推算，和 K 线颜色有不同的判定规则。TradingView 的成交量分布按价格汇总，无法逐笔还原这张表。[富途明细规则](https://www.futuhk.com/hans/support/topic1_699) · [成交量分布](https://www.tradingview.com/support/solutions/43000502040-volume-profile-indicators-basic-concepts/)
- **筛选与提醒。** 可以先用 [Deepvue 的筛选器](https://deepvue.com/features/core-features/screeners/)按量价条件缩小范围，再在图上逐只检查。[MarketSurge 的趋势线提醒](https://marketsurge-files.investors.com/2024/12/StockGuide-End-of-year-2024.pdf#page=29)可以提示价格穿线，仍需另看收盘是否满足规则。
- **看图与下单。** 能查到某只股票的行情，还要另查券商能否接入、账户权限和订单类型。切换平台时核对实盘或模拟盘，再区分[卖出止损和止损限价](/zh/notes/trading-orders/#stop)。[TradingView 券商连接](https://www.tradingview.com/support/solutions/43000784715-finding-your-perfect-broker-on-tradingview/)

## 用导出的数据复画一张图 {#export}

如果账户提供 **Download chart data**，先把需要的历史区间加载到图上，再从顶部菜单下载逗号分隔值文件（CSV）。在表格里确认时间列按升序排列，用收盘价画折线、成交量画柱状图，分别标明单位。两张图共用时间轴。[TradingView 下载说明](https://www.tradingview.com/support/solutions/43000537255-how-to-export-chart-data/)

还想叠加一条“强度线”，可以自定义**收盘在当根区间中的位置**。若 B、C、D 列分别为最高、最低、收盘，在新列填入 `=IF(B2=C2,NA(),(D2-C2)/(B2-C2))`，向下填充。图 1 算出 (100 − 97) ÷ (106 − 97) = **33.3%**。高低相等时跳过。这个数可以复核，不能据此推算资金净流入，或认定复现了某个未公开算法的分数。

接着看[均线、成交量加权均价和枢轴点](/zh/notes/price-indicators/)，或返回[交易笔记目录](/zh/notes/trading/)。
