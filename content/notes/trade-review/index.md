---
title: "Measuring trade risk, realized returns and drawdowns"
date: 2026-12-26
description: "Size a cash position, stress a gap through a stop and distinguish touching 5R in ten sessions from taking home 5R."
topics: [trading, personal-finance]
---

Buy 100 shares at \$50.20 with a planned stop at \$49.20. The difference is \$1 a share, so **one unit of initial risk, 1R, is \$100**. If the next available fill after an overnight gap is \$47.70, the loss is \$250, or −2.5R. The stop sets the plan. The fill determines the result.

## How the previous close changes the range {#atr}

In a separate gap example, yesterday's close was \$46. Today the low is \$49 and the high is \$51. The stock traded across \$2 within the session, yet the high is \$5 above the previous close. Each measure answers a different question.

| Measure | Daily calculation | Today's input |
|---|---|---:|
| Average daily range (ADR) | Average the daily high minus low over the window | \$2 |
| Average true range (ATR) | Take the larger of the high and previous close, subtract the smaller of the low and previous close, then smooth the series | \$5 |

These are one day's inputs. A 14-day reading needs history. [TradingView's ADR](https://www.tradingview.com/support/solutions/43000695003-average-daily-range-adr-indicator/) uses highs and lows. Its [ATR](https://www.tradingview.com/support/solutions/43000501823-average-true-range-atr/) defaults to Wilder smoothing. Check the bar interval, extended hours setting and whether the chart displays dollars or percentages.

The [opening range example](/notes/breakout-study/#paths) uses the low known at entry for a stop loss (SL). Suppose a setup qualifies only if the distance fits inside one daily ATR. At an ATR of \$1.20, a \$1 distance qualifies. Yesterday's low of \$48.80 puts the stop \$1.40 away and fails the test. Entry minus one ATR gives a third level, \$49.00. Score these as three separate rules. Choosing one after a decline would change the experiment.

## Try a different position size or gap {#calculator}

[CME's sizing example](https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size) starts with risk per unit and a total budget. For a long cash position in whole shares, round down the smaller share count allowed by the budget and available cash. The budget here is an exercise input.

{{< trading-lab "risk" >}}

Change cash to \$2,000. Even if the risk budget allows 100 shares, cash buys only 39. The position's 1R is now \$39. This browser-only calculation assumes one fill for the entire position and ignores fees. A real [stop can slip and a stop-limit can go unfilled](/notes/trading-orders/#stop).

## Does touching 5R mean earning 5R? {#multiples}

Go back to 100 shares and count the entry day as session one. Define success in advance. Did the stock touch \$55.20 before the stop within ten sessions? Or did the trade realize at least \$500 net by the end of day ten? The answers can differ.

| Exit fills | Gross profit | Initial risk units |
|---|---:|---:|
| All 100 at \$55.20 | \$500 | 5R |
| 50 at \$52.20 and 50 at \$55.20 | \$350 | 3.5R |
| 50 at \$52.20 and the rest at cost | \$100 | 1R |

For the journal, divide net profit across all fills by the original \$100. That denominator stays fixed when the stop moves to entry. Recalculate exposure when adding shares. Suppose the stop on the first 100 moves to \$50.20 and you add 50 at \$52.20. At an exit of \$50.20, the new lot alone loses \$100. At \$49.20 the combined loss is \$250.

## Win rate, account return and maximum drawdown {#drawdown}

Of ten trades with equal initial risk, three gain 3R each and seven lose 1R each. That leaves 2R, or 0.2R per trade. Costs of 0.2R per trade erase the whole gain. Record actual costs alongside the win rate.

With no deposits or withdrawals, equity goes from 100 to 160, drops to 128 and finishes at 200. The full-period return is 100%. Maximum drawdown across those four observations is **(160 − 128) ÷ 160 = 20%**. Recovery from 128 to 160 requires a 25% gain. Month-end observations can miss a deeper trough. A year with a 100% return and 20% drawdown tells us little about repeatability.

## Build a case library you can test {#journal}

[Download the CSV review log](/notes/trade-review/trade-log.csv). The first two sample rows replay the two fictional paths in the breakout chart. The third preserves an unfilled order. Filter it in a spreadsheet or use the case ID on a dashboard to link before and after charts.

1. **Save candidates before the open.** Assign an ID. Record the date, time zone, sector, next earnings date, setup and volume criteria. Crop the chart at the decision time.
2. **Record the trade.** Separate the trigger, average fill, initial stop, share count and costs. Keep a separate row per fill under the same ID for partial exits. Unfilled candidates belong in the sample but do not count as flat trades.
3. **Check again on day ten.** Label the target first, stop first, neither or uncertain order. Record the best unrealized gain while the position was open and the final realized R separately. Each month compare candidates, fill rates, net results and drawdowns under the same rules.

Timestamp prices, earnings guidance and analyst estimates on a watchlist. Preserve the original snapshots so later revisions cannot rewrite the decision. [Trading notes](/notes/trading/)
