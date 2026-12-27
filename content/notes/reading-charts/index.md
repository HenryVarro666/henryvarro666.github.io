---
title: "How can a stock gain on a down candle?"
date: 2026-12-26
description: "Draw one day as both a candle and a bar. Then use nine sessions to read volume, draw a trendline and test a breakout."
topics: [trading, personal-finance]
---

Yesterday a stock closed at 99. Today it opened at 103 and closed at 100. The quote shows a **1.01% gain**, yet the chart shows a down candle. Both readings are correct. The quote compares the close with yesterday’s close, while the candle compares it with today’s open. The two examples below use fictional stock prices in U.S. dollars.

## Four prices, two ways to draw them {#ohlc}

A regular candlestick records four prices for its interval, the **open, high, low and close (OHLC)**. Today’s high was 106 and the low was 97. The body runs from 103 to 100, with wicks extending to 106 and 97. Switch to Bars and the vertical line still connects the extremes. The left tick marks the open and the right tick marks the close. [TradingView on candlesticks](https://www.tradingview.com/support/solutions/43000745269-introduction-to-candlestick-charts-and-patterns/) · [OHLC bars](https://www.tradingview.com/support/solutions/43000672403-understanding-bar-charts/)

![A candle and an OHLC bar both show an open of 103, a high of 106, a low of 97 and a close of 100. A dashed line marks the previous close at 99.](ohlc.svg "Figure 1. The stock closed 3 dollars below its open and 1 above the prior close. The body spans 3 dollars out of a 9-dollar range.")

**Did the stock hit 106 before 97, or the other way around?** Either path fits this candle. If a backtest puts both a target and a stop inside the daily range, the daily bar alone cannot establish which triggered first. Inspect minute bars. If both levels fall within a single minute, look for finer data or mark the sequence unknown.

Check the color settings before interpreting the chart. TradingView lets you change the palette and color bars based on the previous close. With that option on, Figure 1 could appear in the up color. An unfinished candle can still change. [Color settings](https://www.tradingview.com/support/solutions/43000473886-the-color-of-bars-or-candlesticks-is-incorrect/)

## What does a tall volume bar tell you? {#volume}

Move the crosshair to a candle and look straight down at Volume for the same interval. For stocks, the height measures shares traded. Colors often track price direction. Every trade has a buyer and a seller, and one color for the whole interval cannot tell you how many shares each side initiated.

| Question | Readout | Example |
|---|---|---|
| How active was today? | Daily volume ÷ mean of the previous 20 full sessions | 1.8 million ÷ 1.2 million = 1.5× |
| Was the opening five minutes unusually busy? | Compare with the same five minutes on prior days | 90,000 ÷ historical mean of 60,000 = 1.5× |
| Where did most shares change hands? | Volume Profile groups trades by price | A longer horizontal bar indicates more volume in that price range |
| How large was the latest trade? | Time & Sales | Read its timestamp, price and shares |

The **Volume MA** line shows a moving average of volume. A 20-bar simple average that includes today has a different denominator from the first example, which uses only previous days. Comparing volume just after the open with a full-day average can make a typical morning look quiet. [Average volume](https://www.tradingview.com/support/solutions/43000745917-how-do-we-calculate-average-volume/) · [Relative Volume at Time](https://www.tradingview.com/support/solutions/43000705489-relative-volume-at-time/)

## Draw a trendline and test a breakout {#levels}

Here is a different sequence of nine daily bars. Cover the last two. Price reached 104 on day 3 and 105 on day 6 before retreating, so mark **104–105** as possible resistance. Connect the lows of 96 on day 2 and 98 on day 5. Extend that line to the right to test for rising support.

![Nine days of prices and volume. The line through the lows on days 2 and 5 reaches 100 on day 8. Day 9 hits 106 but closes at 103, below resistance.](levels.svg "Figure 2. The line rises 2 dollars every three sessions. Day 9 has the most volume and trades above the shaded zone but closes below it.")

1. Select **Trend Line** on the left of TradingView. Click the two lows and extend right. On a linear price scale the line rises 2 dollars every three bars, reaching 100 on day 8. For a descending trendline, connect two successively lower highs.
2. Reveal day 8. Its low of 100 and close of 102 fit the original line. Decide in advance whether a wick or a close counts as a break, and keep the original drawing for review.
3. Reveal day 9. Volume rises to 1.8 million shares and the high reaches 106, but the close is 103. A rule requiring a daily close above 105 did not trigger. Trading through a level, closing above it and holding a later retest are three different observations.

A horizontal zone records past turning prices. The diagonal line gives a reference that changes with time. Either can fail. Check the anchors and extension again after switching to an hourly chart or a logarithmic scale. [Fidelity on trendlines](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/basic-concepts-trend) · [TradingView drawing tool](https://www.tradingview.com/support/solutions/43000518095-trendline-drawing-tool/)

## Find the same data in TradingView and Futu {#workspace}

- **Daily and intraday charts.** Choose 1D in TradingView’s top interval menu for one bar per trading day. To see the path within one day, choose an intraday interval such as five minutes and narrow the visible date range. Check the exchange, time zone, extended hours and price adjustments. [Interval settings](https://www.tradingview.com/support/solutions/43000747934-time-intervals-how-much-market-activity-each-candle-shows/)
- **Legend and watchlist.** Expand the upper-left legend for indicator names, settings and values. Select a Watchlist row on the right to see symbol details below. Toggle indicators individually to identify a white line or a dot in a screenshot. [Legend](https://www.tradingview.com/support/solutions/43000473925-indicator-titles-parameters-values-disappeared-from-the-legend-top-left-corner-of-the-chart/) · [Watchlists](https://www.tradingview.com/support/solutions/43000745825-mastering-the-tradingview-watchlists/)
- **Time & Sales in Futu.** In supported app versions, expand the arrow on a stock’s intraday chart to see individual trades and trade statistics. Futu infers the direction of U.S. trades from quotes at execution time. Candle colors use a separate rule. TradingView’s Volume Profile groups volume by price, so the individual prints cannot be reconstructed from it. [Futu’s classification rules](https://www.futuhk.com/hans/support/topic1_699) · [Volume Profile](https://www.tradingview.com/support/solutions/43000502040-volume-profile-indicators-basic-concepts/)
- **Screens and alerts.** [Deepvue’s screener](https://deepvue.com/features/core-features/screeners/) can narrow a list by price and volume before you inspect individual charts. [MarketSurge trendline alerts](https://marketsurge-files.investors.com/2024/12/StockGuide-End-of-year-2024.pdf#page=29) can flag a crossing. Check separately whether the closing rule held.
- **Charts and orders.** When you find a symbol, separately check broker connectivity, account permissions and order types. Confirm whether the account is live or simulated and review the [difference between a sell stop and a stop limit](/notes/trading-orders/#stop). [Connecting a broker](https://www.tradingview.com/support/solutions/43000784715-finding-your-perfect-broker-on-tradingview/)

## Rebuild a chart from an export {#export}

If your plan offers **Download chart data**, load the desired history first. Download a comma-separated values (CSV) file from the top menu. In a spreadsheet, check that time runs from earliest to latest. Plot closing prices as a line and volume as columns, with separate units and a shared time axis. [TradingView download instructions](https://www.tradingview.com/support/solutions/43000537255-how-to-export-chart-data/)

For a second line, try **where the close falls within each bar’s range**. With high, low and close in columns B, C and D, enter `=IF(B2=C2,NA(),(D2-C2)/(B2-C2))` and fill down. Figure 1 gives (100 − 97) ÷ (106 − 97) = **33.3%**. Skip bars with equal highs and lows. This measure is reproducible. It cannot establish net money inflows or reverse-engineer a proprietary score from a screenshot.

Continue to [moving averages, volume-weighted prices and pivots](/notes/price-indicators/) or return to the [trading notes](/notes/trading/).
