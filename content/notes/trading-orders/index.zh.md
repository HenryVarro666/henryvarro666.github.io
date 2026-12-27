---
title: "盘后跌破止损价，为什么股票还在？"
date: 2026-12-26
description: "用一笔隔夜跳空比较止损单和止损限价单，再看 Robinhood 盘后卖单、股票与期权交易时段，以及到期日的提前截止。"
topics: [trading, personal-finance]
---

假设按 \$50 买了 20 股，挂了一张 \$48 的卖出止损单。盘后股价跌到 \$45，持仓里还是 20 股。在 Robinhood 美股账户里，这完全可能发生。**止损单只在常规时段执行，\$48 是触发价。** 如果下一交易日开盘后实际卖在 \$44.80，亏损就是 \$104，超过按止损价估算的 \$40。下文用虚构报价演示，忽略税费。[Robinhood 的止损单规则](https://robinhood.com/us/en/support/articles/stop-order/)

## 哪些时段可以卖股票 {#sessions}

以下按 Robinhood 美国账户、正常完整交易日和美东时间（ET）列出。交易所交易基金（ETF）和股票都要核对具体代码。节假日、提前收市和暂停交易会改变可成交的时间。[延长交易时段](https://robinhood.com/us/en/support/articles/extendedhours-trading/) · [24 Hour Market 规则](https://robinhood.com/us/en/support/articles/24hour-market/)

| 时段 | 美东时间 | 核对什么 |
|---|---|---|
| 盘前 | 07:00–09:30 | 标的是否支持盘前，订单是否允许延长时段成交 |
| 常规 | 09:30–16:00 | 普通股票市价单、止损单在这个窗口执行 |
| 盘后 | 16:00–20:00 | 符合条件的碎股盘后交易只到 19:30 |
| 夜盘 | 20:00 至次日 07:00 | 部分标的支持 24 Hour Market 整股限价单，通常从周日 20:00 连续覆盖至周五 20:00 |

**交易时段和有效期是两个设置。** 同为当日有效（GFD），只选常规时段的自定限价单通常在 16:00 到期，选择延长时段的整股限价单可以延至 20:00。选撤销前有效（GTC）可以让订单跨日存续，允许成交的时段保持原设置。复核页还会列出券商规定的最终到期日。

## 盘后卖出，先看谁愿意买 {#after-hours}

假设 17:10 刚有一笔成交在 \$45.40（Last），现在最高买价（Bid）为 \$45.00，最低卖价（Ask）为 \$45.60。买卖价差是 \$0.60。此刻要卖 20 股，先看 \$45.00 那一档有多少股买单。即使最新成交价更高，当前买家也可能只愿意出 \$45.00。[美国证券交易委员会的订单类型说明](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-14)

1. 在股票详情页选择 **Trade → Sell**，核对可卖股数。若已有止损单占用了同一批股票，先查 **History → Pending**。撤单请求生效前仍有成交可能，撤单成功后原止损也随之失效。[可卖股数不足](https://robinhood.com/us/en/support/articles/why-did-i-receive-a-not-enough-shares-error/) · [撤单与改单](https://robinhood.com/us/en/support/articles/canceling-a-pending-order/)
2. 在订单类型中选择 **Limit Order**，填股数和每股能接受的最低卖价。买入限价则是最高买价。选择 **Extended hours**，再核对有效期。若使用按股数或金额快捷卖出的预设限价，展开复核页看实际限价。[Robinhood 卖出股票](https://robinhood.com/us/en/support/articles/selling-a-stock/)
3. 以 \$45.00 为卖出限价，若当前只有 8 股能按这个价格成交，剩余 12 股可能继续挂单。把限价设在 \$45.40，则要等有买家愿意支付至少 \$45.40。查看已成交数量、均价和剩余数量，才能确认还持有多少股。

![模拟盘后限价卖出 20 股，买一只有 8 股对应的买单，余下 12 股仍在挂单。](sell-ticket.svg "美东 17:10 的模拟委托，每个方块代表一股。挂单送达前，买一数量仍可能改变。")

若这 8 股成本均为 \$50，卖出收到 **\$360**，这部分的**已实现亏损为 \$40**。剩余 12 股仍随行情波动。反过来，若挂一张 \$45.40 的买入限价单，即便上一笔恰好成交在这个价格，当前卖家要价 \$45.60，买单仍可能等待。

市价单（Market Order）按当时可获得的最佳价格成交，价格可能跨越多档。Robinhood 在盘后或夜盘收到的股票市价单会排队等常规开盘。**排队中（Queued）** 表示订单尚在等待，账户仍然承担持仓的价格波动。[各时段的订单处理](https://robinhood.com/us/en/support/articles/extendedhours-trading/)

## 同一屏的 Filled 和 Queued 分别说明什么 {#order-status}

另看一个没有手动卖出的情形。打开 Robinhood Legend 的 **Recent orders**，逐行核对代码、买卖方向、状态和数量。表格可以按状态排序，先后顺序要看时间戳。通过面板菜单补全列，再到订单详情核对触发价、到期时间和可执行时段。[Legend 的订单与自定义列](https://robinhood.com/us/en/support/articles/widgets-in-robinhood-legend/)

![市价买单已成交 20 股，排队中的卖出止损单成交 0 股。图表菜单列出两种不同的卖出指令。](order-status.svg "上半部是两笔历史委托，下半部是两个备选指令。它们没有同时挂出。")

**Filled Buy** 说明买入已成交。**Queued Sell** 配合 0 / 20，说明这张单尚未卖出一股。单凭 Queued 无法确认券商已在监控触发价。盘后提交的止损单可能还要等常规时段开始。图上标有 **STP** 的线显示止损委托价位，是否减仓要回到成交明细和持仓股数确认。还要核对小数位。若实际持有 20.25 股，止损卖单只写 20 股，全部成交后仍有 0.25 股。

在 TradingView 图表菜单里，**Add alert** 设置提醒，**Draw horizontal line** 标记价位，选 **Sell** 则进入交易流程。使用快捷指令前先核对账户和股数。Robinhood Legend 开启 Auto-send 后可能跳过确认页。[TradingView 图表菜单](https://www.tradingview.com/support/solutions/43000699223-how-to-create-an-order-alert-and-price-line-anywhere-on-the-chart/) · [Legend 交易设置](https://robinhood.com/us/en/support/articles/trading-with-robinhood-legend/)

## 两张 Sell 单，跳空后会怎样 {#stop}

回到开头的例子。假设盘后没有手动卖出，原订单跨日有效。第二天常规时段第一笔符合触发条件的成交价为 \$45，随后最高买价跌到 \$44.80。下面两行分别模拟只挂其中一种订单的结果。[止损单](https://robinhood.com/us/en/support/articles/stop-order/) · [止损限价单](https://robinhood.com/us/en/support/articles/stop-limit-order/)

| 订单内容 | 触发后送出 | 假设买盘足够，最高买价保持 \$44.80 |
|---|---|---|
| Sell Stop，触发价 \$48 | 市价卖单 | 20 股可能按 \$44.80 成交，实际亏损 \$104 |
| Sell Stop Limit，触发价 \$48，限价 \$47.90 | 最低卖价 \$47.90 的限价单 | 暂时卖不出去，仍持有 20 股，亏损还会变动 |

![20 股按止损价估算亏损 40 美元，按假设的成交价实际亏损 104 美元。](gap.svg "触发价决定何时发单，成交价决定实际亏损。")

在 **Trade → Sell** 选择止损类型后，检查是否填了第二个价格。止损限价单一旦触发，股价即使继续下跌，也只能按限价或更高价卖出。若盘后跌到 \$45，次日开盘已回到 \$49 且常规时段始终未触及 \$48，普通止损单也可能一直没有触发。盘中稍后跌破同样可能触发，开盘价只是全天价格中的一个。

> **复盘时先算价差。** 20 股 ×（\$48 − \$44.80）= \$64，正好解释计划亏损与实际亏损的差额。用止损价计算仓位时，还要单独估算跳空后的结果。

## 正股还在交易，期权也能平仓吗 {#option-hours}

先查期权合约本身的时段。以下仍用 Robinhood 美国账户和完整交易日举例，名单会变化。期权链有报价，或正股能在夜盘交易，都不足以说明此刻能卖出这张合约。[Robinhood 期权交易时段及例外](https://robinhood.com/us/en/support/articles/options-trading-hours/)

| 合约类别 | 美东时间与限制 |
|---|---|
| 大多数股票和 ETF 期权 | 周一至周五 09:30–16:00，节假日除外 |
| 支持延长交易的部分股票和 ETF 期权 | 另有 07:30–09:25 和 16:00–16:15，需选延长时段并用限价单 |
| 仅推迟收市的部分期权 | 09:30–16:15，能晚收盘也可能没有盘前交易 |
| 部分指数期权 | 标普 500 指数期权（SPX）等另有夜间窗口，最后交易时间还取决于上午或下午结算和具体到期系列 |

**到期日还要看券商何时停止接受新仓、何时开始处理风险仓位。** 例如在已开通到期日交易的 Robinhood 账户中，当天到期的股票和 ETF 期权通常只能开新仓到 15:30。券商从 15:30 起可能尝试平掉有风险的到期仓位，符合条件的延迟收市合约从 15:45 起。尝试平仓可能失败，指数期权另有规则。临近到期时，还需确认行权所需资金及券商的行权指令截止时间。[到期日与行权处理](https://robinhood.com/us/en/support/articles/expiration-exercise-and-assignment/)

期货期权和加密资产期权需要另查各自交易场所的日历。把美东 09:30–16:00 换成北京时间，美国夏令时是 **21:30 至次日 04:00**，标准时是 **22:30 至次日 05:00**。例如美东 17:10，符合条件的正股还在交易，只能在常规时段交易的看涨期权已经收市。若合约尚未到期，[下一次开盘报价](/zh/notes/option-pricing/#overnight)可能反映隔夜变化。若当天已到期，可能再无交易机会。[美国时区换算](https://www.nist.gov/pml/time-and-frequency-division/local-time-faqs) · [北京时间](https://english.beijing.gov.cn/beijinginfo/facts/demographicgeography/202005/t20200518_1900888.html)

继续看[期权链与限价平仓](/zh/notes/option-chain/)，或用[账户与持仓表](/zh/notes/brokerage-accounts/#positions)核对成交后的盈亏。[回到交易笔记](/zh/notes/trading/)
