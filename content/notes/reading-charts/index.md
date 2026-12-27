---
title: "How can a stock gain on a down candle?"
date: 2026-12-26
description: "Draw one day as both a candle and a bar. Then use nine sessions to read volume, draw a trendline and test a breakout."
topics: [trading, personal-finance]
---

Yesterday a stock closed at 99. Today it opened at 103 and closed at 100. The quote shows a **1.01% gain**, yet the chart shows a down candle. Both readings are correct. The quote compares the close with yesterday’s close, while the candle compares it with today’s open. The examples below use fictional stock prices in U.S. dollars.

## Four prices, two ways to draw them {#ohlc}

A regular candlestick records four prices for its interval, the **open, high, low and close (OHLC)**. Today’s high was 106 and the low was 97. The body runs from 103 to 100, with wicks extending to 106 and 97. Switch to Bars and the vertical line still connects the extremes. The left tick marks the open and the right tick marks the close. [TradingView on candlesticks](https://www.tradingview.com/support/solutions/43000745269-introduction-to-candlestick-charts-and-patterns/) · [OHLC bars](https://www.tradingview.com/support/solutions/43000672403-understanding-bar-charts/)

![A candle and an OHLC bar both show an open of 103, a high of 106, a low of 97 and a close of 100. A dashed line marks the previous close at 99.](ohlc.svg "Figure 1. The stock closed 3 dollars below its open and 1 above the prior close. The body spans 3 dollars out of a 9-dollar range.")

**Did the stock hit 106 before 97, or the other way around?** Either path fits this candle. If a backtest puts both a target and a stop inside the daily range, the daily bar alone cannot establish which triggered first. Inspect minute bars. If both levels fall within a single minute, look for finer data or mark the sequence unknown.

Check the color settings before interpreting the chart. TradingView lets you change the palette and color bars based on the previous close. With that option on, Figure 1 could appear in the up color. An unfinished candle can still change. [Color settings](https://www.tradingview.com/support/solutions/43000473886-the-color-of-bars-or-candlesticks-is-incorrect/)

The upper wick in Figure 1 spans 106 − 103 = 3 and the lower wick spans 100 − 97 = 3. Move the close to 103 and the body shrinks to a doji, a cross with equal opening and closing prices. The range is still 9. Two similar endpoints can hide a turbulent day.

## What does a tall volume bar tell you? {#volume}

Move the crosshair to a candle and look straight down at Volume for the same interval. For stocks, the height measures shares traded. Colors often track price direction. Every trade has a buyer and a seller, and one color for the whole interval cannot tell you how many shares each side initiated.

| Question | Readout | Example |
|---|---|---|
| How active was today? | Daily volume ÷ mean of the previous 20 full sessions | 1.8 million ÷ 1.2 million = 1.5× |
| Was the opening five minutes unusually busy? | Compare with the same five minutes on prior days | 90,000 ÷ historical mean of 60,000 = 1.5× |
| Where did most shares change hands? | Volume Profile groups trades by price | A longer horizontal bar indicates more volume in that price range |
| How large was the latest trade? | Time & Sales | Read its timestamp, price and shares |

The **Volume MA** line shows a moving average of volume. A 20-bar simple average that includes today has a different denominator from the first example, which uses only previous days. Comparing volume just after the open with a full-day average can make a typical morning look quiet. [Average volume](https://www.tradingview.com/support/solutions/43000745917-how-do-we-calculate-average-volume/) · [Relative Volume at Time](https://www.tradingview.com/support/solutions/43000705489-relative-volume-at-time/)

Adjacent timestamps of 09:30, 10:35 and 11:40 indicate 65-minute spacing. Six such bars fit a full 390-minute U.S. regular session. If the first bar is tall every morning, compare it with other opening bars. When one volume bar towers over its neighbors, follow the vertical crosshair to the matching candle. Heavy turnover can accompany a tiny body. The preceding bar’s advance belongs to the preceding bar. [U.S. trading hours](/notes/trading-orders/#sessions)

## Draw a trendline and test a breakout {#levels}

Here is a different sequence of nine daily bars. Cover the last two. Price reached 104 on day 3 and 105 on day 6 before retreating, so mark **104–105** as possible resistance. Connect the lows of 96 on day 2 and 98 on day 5. Extend that line to the right to test for rising support.

![Nine days of prices and volume. The line through the lows on days 2 and 5 reaches 100 on day 8. Day 9 hits 106 but closes at 103, below resistance.](levels.svg "Figure 2. The line rises 2 dollars every three sessions. Day 9 has the most volume and trades above the shaded zone but closes below it.")

1. Select **Trend Line** on the left of TradingView. Click the two lows and extend right. On a linear price scale the line rises 2 dollars every three bars, reaching 100 on day 8. For a descending trendline, connect two successively lower highs.
2. Reveal day 8. Its low of 100 and close of 102 fit the original line. Decide in advance whether a wick or a close counts as a break, and keep the original drawing for review.
3. Reveal day 9. Volume rises to 1.8 million shares and the high reaches 106, but the close is 103. A rule requiring a daily close above 105 did not trigger. Trading through a level, closing above it and holding a later retest are three different observations.

A horizontal zone records past turning prices. The diagonal line gives a reference that changes with time. Either can fail. Check the anchors and extension again after switching to an hourly chart or a logarithmic scale. [Fidelity on trendlines](https://www.fidelity.com/learning-center/trading-investing/technical-analysis/basic-concepts-trend) · [TradingView drawing tool](https://www.tradingview.com/support/solutions/43000518095-trendline-drawing-tool/)

Selecting a drawn line exposes its two handles. Drag the right handle into blank space beyond the last candle and its date and price are simply drawing coordinates. To check the slope, enter two observed lows under **Coordinates** and extend right. Use a horizontal line for a fixed price. A dashed guide that moves with the pointer belongs to the crosshair.

## Why TradingView shows three different prices {#workspace}

Select **1D** in the top interval menu and place the crosshair on day 8 of Figure 2. The range controls at the bottom set how much history you see. Read the interval next to the symbol to see how much time each bar covers. [Interval settings](https://www.tradingview.com/support/solutions/43000747934-time-intervals-how-much-market-activity-each-candle-shows/)

![The crosshair shows a close of 102 and volume of 600,000 for day 8. The latest bar closes at 103. The chart also shows bid and ask quotes and a watchlist.](workspace.svg "Figure 3. The status line follows the crosshair on day 8. The right edge and watchlist show the last bar. The same vertical guide crosses volume and its three-day average.")

1. **Status line.** Enable the symbol and OHLC values in the chart’s Status line settings. The close of 102 belongs to day 8 under the cursor. Expand the numbered control at the upper left to inspect indicator names, inputs and values. One indicator can draw several lines. [Status line](https://www.tradingview.com/support/solutions/43000748166-how-to-configure-your-supercharts/) · [Legend](https://www.tradingview.com/support/solutions/43000473925-indicator-titles-parameters-values-disappeared-from-the-legend-top-left-corner-of-the-chart/)
2. **Last price and quotes.** The last bar closes at 103. With a bid of 102.98 and an ask of 103.02, the 0.04 between SELL and BUY is the spread. Those current quotes cannot reconstruct an executable price on day 8. [Where to read the spread](https://www.tradingview.com/support/solutions/43000479982-where-can-i-see-the-spread/)
3. **Watchlist and details.** Use Add section in the right-hand Watchlist to group symbols. Display Last, Chg% and Vol. Select a row to open its Symbol details below. A 30-day average volume there can differ from a three-day volume average on the chart. [Watchlist settings](https://www.tradingview.com/support/solutions/43000745825-mastering-the-tradingview-watchlists/)

## Recreate the white line over volume {#volume-ma}

Choose **Volume** under built-in technical indicators. In its settings show Volume MA and adjust the length and color. Check three bars first. On day 8, (1,050 + 800 + 600) ÷ 3 gives about **817 thousand shares**. On day 9, (800 + 600 + 1,800) ÷ 3 gives **1,067 thousand**. Then set the desired length. If evenly spaced blue rings appear on both the columns and the line, click a blank area to deselect and hide each layer in the Object Tree. Circles that vanish on deselection are interface markers, with no trading implication. [Object Tree](https://www.tradingview.com/support/solutions/43000484389-how-to-restore-hidden-drawings-indicators-charts/)

{{< market-screen "volume" >}}

Use the nine days from Figure 2. Choose **MA 5**. The line starts on day 5 and ends at 990,000 shares. Toggle the selection markers. The blue circles change while the values stay put. This simulates a selection, which you can test by deselecting the indicator on your own chart. The line is light in dark mode and dark on a light background. Return to MA 3 to check the arithmetic above. In the calculation, 990K means 990,000 shares.

| Search result | What it measures | Unit |
|---|---|---|
| Volume / Volume MA | Shares traded on this bar / mean over several bars | Shares |
| Volume Weighted Moving Average (VWMA) | Prices weighted by volume over a rolling window | Dollars |
| Volume Weighted Average Price (VWAP) | Cumulative volume-weighted price from an anchor | Dollars |

If a video still looks different, match the symbol, exchange feed, dates, adjustments, extended hours, interval and averaging length before changing the overlay or pane height. K denotes thousands and M denotes millions. 1.8M and 1,800K can label the same volume bar. [VWMA windows](https://www.tradingview.com/support/solutions/43000592293-volume-weighted-moving-average-vwma/) · [U.S. market data feeds](https://www.tradingview.com/support/solutions/43000473924-is-us-stock-market-data-free-by-default/)

## From individual trades to Futu’s summary {#tape}

In supported versions of Futu, expand the arrow on a stock’s intraday chart for **Time & Sales** and **Trade Statistics**. The five-minute candle on the left compresses an interval into four prices. The tape on the right can show several trades within one second. Suppose only four trades occur and the national best bid and offer (NBBO) stay at 99.98 and 100.02 throughout. [Futu’s classification and summary rules](https://www.futuhk.com/hans/support/topic1_699)

![Four trades grouped by their quotes. The ask accounts for 300 shares, the bid for 100 and the midpoint for 100.](tape.svg "Figure 4. Read the time, price and size of each trade on the left and the totals by side on the right. Use arrows and labels because colors can change.")

Switch to Trade Statistics and match the date and session. Of 500 shares traded, the two trades at the ask total 300 shares, or **60%** classified as buyer-initiated here. The 100 shares at the bid count as seller-initiated. The other 100 traded at the midpoint and are neutral. Group by price instead and turnover at 100.02 is 300 × 100.02 = **30,006 dollars**. Real quotes move, so use the quote at the time of each trade.

TradingView’s [Volume Profile](https://www.tradingview.com/support/solutions/43000502040-volume-profile-indicators-basic-concepts/) shows where volume clustered by price. For buy and sell classifications by price inside each bar, check the [Volume Footprint counting rules](https://www.tradingview.com/support/solutions/43000800526-volume-footprint-charts-how-trades-are-counted/). They may use exchange flags, quotes or changes in trade price, and may exclude small trades. Neither summary preserves the sequence of individual prints.

## Count charts and indicators before choosing tools {#tools}

- **Layout.** A daily chart next to a five-minute chart requires two charts. Three separate averages, Volume and one range indicator add up to five indicators per chart. One [Moving Average Ribbon](/notes/price-indicators/#averages) for all three averages brings that count down to three. When comparing Essential, Plus, Premium and Ultimate, also check alert limits, historical coverage and exchange data permissions. [Current TradingView plans](https://www.tradingview.com/pricing/)
- **Screens and alerts.** [Deepvue’s screener](https://deepvue.com/features/core-features/screeners/) can narrow a list by price and volume before you inspect individual charts. [MarketSurge trendline alerts](https://marketsurge-files.investors.com/2024/12/StockGuide-End-of-year-2024.pdf#page=29) can flag a crossing. Check separately whether the closing rule held.
- **Charts and orders.** For a Robinhood or moomoo account, check the trading panel for a broker connection in your region, then check account permissions and order types. Seeing the same symbol does not imply both brokers connect. Confirm whether the account is live or simulated and review the [difference between a sell stop and a stop limit](/notes/trading-orders/#stop). [Connecting a broker](https://www.tradingview.com/support/solutions/43000784715-finding-your-perfect-broker-on-tradingview/)

## Rebuild a chart from an export {#export}

If your plan offers **Download chart data**, load the desired history first. Download a comma-separated values (CSV) file from the top menu. In a spreadsheet, check that time runs from earliest to latest. Plot closing prices as a line and volume as columns, with separate units and a shared time axis. [TradingView download instructions](https://www.tradingview.com/support/solutions/43000537255-how-to-export-chart-data/)

For a second line, try **where the close falls within each bar’s range**. With high, low and close in columns B, C and D, enter `=IF(B2=C2,NA(),(D2-C2)/(B2-C2))` and fill down. Figure 1 gives (100 − 97) ÷ (106 − 97) = **33.3%**. Skip bars with equal highs and lows. This measure is reproducible. It cannot establish net money inflows or reverse-engineer a proprietary score from a screenshot.

![The same nine closes plotted against each close’s location in its daily range. From day 8 to 9 the close rises but its location falls.](score.svg "Figure 5. The nine sessions from Figure 2. Read the solid line in dollars on the left and the dashed line in percent on the right.")

[Download the nine practice bars](/notes/reading-charts/bars.csv). Day 8 closes at 102, or 66.7% of the way up its range. Day 9 closes at 103 but only reaches 40% of its range because the high rose to 106. When reading a dual-axis chart such as **AlgoFlow vs Price**, check the right axis, formula and time window too. A crossing or divergence cannot identify institutional accumulation, hedging or intent.

In TradingView’s Pine Script editor, the same measure is `high == low ? na : 100 * (close - low) / (high - low)`. Use `plot()` in a separate pane. For a third-party score, obtain an authorized series and its timestamps before plotting it alongside prices. [Pine Script plotting guide](https://www.tradingview.com/pine-script-docs/visuals/plots/)

Continue to [moving averages, volume-weighted prices and pivots](/notes/price-indicators/) or return to the [trading notes](/notes/trading/).
