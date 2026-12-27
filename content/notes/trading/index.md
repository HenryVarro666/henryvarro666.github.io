---
title: "Trading notes · From charts to fills and risk"
date: 2026-12-26
description: "Nine guides and two calculators for reading stock charts, comparing option quotes and checking trade results against actual fills."
topics: [trading, personal-finance]
homeNote: true
---

An option worth \$230 yesterday is marked at \$210 today. You paid \$180 for it. That's a \$20 loss today and a \$30 gain since purchase. If the best buyer is offering \$205 and you sell at that price, you realize \$25 before costs. **Which price are you comparing against, and which one can you actually trade at?**

The exercises use hypothetical prices. Try the [option payoff calculator](/notes/option-chain/#calculator), [position size and gap calculator](/notes/trade-review/#calculator) or [download the review log](/notes/trade-review/trade-log.csv).

## Find a field on a trading screen {#screens}

[Open the illustrated exercises](/notes/?collection=trading-screens&lang=en) or start with a number you can't reconcile. All screens use simulated trades.

| What you see | Try this |
|---|---|
| Two charts with different prices | [Move the crosshair through six bars](/notes/market-events/#tape) and [match the legend to the axis](/notes/reading-charts/#workspace). |
| A white line on the volume bars and several bands on price | [Rebuild the volume average](/notes/reading-charts/#volume-ma) and [find the VWAP anchor](/notes/price-indicators/#bands). |
| One strike, two sets of quotes | [Find the call and put](/notes/option-chain/#chain), then [check what the chart below a call tracks](/notes/option-pricing/#stock-chart). |
| A stop line and a list of orders | [Check the order status](/notes/trading-orders/#order-status) and [count the shares covered](/notes/brokerage-accounts/#paper-stop). |
| A green watchlist and a losing account | [Edit three prices and sort the positions](/notes/trade-review/#watchlist). |

## If you have a stock chart {#charts}

| Question | Start here |
|---|---|
| How can a stock gain on a down candle? | [Candlesticks, price bars and volume](/notes/reading-charts/#ohlc) |
| Where does each average start counting? | [Simple, exponential and anchored volume-weighted averages](/notes/price-indicators/#averages) |
| Does clearing yesterday's ceiling also clear today's opening range? | [Replay an opening range breakout](/notes/breakout-study/#opening) |
| Can a volume spike tell you who sold? | [Check filings, industry news and event times](/notes/market-events/#offering) |

Cover the right half of the chart, mark the levels and lows visible at the time, then reveal one more bar. [Work through the chart exercises](/notes/?collection=chart-replay&lang=en)

## If you have an option chain {#options}

Match the expiration and strike first. Then check the bid, ask, size and timestamp. [Reading an option chain](/notes/option-chain/#chain) walks through a three-contract sale when only two can trade at the best bid.

For tomorrow's price, [repricing an option overnight](/notes/option-pricing/#overnight) separates the stock move, time and implied volatility before looking at rolls and expiration day. Move on to an [S&P 500 index butterfly](/notes/spx-butterfly/) to see how the curve of a spread changes as expiration approaches. [Work through option pricing](/notes/?collection=option-payoffs&lang=en)

## If orders and balances don't add up {#execution}

- **The stock crossed the stop but the order is still open.** Check [sessions, triggers and stop-limit orders](/notes/trading-orders/#stop), especially after hours and on expiration day.
- **Selling raised the balance but buying power hasn't recovered.** Check [settlement and margin](/notes/brokerage-accounts/#settlement) and reconcile the trade in a paper account.
- **The chart showed five times the initial risk but the account earned less.** Use the [trade review](/notes/trade-review/#multiples) to reconstruct each addition, partial sale and drawdown.

[Work through orders and risk](/notes/?collection=order-review&lang=en) · [All trading topics](/topics/trading/) · [Personal finance library](/notes/?area=money&lang=en)

These notes are for study and review. Check the broker's current account permissions and contract rules for hours, margin and expiration handling.
