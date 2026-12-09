# Internal links

Approved by the user, 9 December 2026. Item 7 of docs/2026-12-06-seo-competitor-review.md.

## Why
Six pages are "Discovered, currently not indexed" in Search Console (director, outside-ir35 and four articles). Calculators linked only to the homepage and their own articles; no calculator linked another, no article linked another.

## Approaches
1. Chosen: text-link lines in the site's existing style (no visual change).
2. Not chosen: new card sections (design change, not needed for links).

## Design
- Each calculator: "Other calculators:" line under "Related analysis", linking the other 6.
- Each article: "Also available:" lists every calculator not in its main buttons (3 articles had none); "Related reading:" with 2 articles (pairings in the session, approved).
- Script: scratchpad add_links.py; checks: no broken links, link map, Lighthouse on a calculator and an article.
