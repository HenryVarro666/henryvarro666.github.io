---
title: "正股涨了，看涨期权为什么还会跌？"
date: 2026-12-26
description: "同一张 102 Call，明天股价都涨到 101 美元，隐含波动率不同，理论价可以是 2.43，也可以是 1.83。再算一次滚仓要补多少钱。"
topics: [trading, personal-finance]
---

今天股价 100 美元，明天涨到 101。手里三张看涨期权今天值 630 美元，明天能值多少？**光知道股票涨了 1%，还缺两个关键条件，剩余时间和市场愿意为未来波动付多少钱。** 在下文的两种情景里，三张合约明天分别约值 729 和 549 美元。

## 第二天从成本还是昨收开始算 {#overnight}

沿用[期权链里的例子](/zh/notes/option-chain/#profit)。三张行权价 102 的看涨期权（Call），每张对应 100 股，买入价 1.80，今天收盘以 2.10 估值，距离到期还有 14 天。假设期间没有交易，不计税费。

| 看到的数 | 用来算什么 |
|---|---|
| 买入成本 540 美元 | 当前市值减去 540，得到自买入以来的浮动盈亏 |
| 今天收盘市值 630 美元 | 假设以此为基准，明天市值减去 630，得到明天的当日盈亏 |
| 下一次有效报价 | 决定下一次估值，真正卖出后按实际成交价算 |

交易时段内，买卖报价可以多次变化，最近一笔成交可能停留在很久以前。若正股盘后还在交易，而这份期权已休市，屏幕上可能同时显示新股价和旧期权价。等合约恢复报价时，市场已经有了新的消息和更短的剩余时间。[期权报价字段](https://robinhood.com/us/en/support/articles/options-chain-metrics/) · [不同合约的交易时段](/zh/notes/trading-orders/#option-hours)

## Theta 每天几点扣，三张会损耗多少 {#greeks}

102 Call 在股价 100 时没有内在价值，2.10 全是时间价值。把市场价格代回定价模型，在其余假设给定时反推出的年化波动率叫隐含波动率（IV）。这里约为 38%。期权详情页里的希腊字母描述各项输入单独变化一点时，理论价会怎样变。[定价因素](https://www.optionseducation.org/optionsoverview/options-pricing) · [希腊字母](https://www.optionseducation.org/advancedconcepts/understanding-options-greeks)

| 指标 | 本例近似值 | 其他条件不变时，每股如何理解 |
|---|---:|---|
| Delta | 0.410 | 股价涨 1 美元，暂不考虑 Gamma，期权价格约涨 0.410 美元 |
| Gamma | 0.052 | 股价涨 1 美元，Delta 约增加 0.052 |
| Theta | −0.103 | 经过一天，期权理论价约少 0.103 美元 |
| Vega | 0.076 | IV 从 38% 升到 39%，理论价约多 0.076 美元 |

三张的单日时间损耗估计是 **−0.103 × 100 × 3 ≈ −30.90 美元**。账户里找不到一笔定时扣款，因为 Theta 衡量的是时间推移对估值的影响。临近平值、接近到期时，时间价值常会加速衰减。模型对周末的处理也有差别，把周五的 Theta 直接乘三，很难据此解释周一的开盘价。[时间损耗与周末](https://www.optionseducation.org/advancedconcepts/theta)

## 明天股价都涨到 101，结果差多少 {#scenarios}

先做一次心算。经过一天，股价涨 1 美元，IV 从 38% 降到 30%，下降了 **8 个百分点**。股价贡献约 0.410，加上 Delta 在途中增加带来的 0.5 × 0.052 × 1² ≈ 0.026。再扣掉时间影响 0.103 和波动率影响 8 × 0.076 = 0.608，总变化约为 **−0.275**，从 2.10 降至约 1.83。[Gamma 的含义](https://www.optionseducation.org/advancedconcepts/gamma) · [Vega 的单位](https://www.optionseducation.org/advancedconcepts/vega)

再用 Black–Scholes 模型重新计算。设无分红、利率为零，按一年 365 天换算，今天剩 14 天，明天剩 13 天。今天理论价约 2.1035。表中先把每股模型价四舍五入到美分，再乘 300，方便和持仓表核对。这是简化的欧式定价示例，美式个股期权还可能提前行权。[模型假设与限制](https://www.optionseducation.org/advancedconcepts/black-scholes-formula)

| 明天股价 | IV | 每股理论价 | 三张市值 | 较今天 | 较买入 |
|---:|---:|---:|---:|---:|---:|
| 100 | 38% | 2.00 | 600 | −30 | +60 |
| 101 | 38% | 2.43 | 729 | +99 | +189 |
| 101 | 30% | 1.83 | 549 | −81 | +9 |
| 102 | 30% | 2.30 | 690 | +60 | +150 |

![股价同为 101 美元时，隐含波动率 38% 的曲线在 2.43，30% 的曲线在 1.83，分居今天 2.10 的两侧。](iv.svg "图 1。固定剩余 13 天，只改股价和隐含波动率。水平虚线标出今天的估值。")

第三行最容易看错。股票上涨，期权当日跌了 81 美元，但从买入至今仍有 9 美元浮盈。财报公布后，市场对未来波动的定价可能大幅回落，常称为 IV crush。若幅度很大，或合约即将到期，希腊字母本身也在变，需要重新定价。模型算出的数还要和能成交的盘口分开看。[期权行业委员会对波动率下降的解释](https://www.optionseducation.org/news/february-office-hours-faqs-option-pricing-strategies-and-market-mechanics)

## 滚仓会把旧合约的亏损带走吗 {#roll}

换一个时间点，单独追踪原来的**一张**。假设它后来跌到 1.20。滚仓（Roll）是把旧合约平仓，同时开一份新合约。换到更晚的到期日叫 Roll Out，换到更高或更低的行权价叫 Roll Up 或 Roll Down。能否用一张组合单完成，取决于账户和券商。[Robinhood 滚仓说明](https://robinhood.com/us/en/support/articles/options-rolling/)

| 操作 | 现金变化 | 账上发生了什么 |
|---|---:|---|
| 最初以 1.80 买入 | −180 | 原合约成本 180 美元 |
| 以 1.20 卖出旧合约 | +120 | 已实现亏损 60 美元 |
| 以 2.50 买入同一行权价的远期合约 | −250 | 新合约成本 250 美元 |

滚仓当次净支出 130 美元，算上第一次买入，累计净支出 **310 美元**。新合约到期股价为 104.50 时，它自己刚好回本，前一笔仍亏 60 美元。若要两笔合起来回本，股价需到 **105.10**。算完净支出，再单独问一次，若现在手里没有旧仓，是否愿意承担这份新合约的 250 美元风险？

## 末日期权还剩哪些风险 {#zero-dte}

当日到期的期权简称 0DTE（zero days to expiration）。同一天到期的合约可能早已挂牌。接近平值时，Gamma 可能很高，股价小幅跨过行权价就能让 Delta 快速改变。虚值合约若保持虚值到期，买方损失全部权利金。[Gamma 与到期日](https://www.optionseducation.org/advancedconcepts/gamma)

对实物交割的 102 Call，行权一张就要按 102 美元买入 100 股，需 **10,200 美元**。到期前查清最后交易时间、券商的行权或放弃行权指令截止时间、账户购买力。资金不足时，券商可能在收盘前尝试平仓，成交与价格都存在不确定性。部分指数期权采用现金结算，规则不同。[美国金融业监管局的 0DTE 风险说明](https://www.finra.org/investors/insights/zeroing-in-options-trading-strategy) · [行权与交割](https://www.optionseducation.org/optionsoverview/exercising-options)

[试算一张期权的盈亏](/zh/notes/option-chain/#calculator) · [看 SPX 蝶式组合的盘中曲线](/zh/notes/spx-butterfly/) · [返回交易笔记](/zh/notes/trading/)
