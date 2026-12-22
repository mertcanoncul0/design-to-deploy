# 5. SEO

Good SEO here means: the page answers the search, search engines can read it, and the result looks worth clicking.

## Every page

| Element | Rule |
|---|---|
| Title | The question or topic first, then what makes it specific. Unique. Aim for 65 characters or fewer including the site name, because long titles are often cut |
| Description | One or two natural sentences with a concrete fact and a reason to open the page. Unique. About 110 to 160 characters |
| H1 | One per page. Same subject as the title. "Holidays" is weak, "Public holidays in 2027" is useful |
| Headings | In order, no skipped levels |
| URL | Short, readable, permanent |
| Canonical | The final https address of this page |
| Sharing | Title, description and a real image of 1200 × 630 |

**Read every title and description in one list.** A script finds duplicates and lengths. Only reading finds "1 May, 1 May 2027 falls on Saturday 1 May". Templates produce sentences like that, so write the important ones by hand.

## Site

- Sitemap contains only final addresses that return 200 and may be indexed. `robots.txt` points to it.
- Missing pages return a real 404 status.
- One address per page: http, `www`, trailing slash and `.html` variants all lead to it.
- Every page is reachable through ordinary links. A footer index by topic helps visitors and crawlers.
- The site has a favicon (`.ico` and SVG) and an `apple-touch-icon` of 180 px. Search results show the favicon.
- Search result pages, previews and test addresses are not indexed.

## Structured data

Describe only what is visible on the page. `BreadcrumbList`, `WebSite` and `BlogPosting` suit most content sites. Check the current Google documentation before adding a type for a rich result, since eligibility changes. Never add ratings, reviews or authors that do not exist.

## Links under a search result

Google chooses sitelinks itself. Clear titles, a logical structure and good internal links help. There is no markup that requests them, so do not promise them.

## Speed

Measure with Lighthouse on the live address, one page at a time. Field targets at the 75th percentile: LCP at most 2.5 s, INP at most 200 ms, CLS at most 0.1. A score of 100 means a sound technical base. It does not mean a high position.

## After launch

Leave titles alone for the first three or four weeks. Then change them based on Search Console queries, one page at a time, and write down the date.
