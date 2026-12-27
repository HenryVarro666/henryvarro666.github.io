---
title: "卖完股票，钱什么时候能再用？"
date: 2026-12-26
description: "用同一笔买卖对比现金账户与保证金账户，核对日内交易门槛，算清融资与三倍 ETF 的风险，再用 IBKR 模拟盘对账。"
topics: [trading, personal-finance]
---

周一早上，账户有 \$1,000 已交收现金。用 \$800 买入股票，当天下午卖得 \$830，赚了 \$30。此刻在 Robinhood 美国现金账户里，能立刻拿来买另一只股票的可能只有 **\$200**。要看懂这个差额，就要分开看已交收现金、购买力和账户净值。以下金额均为教学假设，忽略税费、利息及其他交易。

## 现金、购买力和交收日 {#settlement}

大多数美股及股票期权按 **T+1** 交收，即交易日后的下一个营业日。通常周一卖出、周二交收，周五卖出则要到下周一，遇休市假日顺延。成交时价格已经确定，资金交收还要等一步。[美国证券交易委员会的 T+1 说明](https://www.investor.gov/introduction-investing/investing-basics/glossary/settling-securities-transactions-t1)

| 操作与日期 | 剩余可用已交收现金 | 待交收的卖出款 | 持仓 |
|---|---:|---:|---|
| 开始 | \$1,000 | \$0 | 无 |
| 用 \$800 买入 | \$200 | \$0 | 股票市值暂按 \$800 计 |
| 当天以 \$830 卖完 | \$200 | \$830 | 无 |
| 周二完成交收 | \$1,030 | \$0 | 无 |

Robinhood **现金账户（Cash）** 须等这笔卖出款交收后才能复用。**保证金账户（Margin）** 通常可以先用未交收卖出款交易。购买力（Buying Power）表示现在可以买多少，可能包括融资额度。可提现金额要另查。账户有保证金功能，是否已借钱还要看实际融资余额和利息记录。[交收与购买力](https://robinhood.com/us/en/support/articles/360001226946/) · [账户权限对照](https://robinhood.com/us/en/support/articles/robinhood-accounts/)

## 日内交易还需要 2.5 万美元吗 {#intraday}

同一天买入又卖出同一种证券，是典型的日内往返交易。美国金融业监管局（FINRA）的新规于 **2026 年 6 月 4 日**生效，券商可分阶段过渡至 **2027 年 10 月 20 日**。截至本文撰写时，先查自己的保证金账户采用哪套规则。[FINRA 对过渡期的说明](https://syndication.finra.org/content/understanding-new-intraday-margin-requirements)

| 账户适用规则 | 核对方式 |
|---|---|
| 仍沿用旧的频繁日内交易者（PDT）规则 | 常见认定条件为 5 个营业日内至少 4 次日内交易，且占同期保证金账户全部交易的比例超过 6%。券商有合理依据时也可认定。被认定后，日内交易前要求净值至少 \$25,000。[旧规则](https://syndication.finra.org/content/am-i-pattern-day-trader) |
| 已切换到日内保证金新规 | 取消按交易次数认定 PDT 和相应的 \$25,000 门槛。券商按日内实际持仓检查维持保证金，出现缺口须及时补足，反复未及时补足可能受限。券商可加严要求。[新规则](https://syndication.finra.org/content/understanding-new-intraday-margin-requirements) |

再单独看是否要用**额外日内购买力**。Robinhood 对这项功能列出的条件包括获批融资、符合要求的自主交易个人或联名保证金账户，以及至少 \$2,000 账户净值。这笔额外额度限常规时段使用，收盘后持仓须符合隔夜要求。这个数字只解释该功能的准入条件。[Robinhood 日内保证金](https://robinhood.com/us/en/support/articles/intraday-margin/)

## 借钱买股后，跌 10% 会亏多少 {#leverage}

设自有资金 \$5,000，再借 \$5,000 买入合计 \$10,000 的股票。市值跌到 \$9,000 时，欠款仍有 \$5,000，净值只剩 \$4,000。正股跌 **10%**，自有资金亏 **20%**。仅用自己的 \$5,000 买入同一只股票，跌幅相同则亏 \$500。融资还需按实际借款和持有时间计息。[Robinhood 融资说明](https://robinhood.com/us/en/support/articles/margin-overview/)

假设券商对这只股票要求 40% 维持保证金。若市值再跌至 \$8,000，净值为 \$3,000，要求为 \$3,200，缺口 \$200。券商可以提高要求，也可能在事先未通知的情况下卖出资产。即使收到追缴通知（Margin Call），也不能假定在截止日前一定能保留全部仓位。极端行情下，亏损可超过本金。[美国证券交易委员会的保证金追缴说明](https://www.investor.gov/introduction-investing/investing-basics/glossary/margin-call)

## 三倍 ETF 为什么跟正股走出两条路 {#daily-reset}

正股代表公司股份。有些杠杆交易所交易基金（ETF）以一只股票为标的，也有些跟踪指数。假设某基金每天恰好实现标的当日涨跌幅的三倍。以下均从 100 起算，用同样两天比较两条路径。[杠杆与反向 ETF 的每日重置](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/sec)

| 标的两日走势 | 标的净值 | 每日三倍基金净值 |
|---|---|---|
| 先涨 10%，再跌 10% | 100 → 110 → 99（−1%） | 100 → 130 → 91（−9%） |
| 连续两天涨 10% | 100 → 110 → 121（+21%） | 100 → 130 → 169（+69%） |

![标的先涨再跌时收在 99，每日三倍基金收在 91。标的连涨两天收在 121，基金收在 169。](daily-reset.svg "两图都从 100 起算。第二天基金从 130 开始复利计算，标的则从 110 开始。")

第二天的涨跌作用在第一天结束后的净值上。震荡时可能损失更多，单边上涨时也可能超过累计涨幅的三倍。实际基金还会受费用与跟踪误差影响。即使全额现金买入，基金内部的杠杆依然存在。若再向券商借钱购买，就需同时估算账户层面和基金层面的风险。

## 持仓表上，今天亏钱为什么还能浮盈 {#positions}

假设持有 20 股，均价 \$50，昨日收盘 \$54，今天估值 \$52，期间没有交易。若软件以昨日收盘为当日计算基准，持仓表会同时出现一正一负两种盈亏（P&L）。[盈透证券持仓字段](https://www.ibkrguides.com/traderworkstation/portfolio-values.htm) · [盈亏计算规则](https://ibkrguides.com/traderworkstation/profit-and-loss.htm)

| 字段 | 读法 | 示例 |
|---|---|---|
| Position / Avg Price | 数量与每股平均成本 | 20 股，\$50 |
| Market Value | 数量 × 当前估值 | \$1,040 |
| Open / Unrealized P&L | 现有持仓相对成本的浮动盈亏 | 20 × (\$52 − \$50) = +\$40，即 +4% |
| Daily P&L | 此处相对昨收的当日变化 | 20 × (\$52 − \$54) = −\$40 |
| Realized P&L | 已平仓部分按实际成交计入的盈亏 | 这批股票尚未卖出，已实现 \$0 |

看到 **1D** 先查平台的重置时点、是否计入隔夜仓位，以及日内加减仓如何处理。盈透证券（IBKR）的 **P&L (N)** 只统计当天新交易。估值（Mark）、最新成交（Last）和当前买卖报价（Bid / Ask）也可能各不相同。要估计卖出所得，还需核对买价和对应的挂单量。

## 在 IBKR 模拟盘做一次对账 {#paper}

在盈透证券交易工作站（Trader Workstation，TWS）的 Mosaic 布局中，先确认账户显示 **Paper Trading**。用一个虚构目标练习，假设希望在每股 \$50 以内买 20 股。[订单输入](https://www.interactivebrokers.com/support/faq/content/place-order-tws-23298941) · [活动面板](https://www.ibkrguides.com/traderworkstation/activity-panel.htm)

1. 在 **Order Entry** 核对代码、方向 BUY、数量 QTY 20、类型 LMT（限价）、价格 \$50 和有效期 DAY。图表设为 15 分钟只会改变每根柱子的跨度。
2. 在 **Activity → Orders** 查委托状态，到 **Trades** 查实际成交。若只成交 8 股，先核对持仓增加了 8 股，再检查剩余 12 股是否还在挂单。
3. 在 **Portfolio** 用成交量和均价核对持仓。在账户窗口看净清算价值（Net Liquidation Value）。仅有现金和股票时，它等于现金净额加股票市值。证券账户的可用资金（Available Funds）按可作抵押的权益扣除初始保证金，剩余流动性（Excess Liquidity）则扣除维持保证金。后者反映维持现有仓位的余量。此处的 SMA 是特别备忘账户（Special Memorandum Account），与图表的简单移动平均线含义不同。[账户净值](https://www.ibkrguides.com/traderworkstation/account-balances.htm) · [可交易资金字段](https://www.ibkrguides.com/traderworkstation/available-for-trading.htm)

模拟盘按最优一档报价模拟成交，也会模拟止损触发。它适合验证订单方向、股数和状态变化，实盘排队、滑点和成交量可能不同。[IBKR 模拟盘限制](https://www.interactivebrokers.com/support/faq/content/limitations-paper-trading-account-35807733)

接着用[跳空案例比较两种卖出止损单](/zh/notes/trading-orders/#stop)，或[回到交易笔记](/zh/notes/trading/)。
