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

If the next mark opens at 1.90, three calls are worth \$570. That’s **down \$60 overnight and up \$30 since purchase**. A sufficiently low opening quote could put the position below both reference values. Check the [position and quote side by side](/notes/option-chain/#profit) before interpreting an overnight move.

## When does theta come out of the account? {#greeks}

With the stock at \$100, a 102 call has no intrinsic value. All 2.10 is time value. Fix the other assumptions and solve for the annualized volatility that matches the market price. That’s implied volatility (IV), about 38% here. The Greeks on the contract detail screen estimate how the model price changes when an input moves slightly. [Pricing inputs](https://www.optionseducation.org/optionsoverview/options-pricing) · [Understanding the Greeks](https://www.optionseducation.org/advancedconcepts/understanding-options-greeks)

| Greek | Approximate value | Effect per share with other inputs held fixed |
|---|---:|---|
| Delta | 0.410 | A \$1 stock gain adds roughly \$0.410 to the call before adjusting for gamma. |
| Gamma | 0.052 | A \$1 stock gain increases delta by about 0.052. |
| Theta | −0.103 | One day passing takes about \$0.103 off the model price. |
| Vega | 0.076 | An IV rise from 38% to 39% adds about \$0.076. |

For three calls, the estimated one-day effect of time alone is **−0.103 × 100 × 3 ≈ −\$30.90**. There’s no scheduled debit to look for. Theta measures the effect of elapsed time on valuation. Decay often accelerates near the strike as expiration approaches. Models also handle weekends differently, so three times Friday’s theta may do a poor job of explaining Monday’s opening price. [Time decay and weekends](https://www.optionseducation.org/advancedconcepts/theta)

After selling two contracts, the remaining one has about **−\$10.30** of daily theta if the per-share reading hasn’t changed. Check whether the screen already reports a total for the position before multiplying. On Robinhood, open the contract’s [chain metrics](https://robinhood.com/us/en/support/articles/options-chain-metrics/) and select the Greeks. To compare decay across premiums, 0.103 ÷ 2.10 ≈ 4.9% for this snapshot. The same dollar theta would matter much less on a \$10 option.

A 52-week IV percentile of 80 means that on 80% of the sampled days the relevant closing IV was lower than today’s reading. Historical volatility measures past price variation. A dash in either field means the reading needs checking. Treating it as zero would distort the comparison. [Interactive Brokers on volatility percentiles](https://www.interactivebrokers.com/en/general/tws-notes-975.php)

## Comparing calls with different strikes and dates {#compare}

A watchlist might show **104 call, seven days left** and **102 call, fourteen days left** for the same stock. Both the strike and the clock changed. Fill in the other two combinations to see the cost of each change. The examples use a \$100 stock, 38% IV across the grid, zero interest and dividends and a 365-day year, with the [Black–Scholes model](https://www.optionseducation.org/advancedconcepts/black-scholes-formula).

![A seven-day 104 call costs 0.71 in the model. The seven-day 102 call costs 1.27 and the fourteen-day 102 call costs 2.10.](compare.svg "Figure 1. The highlighted boxes are the two watchlist entries. Each break-even assumes a purchase at the displayed model price.")

Read **across** the seven-day row. Lowering the strike from 104 to 102 adds 0.56 per share. Read **down** the 102 column. The extra week adds another 0.83. That’s \$139 more per contract in total. An event ten days away falls after one expiration and before the other. Check actual spreads, the event date and the price move required at each expiration before comparing the two premiums.

At a stock price of \$103, the 102 call would be in the money at expiration yet lose \$1.10 a share if bought for 2.10. A model’s **chance of profit** depends on the assumed premium and break-even. The probability of finishing in the money asks only whether the stock finishes above \$102. A position previously bought at 1.80 has its own break-even of \$103.80. [How the probability estimates differ](https://robinhood.com/us/en/support/articles/options-chain-metrics/)

## Two outcomes for a stock price of \$101 {#scenarios}

Start with a quick estimate. One day passes, the stock gains \$1 and IV drops from 38% to 30%, a fall of **8 percentage points**. Delta contributes about 0.410. The increase in delta along the way adds 0.5 × 0.052 × 1² ≈ 0.026. Subtract 0.103 for time and 8 × 0.076 = 0.608 for volatility. The net change is roughly **−0.275**, taking the call from 2.10 to about 1.83. [How gamma works](https://www.optionseducation.org/advancedconcepts/gamma) · [Vega units](https://www.optionseducation.org/advancedconcepts/vega)

Now reprice the call with Black–Scholes. Assume zero interest and dividends and a 365-day year. Today’s 14 days become 13 tomorrow. Today’s model price is about 2.1035. To match a position screen, the table rounds each per-share value to cents before multiplying by 300. This simplified European model leaves out the early exercise feature of American stock options. [Model inputs and limits](https://www.optionseducation.org/advancedconcepts/black-scholes-formula)

| Stock tomorrow | IV | Call per share | Three calls | Change from today | Gain since entry |
|---:|---:|---:|---:|---:|---:|
| 100 | 38% | 2.00 | 600 | −30 | +60 |
| 101 | 38% | 2.43 | 729 | +99 | +189 |
| 101 | 30% | 1.83 | 549 | −81 | +9 |
| 102 | 30% | 2.30 | 690 | +60 | +150 |

![At a stock price of 101, the 38% volatility curve reaches 2.43 and the 30% curve reaches 1.83, on opposite sides of today’s 2.10 mark.](iv.svg "Figure 2. Both curves have 13 days left. Only stock price and implied volatility vary. The horizontal dashed line marks today’s valuation.")

Read the third row carefully. The stock rises, the calls lose \$81 for the day, and the position still shows a \$9 gain since entry. A steep drop in implied volatility, often called an IV crush, can follow an earnings release. Large moves and approaching expiration can change the Greeks themselves. Reprice the option under the new assumptions and compare that estimate with live bids and offers. [Options Industry Council on falling volatility](https://www.optionseducation.org/news/february-office-hours-faqs-option-pricing-strategies-and-market-mechanics)

## Is the chart showing the stock or the call? {#stock-chart}

A positions row can name a call while the chart below shows the stock. Read the chart title, price scale and time interval. A one-day view can contain five-minute candles. The example aligns each bar’s **end time** with a separately modeled premium for the 102 call.

![The last three stock bars rise from 99.50 to 100. The 102 call falls from 2.21 to 2.10 as IV drops from 42% to 38%.](tape.svg "Figure 3. Simulated stock trades above and modeled call prices below. The bars under the candles count shares. The shaded period runs from 15:45 to 16:00 Eastern.")

- **Upper panel.** The last five-minute candle opens at 99.90, reaches 100.20 and 99.75, then closes at 100.00. Its volume of 48 K means 48,000 shares. A later live quote may differ from that close. A rebound from the earlier low still falls short of the first peak. Mark it as a [level to revisit](/notes/reading-charts/#levels), separate from the contract strike.
- **Lower panel.** The call has 14 days left at 16:00. Reprice it at 15:45 with fifteen extra minutes and IV of 42%, then at 16:00 with IV of 38%. The stock gains \$0.50 while the model premium slips from 2.21 to 2.10. The observed change in a real premium would require its own quotes. The stock candles alone cannot establish the IV path.

For an actual chart, record the time zone, whether quotes are delayed, and whether the option chart uses trades or marks. Thin trading can leave a stale Last beside a changing bid and ask. A large candle in the contract chart gives no assurance that the entire position can sell near its high. [Option quote size and spreads](https://www.optionseducation.org/news/understanding-the-bid-and-ask-prices-for-options)

## Where does the loss go after a roll? {#roll}

Check the order legs. A [sell-to-close ticket](/notes/option-chain/#ticket) with no new purchase simply reduces the existing long position. For a long call roll, look for a sale of the old call and a purchase of a different one. Check both fills before recording the net debit or credit.

Jump ahead and follow **one** original call. Assume it has since fallen to 1.20. A roll closes the existing contract and opens a replacement at the same time. Rolling out moves expiration later. Rolling up or down raises or lowers the strike. Broker and account rules determine whether the two trades can be placed as one order. [Robinhood’s guide to rolling](https://robinhood.com/us/en/support/articles/options-rolling/)

| Trade | Cash flow | What to record |
|---|---:|---|
| Original purchase at 1.80 | −180 | The first call cost \$180. |
| Sell the old call at 1.20 | +120 | The sale realizes a \$60 loss. |
| Buy the same strike at a later expiration for 2.50 | −250 | The new call costs \$250. |

The roll alone costs \$130 net. Including the initial purchase, the total net outlay is **\$310**. At a stock price of \$104.50 at the new expiration, the second call breaks even on its own, leaving the original \$60 loss. Both trades together break even at **\$105.10**. One way to evaluate the new risk is to ask whether the replacement call would be worth risking \$250 on without the old position.

## What risks remain on expiration day? {#zero-dte}

An option with zero days to expiration (0DTE) expires today, even if it first listed weeks ago. Near the strike, gamma can be high enough for a small move through the strike to change delta rapidly. A call that remains out of the money at expiration loses its entire premium. [Gamma near expiration](https://www.optionseducation.org/advancedconcepts/gamma)

For a separate example, hold the stock exactly at \$102 with IV fixed at 38% under the same model. With six hours left, the 102 call is worth about 0.40 per share. At one hour it is about 0.17, at fifteen minutes about 0.08, and at expiration zero. A flat stock price can still cost the buyer the entire premium. These are model snapshots using a 365-day clock.

Exercising one physically settled 102 call means buying 100 shares at \$102, a **\$10,200** purchase. Check the last trading time, the broker’s deadline for exercise or do-not-exercise instructions, and available buying power. With insufficient funds, a broker may try to close the position before the market closes. Both the fill and its price are uncertain. Some index options settle in cash under different rules. [FINRA on expiration-day risks](https://www.finra.org/investors/insights/zeroing-in-options-trading-strategy) · [Exercise and delivery](https://www.optionseducation.org/optionsoverview/exercising-options)

[Calculate a call or put payoff](/notes/option-chain/#calculator) · [See the intraday curves for an SPX butterfly](/notes/spx-butterfly/) · [Trading notes](/notes/trading/)
