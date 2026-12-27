---
title: "How to check the story behind a volume spike"
date: 2026-12-26
description: "Investigate a share offering, compare chip packaging peers and test what changes around scheduled announcements in a 24-hour market."
topics: [trading, personal-finance]
---

A stock closes down 8% on three times its usual volume. A message board blames a share offering. Mark the first heavy decline on the chart and find when the announcement became public. A release after the close cannot by itself identify who was selling that morning.

## Offering capacity and shares actually issued {#offering}

Search the [SEC's EDGAR filings](https://www.sec.gov/edgar/search/) by company and date. Start with the issuer, security, size and price on the prospectus supplement. Check “Use of Proceeds” and then use the next quarterly or annual report to verify how many shares were issued.

| Wording | Question | Where to look |
|---|---|---|
| May sell up to a dollar amount | How much has sold? | [This annual report on an at-the-market program](https://www.sec.gov/Archives/edgar/data/1439725/000119312526076547/R20.htm) lists \$50 million in capacity, about \$7.3 million raised in 2025 and \$42.7 million remaining at year-end |
| Resale by shareholders | Will the company receive the proceeds? | Look for selling shareholders in [this resale filing](https://www.sec.gov/Archives/edgar/data/1170858/000129281424002505/sbs20240621_f3.htm) |
| New shares from the issuer | How many new shares are outstanding and how will the cash be used? | Compare the closing announcement, changes in equity and cash flows |

With 10,000 of a million shares outstanding, you own 1%. After the company issues 250,000 new shares, your 10,000 represent 0.8%. Your stake has fallen by 0.2 percentage points, or 20% in relative terms. If an existing holder simply resells 250,000 outstanding shares, the count stays the same. **Neither calculation predicts tomorrow's price change.** Check net proceeds, planned use and what the market already expected.

An [at-the-market offering (ATM)](https://www.sec.gov/Archives/edgar/data/1679049/000110465926058743/tm2614029d1_424b5.htm) can sell shares in batches at different prices. In a [private placement](https://www.sec.gov/resources-small-businesses/exempt-offerings/private-placements-rule-506b), check the buyers and negotiated terms. For a public follow-on offering, still separate newly issued shares from resales.

Now assume the issuer sells the new shares at \$8 after a \$10 close. Gross proceeds are \$2 million and the offer discount is 20%. The ownership reduction also happens to be 20%. Change the issue price to \$9. The discount falls to 10% while the ownership change stays the same. For a [convertible](https://www.investor.gov/introduction-investing/investing-basics/glossary/convertible-securities), check when and on what terms conversion can occur before counting new common shares.

## Four prices on an after-hours screen {#tape}

A daily chart closes at \$52. The right edge of a five-minute panel says \$49.80. The legend says C 50.00. Your average cost is \$51. Which number is wrong? Try moving the cursor. The daily panel here excludes extended hours. Each button marks the **end** of a completed bar.

{{< market-screen "tape" >}}

1. **Select 16:15.** Open 51.90, high 52.00, low 49.60, close 50.00. The orange bar below shows 18,000 shares against 6,000 on average for that same interval over 20 comparable days. That is 3× volume on a down bar. The vertical guide ties price and volume to the same interval. Here the horizontal guide snaps to the close. A free cursor can sit at any price.
2. **Switch to 16:30.** The final bar closes at 49.80 on 3,000 shares against 4,000, or 0.75×. The time selected changes the legend. The most recent print stays at 49.80. Lower volume near the lows cannot tell us whether a rebound will follow.
3. **Change the baseline.** For 20 shares held throughout, the change since the regular close is (49.80 − 52) × 20 = −\$44. The open loss from cost is (49.80 − 51) × 20 = −\$24. Both use the same hypothetical mark. Neither is an executed sale. [Read the account columns](/notes/brokerage-accounts/#positions).

On a [multi-panel trading screen](https://robinhood.com/us/en/support/articles/widgets-in-robinhood-legend/), check the symbol and hours in each pane. An upward daily average can coexist with a sudden drop after hours. A **Filled** buy and a **Canceled** sell stop leave no protection from that stop. A chart marker alone cannot verify an active order. [Check the order record](/notes/trading-orders/#order-status) and [extended-hours liquidity](https://syndication.finra.org/content/extended-hours-trading-know-facts-0) before interpreting a gap.

## Do two industry peers move together? {#peers}

In the U.S., ASX is the symbol for [ASE Technology Holding's American depositary shares in New York](https://www.sec.gov/Archives/edgar/data/1122411/000119312526135585/d50802d20f.htm). AMKR is Amkor Technology. [Amkor's annual report](https://www.sec.gov/Archives/edgar/data/1047127/000104712726000014/amkr-20251231.htm) names ASE as a competitor in outsourced semiconductor packaging and testing. Industry demand can affect both, while a contract win may benefit only one.

Rebase both stocks and an industry benchmark to 100 at the same time. If they finish the day at 106, 102 and 103 respectively, ASX beat the benchmark by three percentage points while AMKR lagged by one. Check the timing of each company's results, guidance and currency exposures. One day of gains in both stocks can't establish a stable correlation.

Both are exposed to outsourced semiconductor assembly and test (OSAT). Check the listing venue, depositary share ratio and currency before comparing a U.S. receipt with an overseas ordinary share. To see the [concentration risk](https://syndication.finra.org/content/concentrate-concentration-risk-0), give the two holdings hypothetical starting weights of 30% and 20%. If both fall 10% while the rest stays flat, they subtract 3 and 2 percentage points respectively from the portfolio.

## Meme stocks and a two-way whipsaw {#whipsaw}

Stocks attracting intense social media interest and trading activity are often called meme stocks. Read FINRA's notes on [social media investing](https://syndication.finra.org/content/following-crowd-investing-and-social-media) and [short interest](https://syndication.finra.org/content/short-interest-what-it-what-it-not) together. Volume counts trading over an interval. Short interest measures open short positions at a point in time. A large volume bar cannot tell you how many shorts were forced to cover.

A stock runs from \$10 to \$12, drops to \$9 and recovers to \$11. A buyer enters at \$12 and exits at \$10, losing \$2 per share. Another trader shorts at \$9 and covers at \$11, also losing \$2. Both sides got whipsawed at different times. Someone who held from \$10 to \$11 gained a dollar.

Define a rebound before checking tomorrow's chart. Trading back above \$10 intraday and closing above \$10 deserve separate columns. Keep the brief recoveries too and compare [volume and support zones](/notes/reading-charts/#levels).

![Price climbs from 10 to 12, falls through 10 to 9, then ends at 11.](whipsaw.svg "Figure 1. Read the time of each fill. Each highlighted trade loses two dollars per share before costs.")

A short seller buys shares back to close the position. If rising prices force more covering, that buying can amplify the move. In the [SEC staff study of GameStop, pp. 25–28](https://www.sec.gov/files/staff-report-equity-options-market-struction-conditions-early-2021.pdf), covering was only a small part of total buying over the period studied. A popular ticker, a short squeeze and a two-way whipsaw describe different things.

## Why does the clock matter in a 24-hour crypto market? {#clock}

[Crypto spot markets typically trade around the clock](https://www.kraken.com/learn/what-makes-crypto-24-7-365), while economic releases follow a schedule. Take the [U.S. Bureau of Labor Statistics consumer price index calendar](https://www.bls.gov/schedule/news_release/cpi.htm). An 8:30 a.m. Eastern release falls at 12:30 Coordinated Universal Time (UTC) during New York daylight time and 13:30 UTC in standard time. Store the date and the time zone.

Keep the exchange and spot pair fixed. Measure volume, bid–ask spread and range in the 15 minutes before and after a release. Compare the same weekday and time without a release. If volume rises but the sign of the move varies, the observation concerns activity. Testing a directional effect after costs takes more independent samples.

| Event on a normal U.S. trading day | New York | UTC in daylight time | UTC in standard time |
|---|---:|---:|---:|
| Selected CPI release | 08:30 | 12:30 | 13:30 |
| [NYSE core session opens](https://www.nyse.com/trade/hours-calendars) | 09:30 | 13:30 | 14:30 |
| Core session closes | 16:00 | 20:00 | 21:00 |

Store times in `America/New_York` and UTC. Check early closes, holidays and the exchange's daily candle boundary. On a Saturday there may be a crypto bar at 09:30 ET but no U.S. equity opening auction.

[Log an event](/notes/trade-review/#journal) · [Trading notes](/notes/trading/)
