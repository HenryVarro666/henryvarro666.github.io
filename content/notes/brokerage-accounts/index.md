---
title: "After selling stock, when can I use the proceeds?"
date: 2026-12-26
description: "Trace one trade through cash and margin accounts, check intraday rules, compare borrowing with a daily 3× ETF and reconcile a paper trade in IBKR."
topics: [trading, personal-finance]
---

Start Monday with \$1,000 in settled cash. Buy \$800 of stock and sell it that afternoon for \$830. You made \$30, yet a U.S. Robinhood cash account may have only **\$200** immediately available to buy another stock. To explain the difference, separate settled cash, buying power and account equity. The hypothetical examples ignore taxes, fees, interest and other trades.

## Cash, buying power and settlement {#settlement}

Most U.S. stocks and stock options settle on **T+1**, the next business day after the trade. A Monday sale typically settles on Tuesday, and a Friday sale on Monday. Market holidays can push settlement later. The fill determines the sale price before the funds settle. [U.S. Securities and Exchange Commission guide to T+1](https://www.investor.gov/introduction-investing/investing-basics/glossary/settling-securities-transactions-t1)

| Step | Settled cash still available | Unsettled sale proceeds | Position |
|---|---:|---:|---|
| Monday morning | \$1,000 | \$0 | None |
| Buy \$800 of stock | \$200 | \$0 | Stock initially worth \$800 |
| Sell it all for \$830 that day | \$200 | \$830 | None |
| Tuesday after settlement | \$1,030 | \$0 | None |

A Robinhood **cash account** must wait for the proceeds to settle before reusing them. A **margin account** generally lets you trade with unsettled proceeds. Buying power measures how much you can purchase now and can include credit. Check the amount available for withdrawal separately. To see whether you actually borrowed, look for a margin balance and interest charges. [Settlement and buying power](https://robinhood.com/us/en/support/articles/360001226946/) · [Account permissions](https://robinhood.com/us/en/support/articles/robinhood-accounts/)

## Does day trading still require \$25,000? {#intraday}

Buying and selling the same security on the same day is a typical day trade. The Financial Industry Regulatory Authority (FINRA) made its new rules effective **June 4, 2026**, with a transition period through **October 20, 2027**. During the transition, check which framework applies to your margin account. [FINRA’s transition guidance](https://syndication.finra.org/content/understanding-new-intraday-margin-requirements)

| Framework | What to check |
|---|---|
| Legacy pattern day trader (PDT) rules | The usual test is at least four day trades in five business days, representing more than 6% of all trades in the margin account over that period. A firm can also designate a trader on reasonable grounds. A designated PDT needs at least \$25,000 in equity before day trading. [Legacy rules](https://syndication.finra.org/content/am-i-pattern-day-trader) |
| New intraday margin rules | The trade-count designation and its \$25,000 floor go away. The firm checks maintenance margin against actual intraday positions. Deficits must be covered promptly. Repeated failures can lead to restrictions. Firms can impose higher requirements. [New rules](https://syndication.finra.org/content/understanding-new-intraday-margin-requirements) |

Check **additional intraday buying power** separately. Robinhood lists margin approval, an eligible self-directed individual or joint margin account, and at least \$2,000 in equity among the conditions for this feature. The extra capacity applies during regular hours. Positions kept after the close must meet overnight requirements. The \$2,000 figure here describes eligibility for this feature. [Robinhood intraday margin](https://robinhood.com/us/en/support/articles/intraday-margin/)

## How much does a 10% drop cost on margin? {#leverage}

Combine \$5,000 of your money with a \$5,000 loan to buy \$10,000 of stock. When the shares fall to \$9,000, the debt remains \$5,000 and equity falls to \$4,000. A **10%** stock decline costs **20%** of your equity. Buying only \$5,000 of the same stock with cash would have cost \$500 in losses. Borrowing also incurs interest based on the balance and time outstanding. [How Robinhood margin works](https://robinhood.com/us/en/support/articles/margin-overview/)

Assume a 40% maintenance requirement for this stock. At a market value of \$8,000, equity is \$3,000 against a \$3,200 requirement, leaving a \$200 deficit. The broker can raise requirements or liquidate assets without prior notice. Even a stated deadline on a margin call does not guarantee that the firm will leave positions intact until then. In an extreme move, losses can exceed your investment. [SEC guidance on margin calls](https://www.investor.gov/introduction-investing/investing-basics/glossary/margin-call)

## Why a daily 3× ETF can diverge from the stock {#daily-reset}

A share of stock represents ownership in a company. Some leveraged exchange-traded funds (ETFs) track a single stock, while others track an index. Suppose a fund earns exactly three times its benchmark’s return each day. Compare two paths, both starting at 100. [Daily resets in leveraged and inverse ETFs](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-alerts/sec)

| Benchmark path | Benchmark value | Daily 3× fund value |
|---|---|---|
| Up 10%, then down 10% | 100 → 110 → 99 (−1%) | 100 → 130 → 91 (−9%) |
| Up 10% twice | 100 → 110 → 121 (+21%) | 100 → 130 → 169 (+69%) |

![A daily 3× fund ends at 91 when its benchmark reverses to 99, or at 169 when the benchmark climbs to 121.](daily-reset.svg "Both panels start at 100. Day two compounds from 130 in the fund and 110 in the benchmark.")

The second return applies to each investment’s own closing value on day one. A reversal can deepen losses. A sustained rise can produce more than three times the cumulative gain. Real funds also face expenses and tracking error. Paying cash for the fund still leaves its internal leverage in place. Buying it on margin adds another layer of exposure at the account level.

## Why can I be down today but still ahead on the position? {#positions}

Suppose you own 20 shares at an average cost of \$50. They closed yesterday at \$54 and are marked at \$52 today, with no intervening trades. A platform using the previous close as its daily reference can show both positive and negative profit and loss (P&L) figures. [Interactive Brokers portfolio fields](https://www.ibkrguides.com/traderworkstation/portfolio-values.htm) · [P&L calculations](https://ibkrguides.com/traderworkstation/profit-and-loss.htm)

| Field | Meaning | Example |
|---|---|---|
| Position / Avg Price | Quantity and average cost per share | 20 shares, \$50 |
| Market Value | Quantity × current valuation | \$1,040 |
| Open / Unrealized P&L | Gain or loss on shares held relative to cost | 20 × (\$52 − \$50) = +\$40, or +4% |
| Daily P&L | Change since the previous close in this example | 20 × (\$52 − \$54) = −\$40 |
| Realized P&L | Gain or loss on closed quantities at actual fills | None of these shares sold, so \$0 realized |

For a **1D** figure, check when the platform resets, whether it includes overnight positions and how it handles changes in size. Interactive Brokers (IBKR) uses **P&L (N)** for new trades that day. Mark, last trade and current bid and ask can all differ. To estimate sale proceeds, check the bid and the size available there.

## Reconcile a paper trade in IBKR {#paper}

In the Mosaic layout of IBKR Trader Workstation (TWS), first verify **Paper Trading** mode. Practice with a hypothetical goal of buying 20 shares for at most \$50 each. [Order entry](https://www.interactivebrokers.com/support/faq/content/place-order-tws-23298941) · [Activity monitor](https://www.ibkrguides.com/traderworkstation/activity-panel.htm)

1. In **Order Entry**, verify the symbol, BUY side, QTY 20, LMT (limit) order type, \$50 price and DAY time in force. A 15-minute chart only sets the interval for each bar.
2. In **Activity → Orders**, check order status. Open **Trades** to see executions. If only eight shares filled, verify an increase of eight in the position and check whether the remaining 12 are still working.
3. In **Portfolio**, reconcile the quantity and average fill price. In the account window, check Net Liquidation Value. For a portfolio of cash and stocks, it equals the cash balance plus the value of the shares. For securities, Available Funds equals equity with loan value less initial margin. Excess Liquidity deducts maintenance margin instead and measures the cushion for existing positions. Here SMA means Special Memorandum Account. On charts it usually means simple moving average. [Net liquidation value](https://www.ibkrguides.com/traderworkstation/account-balances.htm) · [Available funds and liquidity](https://www.ibkrguides.com/traderworkstation/available-for-trading.htm)

Paper trading simulates fills from the best quoted prices and also simulates stops. It is useful for checking direction, quantities and order states. Live queue position, slippage and fills may differ. [IBKR paper trading limitations](https://www.interactivebrokers.com/support/faq/content/limitations-paper-trading-account-35807733)

Next, [compare two sell stops through a price gap](/notes/trading-orders/#stop) or [return to trading notes](/notes/trading/).
