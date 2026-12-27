---
title: "交易笔记 · 从读图、下单到复盘"
date: 2026-12-26
description: "用九篇笔记和两个计算器，读懂美股量价图、期权链和券商订单，检查一笔交易到底赚了多少。"
topics: [trading, personal-finance]
homeNote: true
---

一张期权昨天值 \$230，今天显示 \$210，买入时花了 \$180。今天少了 \$20，持有以来却多了 \$30。如果现在最高买价只有 \$205，按这个价卖掉，真正赚到的是 \$25。**先问和哪个价格比，再问能不能按这个价格成交。**

下面的例子都用假设行情。想动手算，可以直接打开[期权盈亏计算器](/zh/notes/option-chain/#calculator)、[仓位与跳空试算](/zh/notes/trade-review/#calculator)或[下载复盘表](/notes/trade-review/trade-log.csv)。

## 对着交易界面找答案 {#screens}

[打开交易界面读图练习](/notes/?collection=trading-screens&lang=zh)，也可以从眼前对不上的数字查起。图中行情和账户均为模拟示例。

| 屏幕上看到了什么 | 跟着做一次 |
|---|---|
| 左右两张图的价格不同 | [在六根 K 线间移动十字光标](/zh/notes/market-events/#tape)，再[对照图例和右侧价格轴](/zh/notes/reading-charts/#workspace)。 |
| 量柱上有一条白线，主图还有好几条轨道 | [复现均量线](/zh/notes/reading-charts/#volume-ma)，再[找到 VWAP 的计算起点](/zh/notes/price-indicators/#bands)。 |
| 同一行权价左右各有一组报价 | [找到 Call 和 Put](/zh/notes/option-chain/#chain)，再认清 [Call 持仓下方画的是谁的价格](/zh/notes/option-pricing/#stock-chart)。 |
| 图上画了止损线，列表里有好几张单 | [核对订单状态](/zh/notes/trading-orders/#order-status)，再算[到底有多少股挂了止损](/zh/notes/brokerage-accounts/#paper-stop)。 |
| 自选表里涨的多，账户却亏钱 | [改一改三只股票的价格，给持仓重新排序](/zh/notes/trade-review/#watchlist)。 |

## 手边有一张股票走势图 {#charts}

| 你的问题 | 从这里开始 |
|---|---|
| 今天明明上涨，为什么 K 线是阴线？ | [开高低收、美国线和成交量](/zh/notes/reading-charts/#ohlc) |
| 图里那么多均线，各自从哪天算起？ | [简单均线、指数均线和锚定成交量加权均价](/zh/notes/price-indicators/#averages) |
| 突破昨天的平台，等于突破今天开盘区间吗？ | [回放一次开盘突破](/zh/notes/breakout-study/#opening) |
| 放量下跌，能从图里看出谁在卖吗？ | [核对增发公告、行业消息与事件时间](/zh/notes/market-events/#offering) |

练习时先遮住图的右半边，标出当时能看到的水平线和低点，再揭开下一根 K 线。[按顺序练习读图与突破](/notes/?collection=chart-replay&lang=zh)

## 手边有一张期权链 {#options}

先找到到期日和行权价相同的那一行，再看买卖价、挂单量和报价时间。[读懂期权链](/zh/notes/option-chain/#chain)用三张合约演示最优买价只够成交两张时，第三张如何改变结果。

如果关心明天的价格，[期权隔夜重估](/zh/notes/option-pricing/#overnight)把股价、剩余时间和隐含波动率分别改变，再解释滚仓与末日到期风险。学完单腿合约，用[标普 500 指数蝶式价差](/zh/notes/spx-butterfly/)看看组合在盘中与到期时的曲线有何不同。[按顺序练习期权定价](/notes/?collection=option-payoffs&lang=zh)

## 订单和账户数字对不上 {#execution}

- **价格穿过止损，订单却还挂着。** 查[交易时段、触发条件与止损限价单](/zh/notes/trading-orders/#stop)，特别留意盘后与到期日。
- **卖出后余额增加，购买力却没恢复。** 查[资金交收和保证金](/zh/notes/brokerage-accounts/#settlement)，再用模拟账户逐项对账。
- **图上最高赚过 5 倍风险，账户里少了一截。** 用[仓位与复盘](/zh/notes/trade-review/#multiples)重算每次加仓、分批退出和回撤。

[按顺序核对订单和风险](/notes/?collection=order-review&lang=zh) · [全部交易话题](/topics/trading/) · [个人财务文库](/notes/?area=money&lang=zh)

这些笔记供学习和复盘使用。交易时段、保证金和到期处理以券商当日列出的账户权限与合约规则为准。
