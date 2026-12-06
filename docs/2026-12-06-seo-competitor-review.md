# SEO review: the November drop and how UKTaxCal compares

6 December 2026. Read only: nothing in this document has been changed on the live site.

## 1. What happened (Google Search Console)

| Week starting | Clicks | Impressions | Avg position |
|:-|:-|:-|:-|
| 26 Oct | 1,378 | 161,576 | 7.9 |
| 2 Nov | 1,210 | 140,212 | 8.2 |
| 9 Nov | 1,041 | 138,933 | 8.5 |
| 16 Nov | 557 | 64,293 | 9.7 |
| 23 Nov (4 days) | 414 | 40,587 | 9.7 |

- The fall started on 13 to 14 November, during Google's November 2026 core update (rolled out from 10 November, up to two weeks).
- Almost all of it is the Employed page (impressions 182,655 to 77,343 over 11 days before vs after) and the homepage (23,137 to 16,203). Inside IR35 clicks fell from 209 to 70. Self-employed, landlord and investor barely moved.
- Searches hit hardest: "take home pay calculator uk" (11,038 impressions to 422), "salary calculator" (49,043 to 22,408), "salary calculator uk" (21,872 to 8,556), "tax calculator 2026" (3,007 to 538).
- Manual actions: none ("No issues detected", checked 6 December).
- External links: 188 in total (reddit.com 144, relaxtax.co.uk 27, alwaysonplanb.com 7, then single digits).

## 2. Who ranks above us now

Google UK, signed-in browser with personalisation off (`pws=0`), 6 December 2026. Results vary by location and over time, so treat positions as a snapshot.

| "salary calculator" | "take home pay calculator uk" |
|:-|:-|
| 1 thesalarycalculator.co.uk | 1 thesalarycalculator.co.uk |
| 2 gov.uk (estimate your income tax) | 2 gov.uk |
| 3 platinumresourcing.co.uk (hourly) | 3 moneysavingexpert.com |
| 4 moneyhelper.org.uk | 4 moneyhelper.org.uk |
| 5 kotofs.co.uk | 5 savingtool.co.uk |
| 6 moneysavingexpert.com | 6 copa.org.uk |
| 7 itcontracting.com | 7 ct600filing.co.uk |
| **8 uktaxcal.com (Employed)** | 8 nutsaboutmoney.com |
| | 11 to 20: salarycalculator.org.uk, takehomepaypro.co.uk, listentotaxman.com and other 2026/27 calculators; uktaxcal.com not in the first 20 |

## 3. Page by page comparison

Measured from each page's HTML (MSE and MoneyHelper read in the browser because they block downloads).

| Page | Words | Rate tables | Form inputs | Tax code | Pay period / hourly | Bonus / overtime | Age / State Pension | Tax year choice | Internal links |
|:-|:-|:-|:-|:-|:-|:-|:-|:-|:-|
| **UKTaxCal Employed** | **728** | **0** | 16 | Not seen | Not seen (annual only) | Not seen | Not seen | Not seen | **19** |
| thesalarycalculator.co.uk | 2,464 | 0 | 71 | Yes | Yes | Yes | Not seen | Not seen | 32 |
| salarycalculator.org.uk | 3,182 | 6 | 27 | Yes | Yes | Yes | Yes | Yes (incl. 2027/28 compare) | 183 |
| listentotaxman.com | 2,093 | 3 | 24 | Yes | Yes | Not seen | Yes | Not seen | 30 |
| itcontracting.com | 1,069 | 1 | 7 | Not seen | Not seen | Not seen | Not seen | Not seen | 126 |
| kotofs.co.uk | 690 | 1 | 12 | Not seen | Yes | Not seen | Yes | Yes | 64 |
| moneysavingexpert.com | 808 | not measured | 19 labels | Yes | not checked | Not seen | Yes | Yes | not measured |
| moneyhelper.org.uk | 454 | not measured | not measured | not measured | not measured | not measured | not measured | not measured | not measured |

"Yes" means the field appears in the page's form labels, options or placeholders. "Not seen" means it was not found there (it may still exist behind a script). Words and tables are counted from the page HTML.

What the independent sites above us have that we do not:

1. **Explanation on the page.** salarycalculator.org.uk's sections: How the calculator works; Income Tax rates 2026/27 (England, Wales, NI); Scottish rates; National Insurance rates; Pensions and salary sacrifice; What your employer actually pays; How this is worked out; FAQ. itcontracting.com: rates, NI, student loans, salary sacrifice, why your payslip might differ, assumptions. Ours has two headings (one hidden) and no tables.
2. **Common inputs.** Of the 6 competitor pages whose forms were read: tax code on 4, pay period or hourly pay on 4, age or State Pension age on 4, a tax year choice on 3, bonus and overtime on 2. Our page has none of these.
3. **Results by period.** We show yearly and monthly only.
4. **Internal links.** 19 on our Employed page against 30 to 183.

GOV.UK, MoneySavingExpert and MoneyHelper are thin pages that rank on brand authority. We cannot copy that quickly; links and trust signals are the long route.

## 4. A problem on our own pages

The homepage carries FAQ structured data for 6 questions and the Employed page for 4, but **none of those questions appear on the page itself**. Google's structured data guidelines say not to mark up content that is not visible to readers. These are exactly the two pages that fell most. That is a correlation, not proof of cause, but the fix is right either way: show the questions and answers on the page (their figures were re-checked against GOV.UK in October, audit F3).

## 5. Recommended changes, in order

Each item uses facts already verified against GOV.UK, or verifies them first. Nothing ships without a preview.

| # | Change | Evidence | Effort |
|:-|:-|:-|:-|
| 1 | Show the existing FAQ questions and answers on the homepage and Employed page (matching the structured data) | Section 4 | Small |
| 2 | Employed page: add explanation sections with tables: 2026/27 Income Tax bands (England, Wales, NI and Scotland), employee NI, student loan thresholds, how take-home pay is worked out, why a payslip can differ (tax code, pay period), what the employer pays | Section 3, point 1 | Medium |
| 3 | Employed calculator: pay period input (hourly, weekly, monthly, yearly) and a weekly / monthly / yearly results table | Section 3, points 2 and 3 | Medium |
| 4 | Employed calculator: bonus and overtime, and "over State Pension age" (no employee NI) | Section 3, point 2 | Small to medium |
| 5 | Employed calculator: tax code input (standard L codes first; K codes and emergency codes need care) | Section 3, point 2 | Medium to large |
| 6 | Tax year choice on the Employed calculator, 2027/28 added in January once HMRC's 2027/28 employer rates are published | salarycalculator.org.uk already compares years | Medium |
| 7 | Internal links: every calculator links to its related calculators and articles, and every article back | Section 3, point 4 | Small |
| 8 | Backlinks: the April 2027 landlord figures as a story for property and money journalists, resource pages, one link from the new Relax Tax site, MileLog's App Store listing | Section 1, 188 links, 144 from Reddit | Ongoing, needs you |

Not recommended: copying competitors' text, mass "£X after tax" pages (Search Console shows almost no amount-specific searches reaching us, so there is no evidence of demand for us yet), or paid links.

## 6. Found while checking: mileage rates change in April 2027

Budget 2026 (measure table line 5) makes the 55p rate permanent and raises the rate above 10,000 business miles from 25p to 35p from 6 April 2027. UKTaxCal's 2026/27 figures are still right; the mileage article now has an update note. **MileLog will need the 35p rate for trips from 6 April 2027.**
