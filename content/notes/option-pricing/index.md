---
title: "Why a call can lose value when the stock rises"
date: 2026-12-26
description: "The stock rises to $101 in both scenarios. The same 102 call can be worth $2.43 or $1.83 depending on implied volatility. A separate example tracks the cost of rolling."
topics: [trading, personal-finance]
---

A stock trades at \$100 today and rises to \$101 tomorrow. Three calls are worth \$630 today. What will they be worth tomorrow? **A 1% move in the stock leaves two key questions open. How much time remains, and how much will the market pay for future volatility?** In the two scenarios below, the three calls end up worth about \$729 and \$549.

## Does tomorrow start from cost or the previous close? {#overnight}

Take the [example from the option chain](/notes/option-chain/#profit). Three 102 calls cover 100 shares each. They cost 1.80 per share and are marked at 2.10 at today’s close with 14 days left. Assume no trades, fees or taxes over the interval.

| Number on screen | What it measures |
|---|---|
| Original cost of \$540 | Subtract \$540 from current market value for the unrealized gain or loss since purchase. |
| Closing value of \$630 | If today’s close is the reference, subtract \$630 from tomorrow’s value for tomorrow’s change. |
| Next live quote | This informs the next estimate. A sale fixes the proceeds at the actual fill price. |

During trading, bids and asks can update repeatedly while the last trade remains stale. When a stock trades after hours and the option is closed, the screen may show a new stock price beside an old option price. By the next option quote, traders have less time and potentially new information. [Option quote fields](https://robinhood.com/us/en/support/articles/options-chain-metrics/) · [Hours by contract](/notes/trading-orders/#option-hours)

## When does theta come out of the account? {#greeks}

With the stock at \$100, a 102 call has no intrinsic value. All 2.10 is time value. Fix the other assumptions and solve for the annualized volatility that matches the market price. That’s implied volatility (IV), about 38% here. The Greeks on the contract detail screen estimate how the model price changes when an input moves slightly. [Pricing inputs](https://www.optionseducation.org/optionsoverview/options-pricing) · [Understanding the Greeks](https://www.optionseducation.org/advancedconcepts/understanding-options-greeks)

| Greek | Approximate value | Effect per share with other inputs held fixed |
|---|---:|---|
| Delta | 0.410 | A \$1 stock gain adds roughly \$0.410 to the call before adjusting for gamma. |
| Gamma | 0.052 | A \$1 stock gain increases delta by about 0.052. |
| Theta | −0.103 | One day passing takes about \$0.103 off the model price. |
| Vega | 0.076 | An IV rise from 38% to 39% adds about \$0.076. |

For three calls, the estimated one-day effect of time alone is **−0.103 × 100 × 3 ≈ −\$30.90**. There’s no scheduled debit to look for. Theta measures the effect of elapsed time on valuation. Decay often accelerates near the strike as expiration approaches. Models also handle weekends differently, so three times Friday’s theta may do a poor job of explaining Monday’s opening price. [Time decay and weekends](https://www.optionseducation.org/advancedconcepts/theta)

## Two outcomes for a stock price of \$101 {#scenarios}

Start with a quick estimate. One day passes, the stock gains \$1 and IV drops from 38% to 30%, a fall of **8 percentage points**. Delta contributes about 0.410. The increase in delta along the way adds 0.5 × 0.052 × 1² ≈ 0.026. Subtract 0.103 for time and 8 × 0.076 = 0.608 for volatility. The net change is roughly **−0.275**, taking the call from 2.10 to about 1.83. [How gamma works](https://www.optionseducation.org/advancedconcepts/gamma) · [Vega units](https://www.optionseducation.org/advancedconcepts/vega)

Now reprice the call with Black–Scholes. Assume zero interest and dividends and a 365-day year. Today’s 14 days become 13 tomorrow. Today’s model price is about 2.1035. To match a position screen, the table rounds each per-share value to cents before multiplying by 300. This simplified European model leaves out the early exercise feature of American stock options. [Model inputs and limits](https://www.optionseducation.org/advancedconcepts/black-scholes-formula)

| Stock tomorrow | IV | Call per share | Three calls | Change from today | Gain since entry |
|---:|---:|---:|---:|---:|---:|
| 100 | 38% | 2.00 | 600 | −30 | +60 |
| 101 | 38% | 2.43 | 729 | +99 | +189 |
| 101 | 30% | 1.83 | 549 | −81 | +9 |
| 102 | 30% | 2.30 | 690 | +60 | +150 |

![At a stock price of 101, the 38% volatility curve reaches 2.43 and the 30% curve reaches 1.83, on opposite sides of today’s 2.10 mark.](iv.svg "Figure 1. Both curves have 13 days left. Only stock price and implied volatility vary. The horizontal dashed line marks today’s valuation.")

Read the third row carefully. The stock rises, the calls lose \$81 for the day, and the position still shows a \$9 gain since entry. A steep drop in implied volatility, often called an IV crush, can follow an earnings release. Large moves and approaching expiration can change the Greeks themselves. Reprice the option under the new assumptions and compare that estimate with live bids and offers. [Options Industry Council on falling volatility](https://www.optionseducation.org/news/february-office-hours-faqs-option-pricing-strategies-and-market-mechanics)

## Where does the loss go after a roll? {#roll}

Jump ahead and follow **one** original call. Assume it has since fallen to 1.20. A roll closes the existing contract and opens a replacement at the same time. Rolling out moves expiration later. Rolling up or down raises or lowers the strike. Broker and account rules determine whether the two trades can be placed as one order. [Robinhood’s guide to rolling](https://robinhood.com/us/en/support/articles/options-rolling/)

| Trade | Cash flow | What to record |
|---|---:|---|
| Original purchase at 1.80 | −180 | The first call cost \$180. |
| Sell the old call at 1.20 | +120 | The sale realizes a \$60 loss. |
| Buy the same strike at a later expiration for 2.50 | −250 | The new call costs \$250. |

The roll alone costs \$130 net. Including the initial purchase, the total net outlay is **\$310**. At a stock price of \$104.50 at the new expiration, the second call breaks even on its own, leaving the original \$60 loss. Both trades together break even at **\$105.10**. One way to evaluate the new risk is to ask whether the replacement call would be worth risking \$250 on without the old position.

## What risks remain on expiration day? {#zero-dte}

An option with zero days to expiration (0DTE) expires today, even if it first listed weeks ago. Near the strike, gamma can be high enough for a small move through the strike to change delta rapidly. A call that remains out of the money at expiration loses its entire premium. [Gamma near expiration](https://www.optionseducation.org/advancedconcepts/gamma)

Exercising one physically settled 102 call means buying 100 shares at \$102, a **\$10,200** purchase. Check the last trading time, the broker’s deadline for exercise or do-not-exercise instructions, and available buying power. With insufficient funds, a broker may try to close the position before the market closes. Both the fill and its price are uncertain. Some index options settle in cash under different rules. [FINRA on expiration-day risks](https://www.finra.org/investors/insights/zeroing-in-options-trading-strategy) · [Exercise and delivery](https://www.optionseducation.org/optionsoverview/exercising-options)

[Calculate a call or put payoff](/notes/option-chain/#calculator) · [See the intraday curves for an SPX butterfly](/notes/spx-butterfly/) · [Trading notes](/notes/trading/)
