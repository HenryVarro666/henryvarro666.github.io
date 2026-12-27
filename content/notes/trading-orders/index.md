---
title: "The stock fell through my stop after hours. Why do I still own it?"
date: 2026-12-26
description: "Follow a sell stop and a stop limit through an overnight gap. Check Robinhood’s stock and option sessions, partial fills and expiration-day cutoffs."
topics: [trading, personal-finance]
---

Suppose you buy 20 shares at \$50 and place a sell stop at \$48. After hours, the stock drops to \$45. Your account still shows all 20 shares. That can happen on Robinhood in the U.S. **Stock stops execute during regular hours only. The \$48 sets the trigger.** If the shares sell at \$44.80 after the next open, the loss is \$104, well above the \$40 estimated at the stop. The examples use hypothetical quotes and ignore taxes and fees. [Robinhood’s stop order rules](https://robinhood.com/us/en/support/articles/stop-order/)

## When can a stock order fill? {#sessions}

These times are for a U.S. Robinhood account on a full trading day, in Eastern Time (ET). Check eligibility for each stock or exchange-traded fund (ETF). Holidays, early closes and trading halts can shorten the available window. [Extended hours](https://robinhood.com/us/en/support/articles/extendedhours-trading/) · [24 Hour Market rules](https://robinhood.com/us/en/support/articles/24hour-market/)

| Session | ET | What to check |
|---|---|---|
| Pre-market | 07:00–09:30 | Is the symbol eligible, and does the order allow extended hours? |
| Regular | 09:30–16:00 | Standard stock market orders and stops execute here |
| After-hours | 16:00–20:00 | Eligible fractional shares trade only until 19:30 |
| Overnight | 20:00–07:00 the next day | The 24 Hour Market accepts whole-share limit orders on select symbols, generally from Sunday at 20:00 through Friday at 20:00 |

**Trading session and time in force are separate settings.** A good-for-day (GFD) limit order with a price you set for regular hours normally expires at 16:00. A whole-share limit order that includes extended hours can stay open until 20:00. A good-til-canceled (GTC) instruction can carry an order into another day while keeping the same eligible sessions. Check the broker’s final expiration date on the review screen.

## Who is bidding for the shares after hours? {#after-hours}

Suppose the last trade at 17:10 was \$45.40. The highest bid is now \$45.00, the lowest ask is \$45.60 and the spread is \$0.60. To sell 20 shares, look at the size available at \$45.00. The last trade was higher, but current buyers may be willing to pay only \$45.00. [U.S. Securities and Exchange Commission guide to order types](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-14)

1. On the stock page, select **Trade → Sell** and check the available quantity. An existing stop can tie up the same shares. Look under **History → Pending**. A fill can occur before cancellation takes effect. Once canceled, the old stop no longer applies. [Insufficient shares](https://robinhood.com/us/en/support/articles/why-did-i-receive-a-not-enough-shares-error/) · [Canceling or replacing orders](https://robinhood.com/us/en/support/articles/canceling-a-pending-order/)
2. Select **Limit Order**. Enter the quantity and minimum price per share you would accept. A buy limit sets the maximum you will pay. Choose **Extended hours** and review the time in force. If you used a share- or dollar-based shortcut, check the preset limit on the review screen. [Selling shares on Robinhood](https://robinhood.com/us/en/support/articles/selling-a-stock/)
3. At a \$45.00 sell limit, if only eight shares can fill at that price, the remaining 12 may stay open. A \$45.40 limit waits for a buyer willing to pay at least \$45.40. Check the filled quantity, average fill price and remaining quantity to reconcile your position.

![A sell limit for 20 shares with eight available at the best bid and 12 shares left open.](sell-ticket.svg "A hypothetical ticket at 17:10 ET. Each block represents a share. The visible bid can change before the order arrives.")

If eight shares bought at \$50 sell at \$45, the **\$360 proceeds** include a **\$40 realized loss**. The 12 unsold shares still move with the market. In the other direction, a \$45.40 buy limit would sit below the \$45.60 ask. Even though the last trade was at your limit, the current seller is asking for more.

A market order takes the best prices available when it executes and can fill across several price levels. Robinhood queues stock market orders received after hours or overnight for the next regular open. A **Queued** status means you still have the exposure while the order waits. [How sessions affect execution](https://robinhood.com/us/en/support/articles/extendedhours-trading/)

## Reading Filled and Queued on the same screen {#order-status}

Consider a separate case with no manual sale. In Robinhood Legend, open **Recent orders**, then match the symbol, side, status and quantity on each row. The list can be sorted by status, so use timestamps to establish the sequence. Add columns from the widget menu and check the order details for the trigger, expiration and eligible session. [Legend widgets and columns](https://robinhood.com/us/en/support/articles/widgets-in-robinhood-legend/)

![A market buy filled for 20 shares. A queued stop sell shows zero sold. The chart menu offers two different sell instructions.](order-status.svg "The two rows at the top show order history. The chart menu below offers two alternatives.")

A **Filled Buy** confirms the purchase. A **Queued Sell** with 0 of 20 filled records no sale yet. That label alone cannot establish whether the broker is already monitoring a trigger. A stop submitted after hours may still be waiting for regular trading to resume. A line marked **STP** on the chart shows an order level. Check executions and the position quantity before treating the shares as sold. Compare fractional quantities too. A 20-share order against a 20.25-share position would leave 0.25 share even after a full fill.

On TradingView, **Add alert** sets a notification and **Draw horizontal line** marks a price. A **Sell** instruction enters the trading workflow. Verify the selected account and quantity before using a shortcut. In Robinhood Legend, Auto-send can skip confirmation. [TradingView chart menu](https://www.tradingview.com/support/solutions/43000699223-how-to-create-an-order-alert-and-price-line-anywhere-on-the-chart/) · [Legend order controls](https://robinhood.com/us/en/support/articles/trading-with-robinhood-legend/)

## Two sell orders through the same gap {#stop}

Return to the opening example. Assume no manual sale after hours and an order valid into the next day. The first qualifying regular-session trade is \$45. The best bid then falls to \$44.80. Each row models just one of the two orders. [Stop orders](https://robinhood.com/us/en/support/articles/stop-order/) · [Stop limit orders](https://robinhood.com/us/en/support/articles/stop-limit-order/)

| Ticket | Order released at the trigger | With sufficient size and a steady \$44.80 best bid |
|---|---|---|
| Sell Stop at \$48 | Market sell | All 20 could fill at \$44.80, realizing a \$104 loss |
| Sell Stop Limit at \$48 with a \$47.90 limit | Limit sell with a \$47.90 floor | No immediate fill. All 20 shares remain exposed to further price changes |

![A 20-share position loses 40 dollars at the stop price, or 104 dollars at the assumed fill.](gap.svg "The stop triggers an order. The fill determines the realized loss.")

After choosing a stop under **Trade → Sell**, look for a second price field. A triggered sell stop limit can fill only at or above its limit, even if the stock keeps falling. If the stock trades at \$45 after hours but recovers to \$49 by the open and stays above \$48 throughout regular hours, a standard stop can remain untriggered. A drop later in the session can also trigger it. The open is only one observation.

> **Reconcile the gap.** The extra loss equals 20 shares × (\$48 − \$44.80) = \$64. When sizing a position from the stop price, calculate a separate gap scenario.

## Can an option close while the stock still trades? {#option-hours}

Check the contract’s session first. These examples cover full trading days on Robinhood in the U.S. Eligible lists can change. A price on the option chain or an overnight trade in the stock does not establish that an option can trade now. [Robinhood’s option sessions and exceptions](https://robinhood.com/us/en/support/articles/options-trading-hours/)

| Contract | Times and conditions in ET |
|---|---|
| Most stock and ETF options | Weekdays 09:30–16:00, excluding holidays |
| Select stock and ETF options with extended hours | Also 07:30–09:25 and 16:00–16:15, with a limit order and the extended session selected |
| Late close only | 09:30–16:15. A later close can come without pre-market access |
| Select index options | Options on the S&P 500 Index (SPX) and some others have overnight sessions. The last trading time depends on the series and morning or afternoon settlement |

**On expiration day, check both the opening cutoff and the broker’s risk review.** With expiration-date trading enabled, Robinhood generally allows new positions in stock and ETF options expiring that day until 15:30. It may start trying to close expiring positions at risk at 15:30, or 15:45 for eligible late-close contracts. Those orders can fail to fill. Index options have separate rules. Check exercise funding and the broker’s deadline for instructions as well. [Expiration and exercise](https://robinhood.com/us/en/support/articles/expiration-exercise-and-assignment/)

Futures options and crypto options follow their own venue calendars. For a reader in Beijing, 09:30–16:00 ET runs from **21:30 to 04:00 the next day** during U.S. daylight time, or **22:30 to 05:00 the next day** during standard time. For example, at 17:10 ET an eligible stock may still trade even though its regular-session-only call has closed. If the contract has time left, [the next opening quote](/notes/option-pricing/#overnight) can reflect overnight price changes. An expiring contract may have no next session. [U.S. time offsets](https://www.nist.gov/pml/time-and-frequency-division/local-time-faqs) · [Beijing time](https://english.beijing.gov.cn/beijinginfo/facts/demographicgeography/202005/t20200518_1900888.html)

Continue to [option chains and closing limits](/notes/option-chain/) or [reconcile a fill in the portfolio](/notes/brokerage-accounts/#positions). [Back to trading notes](/notes/trading/)
