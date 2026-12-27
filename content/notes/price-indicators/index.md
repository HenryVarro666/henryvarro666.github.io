---
title: "Moving averages, VWAP and anchored VWAP"
date: 2026-12-26
description: "Three five-minute bars produce two volume-weighted prices. How can a close of 102 be above the session average yet below the average since an announcement?"
topics: [trading, personal-finance]
---

A stock closes at 102. Three lines on the chart read **101.10, 101.60 and 104**. Which tells us more about the pullback? Start with the trades each line includes and the weight it gives the latest price. We can calculate all three using fictional prices in U.S. dollars.

## What do the numbers in MA5, EMA10 and SMA50 mean? {#averages}

A moving average (MA) counts **bars**. Set MA5 to a simple moving average (SMA) of closing prices. If the latest five closes are 98, 99, 100, 101 and 102, the mean is 100. Five consecutive five-minute bars cover 25 minutes. On a daily chart they cover five trading sessions. [How a simple average works](https://www.tradingview.com/support/solutions/43000696841-simple-moving-average/)

An exponential moving average (EMA) carries older prices forward with decreasing weights. A common update is **new EMA = prior EMA + 2 ÷ (length + 1) × (close − prior EMA)**. If the previous EMA10 was 100.90 and this bar closes at 102, the new value is 100.90 + 2 ÷ 11 × 1.10 = **101.10**. [The EMA update](https://www.tradingview.com/support/solutions/43000592270-exponential-moving-average/)

| Line | Weight on latest close | Treatment of older observations |
|---|---:|---|
| EMA10 | 18.18% | The previous EMA10 receives the remaining weight |
| EMA21 | 9.09% | Each new price has less immediate impact |
| SMA50 | 2.00% | The latest 50 bars have equal weight. Earlier ones drop out |

In TradingView’s **Moving Average Ribbon**, set the type and length of each line separately. When matching another chart, check whether the source is Close, the interval follows the chart and the offset is zero. EMA20 differs from EMA21, as does EMA50 from SMA50. Colors are customizable. [Ribbon settings](https://www.tradingview.com/support/solutions/43000644913-moving-average-ribbon/)

## Two volume-weighted prices from three bars {#vwap}

The volume-weighted average price (VWAP) sums price times volume and divides by total volume. With individual trades, use each execution price. For intraday bars, charts often use **HLC3 = (high + low + close) ÷ 3** as a representative price. This approximation can differ from a calculation using individual trades. [TradingView’s VWAP source and reset period](https://www.tradingview.com/support/solutions/43000502018-volume-weighted-average-price-vwap/)

| Five-minute bar start | High / Low / Close | HLC3 | Shares | HLC3 × shares |
|---|---|---:|---:|---:|
| 09:30 | 101 / 99 / 100 | 100 | 300 | 30,000 |
| 09:35 | 108 / 104 / 106 | 106 | 100 | 10,600 |
| 09:40 | 104 / 100 / 102 | 102 | 100 | 10,200 |

- **From the open.** Assume these are the only three regular-session bars so far. The calculation is 50,800 ÷ 500 = **101.60**. The first bar accounts for 60% of volume, pulling the result toward 100.
- **From 09:35.** Suppose the company made an announcement at that time. Start an anchored VWAP (AVWAP) at that bar. Only the last two bars count, giving 20,800 ÷ 200 = **104**.

A VWAP set to Session starts accumulating again each session. If each chart bar already spans a whole session, each calculation includes just one bar and loses the intraday distribution. Check whether the outer bands use standard deviations or percentages. A touch alone tells us no probability of a reversal.

## Can AVWAP and EMA10 identify trapped buyers? {#anchors}

Select **Anchored VWAP** from TradingView’s left drawing toolbar and click the announcement bar. Record the anchor, reason and session before examining what followed. For an automatic script, check when it selects new extremes, moves the anchor or revises earlier values. [Selecting an anchor](https://www.tradingview.com/support/solutions/43000669764-anchored-vwap-drawing-tool/)

![Three closes alongside session VWAP and VWAP anchored at the second bar. The last close of 102 lies between 101.60 and 104.](anchors.svg "Figure 1. Same prices and volumes, different starting points. The times mark the start of each bar. Values are calculated at its end.")

The final close of 102 sits above EMA10 and session VWAP but below the announcement AVWAP. We can say that the price eased from 106 while remaining above the session’s weighted average. **Who still holds the shares?** Suppose someone bought 100 shares at 106 and sold all of them at 102. Now imagine the seller at 102 was someone else. The two trades contribute 20,800 in either case and produce the same average of 104. The original buyer’s position is completely different.

To study possible selling near a prior high, mark a [resistance zone](/notes/reading-charts/#levels) in advance. Record volume, the closing location and any later retest when price returns. Moving the anchor after the fact until a line crosses a turning point defeats the test.

## Is a pivot a formula, a turning point or a breakout level? {#pivot}

Take the high of 106, low of 97 and close of 100 from [Figure 1 in the chart guide](/notes/reading-charts/#ohlc). Treat that bar as the previous session to distinguish three common uses.

| Label | How it is determined | When it is known |
|---|---|---|
| Traditional Pivot | Central P = (106 + 97 + 100) ÷ 3 = 101. First resistance R1 = 2P − 97 = 105 and first support S1 = 2P − 106 = 96 | After the prior session ends |
| Pivot High / Low | Neighboring bars on both sides confirm a local extreme | A two-bar right window requires two more completed bars |
| [Breakout](/notes/breakout-study/#base) pivot | A trader marks a trigger such as the top of a consolidation | When the zone is drawn. Specify intraday or closing confirmation separately |

For formula-based levels, record the method and reference period. A turning point plotted on an earlier bar may have been impossible to identify at that time. Use the confirmation timestamp in a backtest. [Traditional pivot formulas](https://www.tradingview.com/support/solutions/43000521824-pivot-points-standard/) · [Local highs and lows](https://www.tradingview.com/support/solutions/43000589195-pivot-points-high-low/)

## What if the busiest bar comes later? {#check}

Keep the three representative prices at 100, 106 and 102. Change the volumes to **100, 300 and 100 shares**. Where does the close of 102 now sit relative to each weighted average?

{{< details summary="Show the calculation" >}}
Session VWAP becomes (10,000 + 31,800 + 10,200) ÷ 500 = **104**. The announcement AVWAP becomes (31,800 + 10,200) ÷ 400 = **105**. The close is below both. The series of closing prices is unchanged, so the close-based EMA10 stays at 101.10.
{{< /details >}}

Continue to [volatility and trade review](/notes/trade-review/#atr) or return to the [trading notes](/notes/trading/).
