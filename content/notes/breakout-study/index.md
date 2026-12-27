---
title: "How to replay an opening range breakout"
date: 2026-12-26
description: "Separate a daily breakout from an opening range break, then replay two paths that hit the same high in a different order."
topics: [trading, personal-finance]
---

A stock has spent three weeks below \$50. Four minutes after the open, it trades at \$50.10. Has it cleared the high of the first half hour? **Too early to tell.** The trade cleared the old ceiling. The first half hour's high won't be known until 10:00 a.m. Eastern.

## Mark the range on the daily chart {#base}

Suppose the stock advanced from \$36 to \$50. Over the next three weeks the lows came in at \$46, \$47.50 and \$48.80. Each rally stalled near \$50. Draw a horizontal line at \$50 and connect the rising lows to see the narrowing range. Save that chart before revealing the next day. Drawing resistance from a later high would bring the answer into the exercise.

In [Qullamaggie's account of three setups](https://qullamaggie.com/my-3-timeless-setups-that-have-made-me-tens-of-millions/), the breakout starts with a strong advance over the prior one to three months and a pause of roughly two weeks to two months. He also watches how closely price follows rising 10- and 20-day averages. These are the author's criteria for finding examples. Looking only at eventual winners leaves out failed setups that looked just as promising.

## What can you know in the first half hour? {#opening}

The [NYSE opening auction](https://www.nyse.com/trade/auctions) matches a batch of orders, and individual stocks can open after 9:30. A tall first volume bar may include that auction. The bar alone cannot identify the traders. In this example the stock opens at 9:30, the chart includes regular hours only and all times are Eastern.

| Time | Available information | What to record |
|---|---|---|
| 9:30 | Open at \$49.60 | One price |
| 9:34 | High so far of \$50.10 | Above the daily ceiling, range still forming |
| 10:00 | High \$50.15, low \$49.20, 600,000 shares | Freeze the opening range high (ORH) and low (ORL) |
| 10:04 | First break above \$50.15, hypothetical fill at \$50.20 | Keep the trigger and fill in separate columns |

If the **same half hour** averaged 300,000 shares over the preceding 20 sessions, relative volume is 2×. With a [volume-weighted average price (VWAP)](/notes/price-indicators/#vwap) of \$49.80 at 10:00, a \$50.05 print sits \$0.25 above it. A five-minute opening range can produce a different trigger and low. Score that version separately.

![A minute trace crosses the old ceiling at 09:34 and the newly fixed opening high at 10:04.](opening.svg "Figure 1. Cover the plot to the right of 09:34. The old ceiling is already known. The shaded interval is still forming.")

How can volume be running at twice its usual pace while the latest bars look quiet? Suppose 100,000 of those 600,000 shares traded in the last five minutes, against a typical 150,000 then. **Cumulative relative volume is 2×, yet the final interval is only 0.67×.** Match both the time and the length of each window. [TradingView's two relative volume modes](https://www.tradingview.com/support/solutions/43000705489-relative-volume-at-time/) use this distinction.

To investigate a busy first hour, separate the [opening cross](https://www.nasdaq.com/docs/2020/04/03/openclose_faqs.pdf) from subsequent trades. Overnight orders may meet at one price in the auction. Continuous trading can then reflect responses to news or orders split over time. Compare the auction print, the next five minutes and the rest of the hour separately. None of these totals identifies a particular algorithm.

## Two paths after the same breakout {#paths}

![Both paths start at 50.20. One reaches the target first, the other hits the stop first.](paths.svg "Figure 2. Entry at 50.20, initial stop at 49.20 and a 5R level of 55.20. Both paths touch 55.20. Only one gets there before the stop.")

Use the low known at entry, \$49.20, as a simulated stop. The initial risk per share is \$1, or 1R. Path A reaches \$55.20 on day four. Path B touches \$49.20 on day two and \$55.20 on day five. If the stop on B filled at its trigger, the trade ended at −1R. A query for the highest price in ten sessions would count both paths as wins.

A daily bar that spans both levels cannot tell you which came first. Look for finer data. If the order is still uncertain, flag it and compute optimistic and conservative outcomes separately. For a gap through the stop, consider [where a fill was possible](/notes/trading-orders/#stop).

## Day trades, swings and trading half a position {#horizon}

A day trader closes the trade within the day. A swing may run for days or weeks. The opening signal sets the clock, while overnight news, gaps and the exit rule change the outcome. See [broker margin rules](/notes/brokerage-accounts/#intraday) for how a U.S. account treats an intraday round trip.

What does trading half a position mean? Start with 100 shares. Sell 50 at \$51 and buy them back at \$50.40. The share count is unchanged and you have \$30 more cash than if you had held. Buying back at \$51.80 leaves you \$40 behind. Buying first temporarily increases exposure. This comparison ignores fees and taxes, and the restored 100 shares still carry price risk.

For a swing, turn the author's idea of selling a third to a half after three to five days and trailing the rest into a testable rule. For example, schedule half for the fourth close. After the first close below the 10-day average, sell the balance at the next open. Specify the orders in advance. Observing a closing price and then assuming a fill at that close introduces hindsight.

| Replay starting with 100 shares | Shares while waiting | Second fill needed to restore 100 | Cash difference vs holding |
|---|---:|---|---:|
| Sell 50 at 51 first | 50 | Buy 50 at 50.40 | +\$30 |
| Buy 50 at 50.40 first | 150 | Sell 50 at 51 | +\$30 |
| Buy 50 at 50.40 first | 150 | Sell 50 at 49.60 | −\$40 |

The second route ties up an extra \$2,520. If price drops one dollar before the second fill, the interim loss on 150 shares is \$150 versus \$50 for the sell-first route. Keep the original lot and the intraday fills separate. A cash difference alone does not establish a broker's tax basis.

Closing the same day removes the overnight holding period. An option still has a changing [time value and implied volatility](/notes/option-pricing/#greeks) during the session. Near [expiration](/notes/option-pricing/#zero-dte), even the broker's last trading window may be earlier than the stock close.

## Two other setups to file separately {#setups}

![Compare consolidation, a news gap and a steepening rally that reverses.](setups.svg "Figure 3. Hide the last few bars. Which feature could you have recorded before the outcome?")

| Setup | Evidence at the time | Counterexample to keep |
|---|---|---|
| Breakout | Prior rise, boundaries, volume at the same time of day | Close back in the range |
| Episodic pivot | Announcement time, gap from prior close, opening volume | Earnings gap that fades |
| Parabolic reversal | Acceleration, first break and rebound | A pause followed by another surge |

The author looks for an upward gap of at least 10% on heavy volume in an episodic pivot. The threshold is a research choice. The size of a gap alone can't establish an earnings surprise. A parabolic reversal can involve shorting a rising security, where [the potential loss is uncapped](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-51).

One useful split is **first break versus retest**. In this exercise a trade at 50.20 triggers the first rule. A second rule waits for a pullback to 50.15 followed by a five-minute close above it. A straight run never offers the second entry. If price slips back under 50 and closes there, log the failed break too. Keep the two candidate lists separate, including moves that ran away without a fill.

Keep wins, failures and unfilled orders in the [review log](/notes/trade-review/#journal). [Trading notes](/notes/trading/)
