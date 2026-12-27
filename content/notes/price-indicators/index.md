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

## Why do three averages look like one? {#settings}

If the legend says `EMA 9 close` three times, the lines overlap exactly. Open the settings for each entry. Under **Inputs**, change its length and source. Under **Style**, set its color and line pattern. For EMA10, EMA21 and SMA50, use Moving Average Exponential twice and Simple Moving Average once. Double EMA and Triple EMA use different formulas. Set optional smoothing to None for the original line alone. [Extra smoothing](https://www.tradingview.com/support/solutions/43000742042-i-see-a-smoothing-section-in-an-indicator-s-settings-what-does-it-do/) · [Triple EMA formula](https://www.tradingview.com/support/solutions/43000591346-triple-ema/)

![Closes start at 100, hold at 110 for ten sessions and then at 102 for five. EMA10 rises and falls fastest.](response.svg "Figure 1. All three averages use identical closing prices. On day 11 the close drops but the 50-day simple average still rises.")

On day 10 EMA10 is about 108.66, EMA21 about 106.14 and SMA50 exactly 102. Why does SMA50 rise to 102.04 on day 11 as the close drops to 102? The oldest price leaving the window was 100. The new one is 102, so the average gains (102 − 100) ÷ 50 = **0.04**. A rising average can coexist with a falling stock.

Some legends show only Moving Averages and three colored values. On the same bar, colors match values to lines, but white, green and purple cannot identify the lengths. Another layout might use EMA10, 20, 50 and 200. Its white line could be the 200-period average or the [volume average below](/notes/reading-charts/#volume-ma). The [ATR and ADR% fields](/notes/trade-review/#atr) describe ranges. For LoD dist., check the script’s denominator for distance from the low of day. A 2-dollar gap above a low of 100 with an ATR of 4 measures 2% of the low or 50% of ATR.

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

![Three closes alongside session VWAP and VWAP anchored at the second bar. The last close of 102 lies between 101.60 and 104.](anchors.svg "Figure 2. Same prices and volumes, different starting points. The times mark the start of each bar. Values are calculated at its end.")

The final close of 102 sits above EMA10 and session VWAP but below the announcement AVWAP. We can say that the price eased from 106 while remaining above the session’s weighted average. **Who still holds the shares?** Suppose someone bought 100 shares at 106 and sold all of them at 102. Now imagine the seller at 102 was someone else. The two trades contribute 20,800 in either case and produce the same average of 104. The original buyer’s position is completely different.

To study possible selling near a prior high, mark a [resistance zone](/notes/reading-charts/#levels) in advance. Record volume, the closing location and any later retest when price returns. Moving the anchor after the fact until a line crosses a turning point defeats the test.

## Do three VWAP lines imply three anchors? {#bands}

Read the name for Session, Auto Anchored or a community author, then inspect Inputs and Style. Two matching lines around a mean may be bands. Extend Figure 2 with a fourth five-minute bar at 09:45. Its high is 98, low 96, close 97 and volume 100 shares.

![Two charts use the same observations. The session VWAP and its two percent bands share an anchor. Highest price and highest volume select the second and first bars respectively.](bands.svg "Figure 3. The left panel places bands 2% above and below session VWAP. The right compares two anchor rules applied to these four bars.")

- **Session VWAP.** The new mean is (50,800 + 9,700) ÷ 600 ≈ 100.83. In percentage mode with a multiplier of 2, the lower band is about 98.82 and the upper about 102.85. A close of 97 sits 1.82 below the lower band. Spacing alone cannot establish a two-standard-deviation setting or predict a return to the mean.
- **Built-in VWAP Auto Anchored.** Choosing the highest high of the last four bars selects 09:35, giving (20,800 + 9,700) ÷ 300 ≈ 101.67. Highest volume selects 09:30, giving 100.83. These are two separate settings. With the Auto anchor period, intraday charts use a session and 1D charts use a month. A rolling window can move the anchor as an old extreme drops out. [Automatic anchor rules](https://www.tradingview.com/support/solutions/43000652199-vwap-auto-anchored/)
- **Community Auto AVWAP.** If four sets of red and green dots accompany `WMA hlc3`, read the script’s explanation of each anchor and weighting rule. WMA usually means weighted moving average. The label does not establish that EMA10 is present. Manually anchor a line at a known event and compare the readings bar by bar. Dot color and vertical ordering cannot date the highs behind them. [Weighted moving averages](https://www.tradingview.com/support/solutions/43000594680-weighted-moving-average/)

## Is a pivot a formula, a turning point or a breakout level? {#pivot}

Take the high of 106, low of 97 and close of 100 from [Figure 1 in the chart guide](/notes/reading-charts/#ohlc). Treat that bar as the previous session to distinguish three common uses.

| Label | How it is determined | When it is known |
|---|---|---|
| Traditional Pivot | Central P = (106 + 97 + 100) ÷ 3 = 101. First resistance R1 = 2P − 97 = 105 and first support S1 = 2P − 106 = 96 | After the prior session ends |
| Pivot High / Low | Neighboring bars on both sides confirm a local extreme | A two-bar right window requires two more completed bars |
| [Breakout](/notes/breakout-study/#base) pivot | A trader marks a trigger such as the top of a consolidation | When the zone is drawn. Specify intraday or closing confirmation separately |

For formula-based levels, record the method and reference period. A turning point plotted on an earlier bar may have been impossible to identify at that time. Use the confirmation timestamp in a backtest. [Traditional pivot formulas](https://www.tradingview.com/support/solutions/43000521824-pivot-points-standard/) · [Local highs and lows](https://www.tradingview.com/support/solutions/43000589195-pivot-points-high-low/)

Return to the [nine-session chart](/notes/reading-charts/#levels). Day 6 reaches 105, above the previous two highs of 103.5 and 102 and the next two highs of 104.5 and 103. A two-bar window on each side confirms the local high only **at the close of day 8**. Day 9 trades through 105 but closes below it. The earlier pivot remains valid and the closing breakout rule remains unmet.

## What if the busiest bar comes later? {#check}

Keep the three representative prices at 100, 106 and 102. Change the volumes to **100, 300 and 100 shares**. Where does the close of 102 now sit relative to each weighted average?

{{< details summary="Show the calculation" >}}
Session VWAP becomes (10,000 + 31,800 + 10,200) ÷ 500 = **104**. The announcement AVWAP becomes (31,800 + 10,200) ÷ 400 = **105**. The close is below both. The series of closing prices is unchanged, so the close-based EMA10 stays at 101.10.
{{< /details >}}

Continue to [volatility and trade review](/notes/trade-review/#atr) or return to the [trading notes](/notes/trading/).
