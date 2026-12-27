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

![Yesterday closed at 46. The next session runs from 49 to 51.](range.svg "Figure 1. Today's range is 2. True range includes the gap and reaches 5. Each contributes one observation to its own average.")

Check the unit on the watchlist. If ADR is \$2 and the reference close is \$50, the [TradingView screener convention](https://www.tradingview.com/support/solutions/43000734653-how-are-adr-and-atr-calculated/) gives 4%. A \$1 distance uses half of that average range. A custom script that averages daily percentages can differ. Record the denominator and lookback with the number.

## Try a different position size or gap {#calculator}

[CME's sizing example](https://www.cmegroup.com/education/courses/trade-and-risk-management/proper-position-size) starts with risk per unit and a total budget. For a long cash position in whole shares, round down the smaller share count allowed by the budget and available cash. The budget here is an exercise input.

{{< trading-lab "risk" >}}

Change cash to \$2,000. Even if the risk budget allows 100 shares, cash buys only 39. The position's 1R is now \$39. This browser-only calculation assumes one fill for the entire position and ignores fees. A real [stop can slip and a stop-limit can go unfilled](/notes/trading-orders/#stop).

### Read a long-position drawing {#position}

![The target is five dollars above entry and the planned stop is one dollar below it.](position.svg "Figure 2. One hundred shares cost 5,020 dollars. The shaded areas describe an intended payoff if filled at those prices.")

To recreate the drawing, set [Long Position](https://www.tradingview.com/support/solutions/43000517002-long-position-drawing-tool/) to entry 50.20, stop 49.20 and target 55.20. For this USD stock example use a \$10,000 account, 1% risk, 1× leverage and whole shares. [Check the size calculation](https://www.tradingview.com/support/solutions/43000475660-how-to-use-long-and-short-position-drawing-tools/). The cash limit is 199 shares. The risk limit is 100. The smaller number wins. Drag the stop down to 48.80 and the risk limit drops to 71. A drawing alone submits no order.

With the original stop, a full exit at target earns 5R before costs. The same \$500 is **5% of the \$10,000 account** and **9.96% of the \$5,020 position**. If the risk unit were 0.5% of the account, 5R would add 2.5% on that same basis.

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

![Both paths double. One falls to 128 and one to 80 after the same 160 peak.](drawdown.svg "Figure 3. At these observations the second path needs a 100% gain just to get back to the peak.")

A request for a 100% annual return with drawdown capped at 15% means that after 160, a reading below 136 already fails the drawdown test. At a 20% limit, 128 sits on the boundary. Agree first on the sampling interval, net fees, deposits and period. Compare multiple years, including the worst one.

### How to test a pullback to the 10-day EMA {#test}

Write “respects the average” as a rule another reader could label. Here is an example for research.

1. At the close require EMA10 above EMA20 above EMA50. Define a touch as the day's range crossing EMA10 and the close finishing above it. Require volume below the mean of the previous 20 complete sessions. Exclude today's volume from that average.
2. Freeze that bar's high and low. On the next day log the first trade above the high, the actual entry if any, and the distance to the frozen low. Cancel the hypothetical trigger at the end of that day. Flag any distance exceeding the prior daily ATR. A new low later in the day cannot replace the saved low.
3. Compare a fixed stop with a second version that raises it to the prior completed EMA10 minus 0.1 ATR when higher. Recompute combined risk before any addition. A close-based update can take effect only afterwards. Keep the [opening breakout](/notes/breakout-study/#opening) in its own group.

Reserve later dates for testing. Compare fill rate, net R per fill, drawdown and how often a gap crossed the stop. These thresholds make an idea testable. They supply no evidence that a return target is attainable.

## Build a case library you can test {#journal}

[Download the CSV review log](/notes/trade-review/trade-log.csv). The first two sample rows replay the two fictional paths in the breakout chart. The third preserves an unfilled order. Filter it in a spreadsheet or use the case ID on a dashboard to link before and after charts.

1. **Save candidates before the open.** Assign an ID. Record the date, time zone, sector, next earnings date, setup and volume criteria. Crop the chart at the decision time.
2. **Record the trade.** Separate the trigger, average fill, initial stop, share count and costs. Keep a separate row per fill under the same ID for partial exits. Unfilled candidates belong in the sample but do not count as flat trades.
3. **Check again on day ten.** Label the target first, stop first, neither or uncertain order. Record the best unrealized gain while the position was open and the final realized R separately. Each month compare candidates, fill rates, net results and drawdowns under the same rules.

For each ID save three views. Keep the daily chart before the trigger, a minute chart with fills, and a daily chart 20 sessions later. Label the ten-day outcome on day ten and keep it frozen. For example, 30 fills among 100 candidates is a 30% fill rate. If 9 fills reached 5R before the stop, that is 30% of fills and 9% of candidates. It says nothing yet about the realized average.

## Why two winners can still leave the portfolio down {#watchlist}

Start with three fictional holdings. Each row shows a group, a symbol and shares × purchase price. The dates are month-day examples and guidance is in dollars per share. **Change B from 55 to 56**, then sort once by percentage and once by dollars. A still wins by percentage. B now contributes more dollars. The data stay in this browser.

{{< market-screen "watchlist" >}}

At the starting prices, A earns \$100 on \$200, B earns \$100 on \$1,000 and C loses \$300 on \$3,000. The simple mean of +50%, +10% and −10% is **+16.67%**. The three positions together lose **\$100 on \$4,200, or −2.38%**. Group T1 gains \$200 on \$1,200 while T2 loses \$300 on \$3,000. This snapshot assumes a common starting date, no cash, dividends, fees or transfers.

| Column in the download | How to maintain it |
|---|---|
| A–C · Symbol, Tier, Shares | Define T1 and T2 as groups, such as industries. They carry no quality rating. A watchlist without share counts cannot measure account return. |
| D–G · Buy, Current, Gain, P/L | In a spreadsheet use `=E2/D2-1` in F2 and `=(E2-D2)*C2` in G2. Format F as a percentage. Sort whole rows. |
| H–I · Next ER, EPS Guidance | Record the next earnings date separately from management's earnings-per-share outlook. Save the fiscal period, source and date. Mark missing guidance as unavailable. |

For a manual list, keep the dated captures with the rows in a spreadsheet or note database. For automatic prices, [Google Sheets' GOOGLEFINANCE](https://support.google.com/docs/answer/3093281) supports examples like `=GOOGLEFINANCE("NASDAQ:GOOG","price")` for supported listings. Quotes may lag up to 20 minutes. If a web dashboard reads the sheet, display the last successful update and preserve the previous snapshot on failure.

Timestamp prices, earnings guidance and analyst estimates on a watchlist. Preserve the original snapshots so later revisions cannot rewrite the decision. [Trading notes](/notes/trading/)
