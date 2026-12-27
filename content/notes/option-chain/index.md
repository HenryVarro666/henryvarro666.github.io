---
title: "Reading an option chain from the quote to the final payoff"
date: 2026-12-26
description: "Three calls show a $60 loss today and a $90 gain since purchase. The actual sale earns $70. Here’s how to reconcile all three numbers."
topics: [trading, personal-finance]
---

The stock trades at \$100. The call in the account has a \$102 strike. **How can the call already show a profit?** A buyer can pay for the time left on the contract. If the call cost 1.80 and sells for 2.05 today, one contract earns \$25. Hold it through expiration with the stock still at \$100 and that same contract loses \$180.

## Identify the contract first {#chain}

Here’s a hypothetical U.S. stock option chain. Select the stock and expiration first. This one has 14 days to expiration (DTE). Pick a strike in the middle, then read left for calls or right for puts. A call gives its buyer the right to buy shares at the strike. A put gives its buyer the right to sell them. Quotes here are in dollars per share, with **100 shares per standard contract**, before fees and taxes. For contracts adjusted after a split or merger, check the multiplier and what changes hands at exercise. [Options Industry Council on contract terms](https://www.optionseducation.org/optionsoverview/options-basics)

| Call bid | Call ask | Strike | Put bid | Put ask |
|---:|---:|---:|---:|---:|
| 4.00 | 4.10 | 98 | 2.00 | 2.10 |
| 2.92 | 3.02 | 100 | 2.92 | 3.02 |
| **2.05** | **2.15** | **102** | 4.05 | 4.15 |

At \$100, the 98 call has \$2 of intrinsic value. It’s in the money (ITM). The 100 call is at the money (ATM) and the 102 call is out of the money (OTM). Puts reverse the direction. The 102 put already has \$2 of intrinsic value. The 102 strike sits 2% above the stock price. For a column labeled Distance or Rel. dist., check which reference price and sign convention the platform uses. Reaching the strike and breaking even are two separate calculations. [Intrinsic and time value](https://www.optionseducation.org/optionsoverview/options-pricing)

Compare two calls with the same expiration. At the current asks, the 98 call costs \$410 per contract and breaks even at \$102.10 at expiration. The 102 call costs only \$215 but needs \$104.15 to break even. Next, hold the strike fixed and change the expiration. How much do the extra days cost, and does the event of interest occur before expiration? A strike alone gives no evidence of selling pressure at that level on the stock chart.

## Can a bid for two contracts cover a sale of three? {#quotes}

Focus on the 102 call. Suppose the quote reads **Bid 2.05 × 2, Ask 2.15 × 8**. Buyers show interest in two contracts at the highest bid. Sellers offer eight at the lowest ask. The spread of 0.10 costs \$10 per contract to cross. Buy one at 2.15 and immediately sell it at 2.05 with the quote unchanged, and the spread consumes about 4.65% of the purchase price. [Bid, ask and displayed size](https://www.optionseducation.org/news/understanding-the-bid-and-ask-prices-for-options)

| Field | Example | What it tells you |
|---|---:|---|
| Last | 2.18 | The last trade cleared here. Quotes may have moved since then. |
| Mid | 2.10 | The midpoint estimates value. A buyer may still be hard to find at that price. |
| Volume | 320 | Contracts traded today in this series. |
| Open interest | 1,400 | Outstanding contracts at the reporting cutoff. This count says little about current bid size. |

With a two-sided quote, Robinhood generally uses the midpoint as the mark. With no bids, the screen can still show 0.01. Check the timestamp, bid and size for evidence that a buyer is present. [Robinhood’s options chain fields](https://robinhood.com/us/en/support/articles/options-chain-metrics/)

## How buy and sell limits work {#limits}

Suppose a **Buy to Open** order filled several days ago for three 102 calls at 1.80 each, costing \$540 in total. To exit, **Sell to Close** the same stock, expiration, strike and option type. A Sell to Open order creates a new obligation if assigned. [Opening and closing trades](https://www.optionseducation.org/optionsoverview/leverage-risk)

| Limit order | Price constraint | With the quote above |
|---|---|---|
| Buy at 2.10 | Pay at most 2.10 per share | The ask is 2.15, so the order may wait. |
| Sell at 2.10 | Receive at least 2.10 per share | The midpoint is 2.10 but the highest bid is only 2.05. |
| Sell three at 2.05 | Receive at least \$205 per contract | Only two show on the bid. A partial fill is possible. |

If two sell at 2.05, the third cannot sell at 2.00 under that same limit. Check fills, remaining quantity and order status before replacing the order. A market order can reach the next available price, and thin trading or a halt can delay execution. [Order execution and queues](https://www.optionseducation.org/referencelibrary/faq/trade-entry-execution) · [Trading hours and order types](/notes/trading-orders/#option-hours)

## Down \$60 today and up \$90 since purchase {#profit}

Assume all three calls were in the account yesterday. They closed at 2.30 and are marked at 2.10 today. First value the position before any sale. Then assume two fill at 2.05 and the last one fills at 2.00 after a change to the limit.

| Quantity | Calculation | Dollars |
|---|---|---:|
| Current market value | 2.10 × 100 × 3 | 630 |
| Today’s change | (2.10 − 2.30) × 300 | −60 |
| Unrealized gain since purchase | (2.10 − 1.80) × 300 | +90 |
| Proceeds from the three fills | (2.05 × 2 + 2.00) × 100 | 610 |
| Realized gain after closing | 610 − 540 | **+70** |

The realized return on cost is 70 ÷ 540 ≈ **12.96%**. If only the first two sold, the realized gain would be \$50, with another \$30 unrealized on the last call at a 2.10 mark. On days when the position changes, reconstruct each fill before calculating the day’s gain or loss.

For a decision about holding overnight, compare the two alternatives from today forward. Under the assumed fills, selling now returns **\$610**. If all three calls expire worthless instead, holding leaves the account \$610 behind the sale, even though the loss from the original purchase is \$540. The gain that could have been realized today is also at risk.

## Where does the call break even at expiration? {#expiry}

Take one of the original 102 calls bought for 1.80. At expiration only intrinsic value remains. With the stock at \$103, buying a share at \$102 saves \$1 but that right cost \$1.80. The loss is still \$0.80 per share. **Intrinsic value starts above \$102. This trade breaks even at \$103.80.**

![At expiration the 102 call loses 180 dollars below the strike and breaks even at 103.80. A sale today at a stock price of 100 can earn 25 dollars.](payoff.svg "Figure 1. The line shows profit per contract at expiration. The separate dot shows a sale today at a premium of 2.05.")

| Long position | Profit per share for strike K, final stock price S and premium paid P | Break-even stock price |
|---|---|---|
| Call | max(S − K, 0) − P | K + P |
| Put | max(K − S, 0) − P | K − P |

A 102 put bought for 4.15 breaks even at \$97.85 at expiration. A standalone long option can lose the full premium plus fees. The table assumes any shares from exercise are immediately offset at the same stock price. Holding the resulting stock position exposes the account to further price moves. [Long calls](https://www.optionseducation.org/strategies/all-strategies/long-call) · [Long puts](https://www.optionseducation.org/strategies/all-strategies/long-put)

## Compare closing now with holding to expiry {#calculator}

Choose one long call or put with 100 shares per contract. Enter an assumed fill for the sale today and a separate stock price at expiration. The calculation runs locally in your browser and excludes fees and stock risk after exercise.

The calculator starts with all three sold at 2.05, a gain of 75 dollars. The earlier quote showed demand for only two at that price. Selling the third at 2.00 reduces the gain by five dollars.

{{< trading-lab "option" >}}

[Next, overnight repricing, time decay and rolling](/notes/option-pricing/) · [Trading notes](/notes/trading/)
