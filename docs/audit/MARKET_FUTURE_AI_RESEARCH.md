# Testimonials Block (b-testimonials-block) - Market, Policy, Future and AI Research

Research date: 2026-12-02. Method: live fetches of wp.org API/pages, vendor pricing pages, official policy docs. Read-only; no plugin code touched.
Scope: this product only (free, no Pro exists). Other bPlugins products are intentionally excluded.

Legend: **FACT** = seen on the cited page on the research date. **ASSUMPTION** = my inference. **UNVERIFIED** = could not confirm.
All prices USD unless stated. Vendor pricing pages showed Black Friday / Cyber Monday promotions on 2026-12-02, so list prices may change after the sale ends (Real Testimonials sale ends Dec 11, 2026 per its page).

---------------------------------------------------------------------

## 0. Our own baseline (FACT from wp.org API, fetched 2026-12-02)

Source: https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&slug=b-testimonials-block

| Item | Value |
|---|---|
| wp.org listing name | Testimonials Block - Customer Reviews, Ratings, Badges & Video Testimonials |
| Active installs | 200 (the API reports 200; reads as "200+") |
| Rating / reviews | 0 / 0 (no ratings yet) |
| wp.org version | 1.0.6 (last updated 2026-11-30). Brief says local is 1.0.7, so 1.0.7 is presumably not yet on wp.org (ASSUMPTION) |
| Requires / tested | WP 6.5 / 7.1.5 |

Implication: zero social proof on our own listing. A testimonial plugin with no testimonials of its own is a conversion problem (ASSUMPTION), and the first 10-20 honest reviews are worth more than any feature.

---------------------------------------------------------------------

## 1. Competitors

### 1.1 wp.org snapshot (FACT, wp.org API/search, fetched 2026-12-02)

Sources: https://api.wordpress.org/plugins/info/1.2/?action=query_plugins&request[search]=testimonials and per-slug plugin_information calls.

| Plugin (slug) | Active installs | Rating (count) | Last update | Version |
|---|---|---|---|---|
| Strong Testimonials (strong-testimonials) | 80,000 | 4.8 (615) | 2026-11-25 | 3.3.23 |
| Site Reviews (site-reviews) | 60,000 | 4.9 (379) | 2026-11-15 | 8.3.8 |
| Real Testimonials (testimonial-free, ShapedPlugin) | 40,000 | 4.7 (226) | 2026-12-01 | 4.1.3 |
| Testimonial Slider and Showcase (testimonial-slider-and-showcase) | 20,000 | 4.6 (67) | 2026-11-10 | 3.0.3 |
| WP Testimonials (testimonial-widgets) | 10,000 | 3.6 (19) | 2026-11-09 | 1.4.14 |
| Rich Showcase for Google Reviews (widget-google-reviews) | 100,000 | 4.9 (1,628) | 2026-11-30 | 7.3.2 |
| Reviews Feed (Smash Balloon; reviews-feed) | 100,000 | 4.3 (36) | 2026-11-26 | 2.19.2 |
| WP Google Review Slider (wp-google-places-review-slider) | 30,000 | 4.9 (373) | 2026-11-23 | 18.13 |
| WP Review Slider (wp-facebook-reviews) | 6,000 | 4.8 (182) | 2026-11-24 | 15.6 |
| EmbedSocial plugin (embedalbum-pro) | 3,000 | 4.2 (5) | 2026-12-01 | 1.4.0 |
| Testimonial Slider (testimonial-slider) | 3,000 | 4.2 (69) | 2026-11-24 | 1.3.4 |
| Solid Testimonials (gs-testimonial) | 1,000 | 4.3 (35) | 2026-11-26 | 3.3.11 |
| Stars Testimonials (stars-testimonials-with-slider-and-masonry-grid) | 1,000 | 4.8 (65) | 2026-11-27 | 3.3.6 |
| Kadence Blocks (has a testimonials block) | 600,000 | 4.8 (337) | 2026-11-24 | 3.9.2 |
| Royal Addons for Elementor (has testimonial widgets) | 600,000 | 4.8 (613) | 2026-11-27 | 1.7.1073 |
| Premium Addons for Elementor (has testimonial widgets) | 600,000 | 4.9 (1,680) | 2026-12-01 | 4.11.123 |

Ratings converted from the API's 0-100 value (96 -> 4.8). Trustindex, Elfsight, Senja, Testimonial.to are SaaS; their wp.org footprint was not measured (Trustindex wp.org slug not checked, UNVERIFIED).

Observations (FACT unless marked):
- Every leading competitor shipped an update within the last ~3 weeks. Maintenance cadence is a baseline expectation, not a differentiator.
- Our 200 installs vs 20k-100k for the top set: the market is mature and install-concentrated.
- Page-builder suites (Kadence, Royal, Premium Addons) are huge and each bundles testimonial widgets (ASSUMPTION: their testimonial widgets are display-only, no CPT/collection - not verified).

### 1.2 Free vs Pro boundary and pricing

| Product | Free (FACT) | Paid boundary (FACT) | Pricing (FACT where cited) |
|---|---|---|---|
| Strong Testimonials (WP Chill) | One form, customizable fields, unlimited views (display/form/slideshow), shortcodes + 1 block ("View"), Ajax form, pending/published, WPML/Polylang string support | Pro: video testimonials, review importer (Google, Facebook, Booking, Airbnb, Yelp, Trustpilot, Capterra, G2), custom fields, multiple forms, captcha, infinite scroll, enhanced emails | Basic $27.30 first year / $78 regular (1 site); Plus $48.30 / $138 (3 sites); Business $69.30 / $198 (5 sites); auto-renew annually; lifetime exists, price not shown. Source https://strongtestimonials.com/pricing/ and https://wordpress.org/plugins/strong-testimonials/ |
| Site Reviews (Gecko Designs / Nifty Plugins) | 6 blocks, shortcodes, templates, schema, 5-layer spam (honeypot, 6 captcha options, Akismet, blacklist, limits), CSV import, export, REST, Slack/Discord, Woo/SureCart, WPML/Polylang assignment, GDPR eraser/exporter | Premium bundle of addons: Review Actions, Authors, Filters (sort/filter/search), Forms (20+ field types), Images, Notifications (Woo reminder emails), Themes (carousel/grid/design builder) | Single site EUR 89/yr, 3 sites EUR 179/yr, 6 sites EUR 289/yr, billed yearly, 14-day refund. Source https://niftyplugins.com/plugins/site-reviews-premium/ |
| Real Testimonials (ShapedPlugin) | 7 core blocks, 2 designs per layout, schema JSON-LD, CSV import/export, form (name, email, designation, rating, title, text, photo), pending/private/draft, BYOK "Build with AI" (Gemini/OpenAI/Anthropic/Groq) | Pro: Bento, Marquee, Masonry, Polaroid, Stacked, Spotlight, Video + Record Video, Review Badge; multiple forms + drag-drop builder (16 field types), popup form, reCAPTCHA, emails, live filters, Ajax search, AI review summary, verified badge, auto-publish by rating | Single site $49/yr ($149 lifetime), 5 sites $99/yr ($249... regular $498 lifetime), Unlimited $199/yr (regular $798 lifetime) - the page shows sale prices (50% off) of $24.50/$49.50/$99.50/yr and $149/$249/$399 lifetime. Source https://realtestimonials.io/pricing/ |
| Rich Showcase for Google Reviews (RichPlugins) | 4 layouts + floating badge, multiple places, Gutenberg/Elementor/WPBakery/Divi etc.; without own key shows 10 reviews; with own key 5 per request | wp.org page lists no Pro tier (pricing UNVERIFIED) | No price on wp.org page |
| Reviews Feed (Smash Balloon) | Google + Yelp, 1 business, 10 latest reviews without key, default template, block + Elementor widget | Pro Basic (1 site): unlimited reviews, 7 templates, filters, collections; Plus (5 sites): Facebook, Trustpilot, Woo; Elite (10 sites): Tripadvisor, Airbnb, Booking, wp.org | Individual Pro $49-$149 (intro, ~60% off normal $98-$298); All Access Bundle $179.40/yr. Renewal at full price. Source https://smashballoon.com/reviews-feed/pricing/ |
| Trustindex | SaaS + WP plugin; platforms: Google, Facebook, Tripadvisor, Booking, Airbnb, Yelp, etc.; AI reply to reviews | Pricing page returned 404; price UNVERIFIED | Source https://www.trustindex.io/ |
| Elfsight Google Reviews widget | Free widget exists; no API key (Place ID); sync "within 72 hours"; AI Review Summary card; auto-translation Pro+ | Tiers not shown on fetched page; UNVERIFIED | https://elfsight.com/google-reviews-widget/ |
| EmbedSocial | Free: 1 source, 500 views/mo, 10 AI credits | Pro $24/mo yearly (3 sources, 5k views, Facebook, Trustpilot with own key), Pro Plus $40, Premium $80 (API); Trustpilot needs your own API key | https://embedsocial.com/pricing/ |
| Senja | Free forever: 15 testimonials, collection, import, analysis, case study generation | Starter $29/mo (3 forms, API/webhooks), Pro $59/mo (rich snippets, 20-language translation), Business "coming soon" | https://senja.io/pricing |
| Testimonial.to | Free: 10 text + 2 video, 1 space | Starter $25/mo, Ultimate $50/mo (REST API, MCP, webhooks, Zapier, 1,000 invitations/mo), Ultimate+ $95/mo (NPS, case studies, AI video editor) | https://testimonial.to/pricing |

Note on Real Testimonials prices: the fetched page mixed sale and regular numbers. Regular: $49 / $99 / $199 per year; lifetime regular $298 / $498 / $798. Treat exact lifetime figures as PARTLY UNVERIFIED because the summary was machine-extracted.

### 1.3 Comparison matrix

Y = confirmed on a cited page; P = paid only; - = not mentioned on the page read (does NOT prove absent); ? = could not confirm.

| Capability | Strong Testimonials | Site Reviews | Real Testimonials | Reviews Feed | Senja / Testimonial.to | **Ours (per brief)** |
|---|---|---|---|---|---|---|
| Multiple collection forms | P | P (Review Forms addon) | P | n/a | Y (Senja 3 on Starter) | brief: form exists; count of forms ? |
| Custom form fields | P | P | P (builder) | n/a | Y | ? |
| Video collection | P | - | P | n/a | Y | Y (video/audio) |
| Audio testimonials | - | - | - | n/a | ? | Y (rare) |
| Moderation (pending/approve/reject) | Y (pending/published) | Y | Y | n/a | Y | Y dashboard |
| Verification / verified badge | - | Y (email verify placeholders seen in threads) | P (verified badge) | - | ? | ? |
| Spam: honeypot + captcha | captcha P | Y (honeypot, 6 captchas, Akismet, blacklist, limits) | reCAPTCHA P | n/a | SaaS-managed | brief: anti-spam; scope ? |
| External review import | P (8 platforms, one reviewer reports inconsistent Google import) | CSV only (Y) | CSV (Y) | Google/Yelp free; FB/Trustpilot Plus+ | Social/review imports on paid | Google Places, Facebook Graph, Trustpilot live scores; G2/Capterra manual |
| Woo review automation | - | Y (Woo reviews, reminder emails P) | - | Woo reviews (Plus) | - | migration from Woo reviews; automation ? |
| Layout count | views + few designs | carousel/grid P | many; most P | 1 free, 7 pro | widgets | 40 blocks (free) |
| Filter / search | - (category) | P (Review Filters addon) | P (live filters, Ajax search) | P (filters) | Y | Y category filter + search (free) |
| Schema JSON-LD | not mentioned on wp.org page | Y free | Y free | Y free | Senja Pro "rich snippets" | Y consolidated |
| CSV import/export | export (admin) only noted | Y both | Y both (free) | - | - | Y |
| Migration from other plugins | "re-enter manually" per FAQ | CSV importer | - | - | - | Y (4 sources) - unusual |
| REST / webhooks | - | REST Y; Slack/Discord Y | - | - | Y (Ultimate, Starter+) | ? |
| WPML / Polylang | Y string translation | Assignment only; translating review text unsupported | ? | WPML (Pro Basic) | n/a | ? |
| AI features | none seen | none seen | BYOK builder free; AI summary P | none | Senja AI analysis/case study/translation; Testimonial.to AI | none |
| Privacy statement | stores no visitor data, no remote calls | WP privacy exporter/eraser integrated | - | Smash Relay service; no explicit GDPR statement | SaaS | n/a |

Key reading (ASSUMPTION built on FACTS): the market has a clear **free-tier ceiling** - everyone sells video, multi-forms, filters, captcha and layouts. We give many of these free; that is our strongest, most checkable differentiator.

### 1.4 Page-builder ecosystems
FACT: Kadence Blocks, Royal Addons and Premium Addons (600k installs each) ship testimonial elements. They compete for "I need a testimonial slider on this page" but (ASSUMPTION) not for collection, moderation or imports. Elementor/Bricks-specific testimonial plugin pricing was not researched (UNVERIFIED).

---------------------------------------------------------------------

## 2. Customer pain points (qualitative)

Reading depth is stated per source. The wp.org support pages show titles and relative dates but not "resolved" state in the listing.

| Source | Depth | Date seen |
|---|---|---|
| https://wordpress.org/support/plugin/strong-testimonials/ | Titles only (30) | 2026-12-02 |
| https://wordpress.org/support/plugin/site-reviews/ | Titles only (30) | 2026-12-02 |
| https://wordpress.org/support/plugin/widget-google-reviews/ | Titles only (30) | 2026-12-02 |
| https://wordpress.org/support/plugin/strong-testimonials/reviews/?filter=1 | 1-star titles + reply counts only; body text NOT read | 2026-12-02 |
| https://wordpress.org/support/topic/issue-with-structured-data-2/ | Read in full | page fetch 2026-12-02 |
| https://wordpress.org/support/topic/spam-reviews-6/ | Read in full | |
| https://wordpress.org/support/topic/flaky-csv-import/ | Read in full | page last modified 2026-08-27 |
| https://wordpress.org/support/topic/free-refresh-limit-without-an-api-key/ | Read in full | page last modified 2026-11-23 |

Note: The fetcher summarizes pages with a small model; "read in full" means the whole thread was returned, not that I verified wording on a raw page.

### Evidence by theme
| Theme | Evidence | Strength |
|---|---|---|
| Spam | Site Reviews "Spam Reviews": a contributor says there are seven layers (honeypot, form signatures, flood protection always on; captcha, Akismet, blacklist, limits opt-in). Strong Testimonials 1-star reviews titled "No Captcha" (x3), "Captcha & multiple forms: 2 basic features missing" - titles only | Moderate |
| Schema | Site Reviews "issue with structured data": CSV-imported reviews flagged in Search Console "missing field 'name'"; cause diagnosed as page cache + Yoast "Article" schema type not supporting aggregate rating; resolved by cache flush. Lesson: schema bugs are often cache/other-plugin conflicts | Strong (thread read) |
| Import limits / reliability | Site Reviews "Flaky .CSV import": 49/49 imported but all skipped because trashed reviews count as duplicates; fix is a clearer notice. Strong Testimonials: an wp.org reviewer reports inconsistent Google imports (user claim via listing); title "Import testimonials from Jetpack" | Strong for Site Reviews; weak for Strong |
| Google API cost/quota | Rich Showcase thread: free tier without own key is "30 API requests every 3 days"; a refresh costs 2; Google "does not always return the most recent reviews" (author statement). Other titles: "Only loading 5 reviews", "No more manual refresh?", "Plugin not auto updating reviews" | Strong |
| Slow pages / JS errors | Strong Testimonials: "Testimonials appear on load, then disappear with JQMIGRATE error", "CSS and JS exclude from LScache", 1-star "Causing Extreme Slowness" (title) | Moderate |
| Layout / display bugs | Strong Testimonials: "Nav controls don't work in mobile devices", "No stars displayed?", "All testimonials displaying instead of slider with child theme"; Site Reviews: summary shows double reviews, assigned_posts not filtering | Moderate |
| Accessibility | Strong Testimonials "Problem with accessibility, star field" (2 months ago); Rich Showcase "'powered by Google' is read letter-by-letter by screen readers" | Moderate (titles) |
| Multilingual | Site Reviews: 3 Polylang/WPML threads; Strong Testimonials: "Doesn't work on multilingual websites"; Rich Showcase: reviews translated instead of original language | Moderate |
| GDPR | Only one tangential thread (_ga cookies). Rich Showcase advertises "Fully GDPR-compliant" because assets load locally. GDPR is mostly a marketing claim, not a complaint driver here | Weak (absence) |
| Migration | Strong Testimonials FAQ: "must re-enter" testimonials from other plugins; Jetpack import request | Moderate |
| Support/updates breaking things | Strong Testimonials 1-star titles "New bugs with every update", "Used to be great, broken now!" (5-7 years old); Rich Showcase 6.9.7/6.9.8 reviews disappeared; Site Reviews settings not saving after update | Moderate |
| Billing complaints | None found in the Rich Showcase listing | - |

Not researched: Reddit/Facebook-group discussions (WebFetch cannot reliably read them) - UNVERIFIED; Trustpilot/G2 vendor reviews not read.

Implications (ASSUMPTION): (1) every import feature needs visible skip/duplicate/error reporting; (2) schema output must be testable in-product ("preview what Google will see" + warning when the page type can't qualify); (3) our "40 blocks" must be proven fast and keyboard/screen-reader accessible; (4) external review sync must show last-sync time, quota use and failure reasons.

---------------------------------------------------------------------

## 3. Policy

### 3.1 Google review snippet / self-serving reviews

Sources: https://developers.google.com/search/docs/appearance/structured-data/review-snippet (no "last updated" shown on the fetched copy); https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful (published 2019-09-16, updated 2019-09-18).

| Question | Answer | Certainty |
|---|---|---|
| Do a business's own testimonials on its own pages earn review stars? | Google: if the reviewed entity controls the reviews about itself, pages using LocalBusiness/Organization markup are ineligible for the review star feature; a review about A on A's site, including via an embedded third-party widget, does not qualify. | Certain (quoted) |
| Does the 2019 blog say the same? | Yes: "self-serving" reviews incl. via widgets; snippets stop appearing; markup need not be removed; `name` of reviewed item is required | Certain |
| Is it different for Product / Book / Course / Recipe / SoftwareApplication etc.? | Rich result features supported: Book, Course list, Event, Local business (restricted), Movie, Product, Recipe, Software App. Product docs: pages must focus on a single product | Certain that those types are supported; Certain that Organization/LocalBusiness are restricted |
| Can a consolidated sitewide AggregateRating on an Organization/LocalBusiness appear as stars? | Per above, no for self-controlled reviews. "Ratings must be sourced directly from users"; "Don't rely on human editors to create, curate, or compile ratings" | Certain |
| Is nested Review inside Product required? | No; nesting or itemReviewed both allowed | Certain |
| "Don't aggregate reviews or ratings from other websites" | Stated on page - directly relevant to a plugin that merges Google/Trustpilot scores into AggregateRating | Certain (quoted) |
| Does Google penalise wrong markup? | Not stated in what I read: UNCLEAR. The blog says markup need not be removed | Unclear |
| Whether Google shows stars for a *product-testimonial on a product page the site sells* (own product) | Product guidance does not address site-owner reviews | Unclear - Google's Product doc does not address it |

**Product implication (ASSUMPTION grounded in the above):** our "consolidated Review/AggregateRating JSON-LD" is valid markup but should: (a) not claim rich-result eligibility in UI copy; (b) default to a type where eligibility is plausible (Product/SoftwareApplication/Course on single-item pages) and warn when set on Organization/LocalBusiness; (c) never merge third-party (Google/Trustpilot/Facebook) scores into the AggregateRating for the site's own entity - Google says "Don't aggregate reviews or ratings from other websites". Competitor evidence: Smash Balloon's own page says stars are inconsistent for homepage feeds of the business's own reviews.

### 3.2 Google Places API (New)

Sources: https://developers.google.com/maps/documentation/places/web-service/policies (no date shown); https://developers.google.com/maps/documentation/places/web-service/place-details (no date shown); pricing https://developers.google.com/maps/billing-and-pricing/pricing (no date shown). The Service Specific Terms page did NOT load a usable copy (https://cloud.google.com/maps-platform/terms/maps-service-terms) - so the contractual caching clause itself is UNVERIFIED by me.

| Topic | Finding | Certainty |
|---|---|---|
| Caching | Content may be cached only as permitted by the Service Specific Terms; place IDs may be stored indefinitely; lat/lng up to 30 consecutive calendar days | Certain from policies page |
| Scraping/exporting reviews | "Exporting or scraping content for use outside the Services is prohibited, including ... user reviews" | Certain (page summary) |
| Number of reviews | up to 5 per request | Certain |
| Billing | requesting `reviews` or `reviewSummary` bills the **Place Details Enterprise + Atmosphere** SKU; $25 per 1,000 up to 100k/mo (tiers down to $2.28/1,000 above 5M), 1,000 free events/month | Certain (SKU page, date unseen) |
| Display | Show ordering/filter notice (default by relevance); disclose translation; say Google does not verify reviews; Google Maps logo/text attribution, visually separated; author name/avatar/profile link; link to `googleMapsUri`; France: show visit month/year | Certain |
| Consequence for a plugin that stores reviews in WP DB | Whether persistent DB copies of review text are allowed is governed by the Service Specific Terms, which I could not read. Several plugins (Rich Showcase, Smash Balloon) store reviews locally and refresh daily; their doing so does NOT prove compliance | **Unclear - needs legal read of the terms** |

Cost math (FACT-derived arithmetic): one site refreshing one place once a day = ~30 calls/month, inside the 1,000 free events. Cost scales per site-owner key (BYOK shifts cost and quota to the owner). 40 places x daily = 1,200 events -> ~ (1,200 - 1,000) x $0.025 = $5/mo (ASSUMPTION about how the free cap nets out).

### 3.3 Facebook Graph API
Source: https://developers.facebook.com/docs/graph-api/reference/page/ratings/ (fetched 2026-12-02; the page itself describes Page recommendations).
- FACT: needs `pages_read_user_content` and a **Page access token** from a person with CREATE_CONTENT / MANAGE / MODERATE task on the Page; parent-page tokens cannot read child-page recommendations; error 283 if extended permissions missing.
- UNCLEAR: whether Meta App Review is required in production (page does not say; in practice usually for apps serving other people - UNVERIFIED). Whether Meta restricts storing/showing recommendations on third-party sites: not found.
- ASSUMPTION: owner-only token flow means it works for "my own Page" use (our case) but can't be a hosted multi-tenant service without app review.

### 3.4 Trustpilot API
Sources: search results only; the direct fetch failed (SSL error on documentation-apidocumentation.trustpilot.com) and /api-module-best-practices returned 404.
- FACT (secondary, from search snippets): Terms of Use and Sale for Businesses v8.0 effective 2025-11-30 (header only; clauses not read). Brand guidelines say TrustBox widgets are the intended way to show reviews/scores. A Data Solutions how-to says export of service reviews for display on other platforms is prohibited. "Display" product (business details + latest reviews, 5 per request) vs "Insights"-gated service-reviews endpoint. Guidance: cache on your backend, not frontend per page view.
- **UNVERIFIED:** exact rate limits, whether showing review text (not only score) via API on a customer's own site is permitted. Our brief says "Trustpilot API live scores" - scores only is the safer scope (ASSUMPTION).
- EmbedSocial note: "Trustpilot (requires your own API key)" - consistent with BYOK being the industry pattern.

### 3.5 FTC Consumer Reviews and Testimonials Rule
Sources: https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials (announced 2024-08-14); https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers (FTC staff Q&A, Nov 2024); effective 2024-10-21 per the Q&A page.

| Point | FACT |
|---|---|
| Bans | Fake/false reviews incl. AI-generated when business knew or should have known; buying reviews for a sentiment; undisclosed insider reviews; fake independent review sites; review suppression; fake social indicators |
| Penalties | "civil penalties for knowing violations"; dollar amount not stated on pages read (UNVERIFIED) |
| Website owners | A business putting testimonials on its own site "is disseminating them and is not merely 'hosting' them", so can be liable if fake/false; a retailer merely hosting reviews has an exception |
| Curating | "Organizing reviews is not suppressing reviews" (sort by helpfulness/stars OK), but arrangement making negatives hard to find may be deceptive under the FTC Act |
| Selective use | Choosing only positive reviews in marketing not covered by suppression provision but can still be deceptive |
| Gating | Staff note incentives for removing negatives could be unfair; contacting unhappy customers to resolve issues is allowed. The pages I read do not use the phrase "review gating" - the Q&A is about suppression (UNCLEAR on how "ask only happy customers" funnels are treated) |
| Insider | Disclosure required; staff say short disclosure acceptable |

**Plugin implications (ASSUMPTION):**
1. Admin "Approve/Reject" must not be framed as "hide negatives". Offer optional "reviewer disclosure" field (employee/family/affiliate) and a badge.
2. Never ship a feature that generates testimonials; AI may only transform real submissions (rule bans AI-generated fake reviews).
3. The NPS poll must not route promoters to public review sites and detractors to private only (the classic "gate"). Safe design: ask everyone the same follow-up. Legal advice needed (UNVERIFIED how FTC treats this).
4. Provide "source" and "date" per testimonial; keep imported third-party scores clearly labeled as third-party.
5. A plugin is a tool, not the advertiser: liability sits with site owners; but ASSUMPTION is that marketing copy ("boost conversions with only 5-star testimonials") would be risky.

### 3.6 WordPress.org plugin guidelines relevant to a future paid layer
Source: https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/ (fetched 2026-12-02)
- Guideline 5: no locked functionality in the plugin "only to be made available by payment or upgrade" (hence our free plugin must not contain greyed-out Pro features).
- Guideline 6: SaaS interface is allowed if the service provides "functionality of substance" and is documented in the readme; a service that merely checks licenses is banned.
- Guideline 7: no contacting external servers without explicit consent; document data use.
- Guideline 8: no non-WordPress.org update servers or installing premium versions of the same plugin; third-party CDNs only for fonts.
- Guideline 2: must comply with third-party API terms; if API terms cannot be verified, the API cannot be used.
Relevance: Google/Trustpilot/Facebook features must be opt-in with documented external calls (Guideline 7) and terms-compliant (Guideline 2). Trustpilot terms are the least verified - a risk.

---------------------------------------------------------------------

## 4. Positioning for a small team

### 4.1 Standard (table stakes - everyone has it)
Testimonial CPT, form with rating + photo, pending/approve, slider/grid/list, shortcode/block, star ratings, basic JSON-LD, category filter, CSV import/export (free in Site Reviews and Real Testimonials), regular updates.

### 4.2 Underserved (evidence from the matrix + threads)
| Gap | Evidence | Confidence |
|---|---|---|
| Free video/audio collection | Video is paid in Strong Testimonials and Real Testimonials; audio mentioned nowhere | High (FACT on pages) |
| Free filtering/search for front-end | Paid in Site Reviews (Review Filters) and Real Testimonials | High |
| Migration wizard from competitors | Strong Testimonials FAQ says re-enter; requests for Jetpack import; Site Reviews has CSV-only | Medium |
| Honest schema with eligibility guidance | Threads show schema confusion (Yoast conflict, cached markup); Google's own rules block self-serving stars | Medium |
| External-review import with visible sync health | Complaints about stale/quota-limited Google syncing | Medium |
| Accessibility of ratings/sliders | Several a11y threads | Medium |
| Multilingual of testimonial text | Site Reviews cannot translate text; Strong has multilingual complaints | Medium (ASSUMPTION about demand) |

### 4.3 Differentiators we plausibly own
1. Breadth of free layouts (40 blocks incl. marquee, timeline, masonry).
2. Collect + display + moderate + import in one free plugin (competitors split across Pro).
3. Free video/audio collection and external score badges.
4. Block-first, no shortcode builder (aligns with the block editor direction).
These depend on the quality claims actually holding up (ASSUMPTION): performance, accessibility, no breaking updates.

### 4.4 What drives installs and retention (evidence-limited)
- Installs: wp.org search ranking by keywords in name/description (our listing name already contains Reviews, Ratings, Badges, Video Testimonials); visible ratings; recent update; screenshots. No analytics source read; ASSUMPTION.
- Retention: complaints in the support forums concentrate on updates breaking things and settings failing; stability and migration safety are retention levers (inferred from threads).
- Competitor with the highest installs in this niche for external reviews (Rich Showcase 100k, 4.9) uses BYOK + clear data-flow disclosure + GDPR claim.

### 4.5 Where NOT to compete
| Area | Why (FACT / ASSUMPTION) |
|---|---|
| Review-request campaigns, CRM, email marketing | Testimonial.to Ultimate+ and Senja Business sell outreach/invitations as SaaS; requires deliverability, consent, infrastructure - not plugin territory (ASSUMPTION) |
| Review SaaS aggregation / auto-sync for 10+ platforms | Smash Balloon/Trustindex/Elfsight/EmbedSocial own this with proxy services and per-view pricing; each platform has its own ToS risk |
| Video hosting/transcoding | Cost and compliance heavy; keep to Media Library/embeds |
| Review authenticity verification at scale | Requires purchase/identity data; offer lightweight signals only |

---------------------------------------------------------------------

## 5. Future 2027-2029 (verified vs not)

| Item | Verified finding | Source |
|---|---|---|
| WordPress 7.0 | AI Client (`wp_ai_client_prompt()` builder, WP_Error returns, `is_supported_*()` checks without API calls), Settings > Connectors screen with Anthropic/Google/OpenAI provider plugins, Connectors API; plugins "do not need to handle credentials"; Abilities API built into AI Client, client-side Abilities package; Block Bindings + pattern overrides for custom blocks; Interactivity API `watch()`/`data-wp-watch`. Core bundles no provider: "Not every WordPress site will have an AI provider configured." | https://make.wordpress.org/core/2026/03/24/introducing-the-ai-client-in-wordpress-7-0/ (2026-03-24); https://make.wordpress.org/core/2026/05/14/wordpress-7-0-field-guide/ (2026-05-14, modified 05-25) |
| 7.0 exact release date | Proposed 2026-04-09 (Dec 2025 proposal) but the field guide was published during the RC phase in May 2026, so the actual date appears to differ: **UNVERIFIED** | https://make.wordpress.org/project/2025/12/18/proposal-2026-major-release-schedule/ |
| WordPress 7.1 | Scheduled 2026-08-19; a search result reports it shipped that day (7.1.1 schedule post) - secondary confirmation only. Roadmap themes: AI Client streaming + embeddings, Connectors app-password auth, "Guidelines" (editorial rules for AI tools), Tabs/Table of Contents/Playlist blocks, Block Bindings for list-item/inner blocks, interactive-states styling, iframed editor enforced for block themes, Classic block deprecation | https://make.wordpress.org/core/2026/06/19/roadmap-to-7-1/ ; https://wordpress.org/roadmap/ |
| 7.2 | Projected 2026-12-10, "rough planning purposes only" | https://wordpress.org/roadmap/ |
| Real-time collaboration | Roadmap post: scope/storage still undecided at that time; a third-party summary says it was punted - **UNVERIFIED** | roadmap-to-7-1 |
| 2027-2029 | The roadmap page states **no specific 2027 plans**; Gutenberg Phase 3 is collaboration; AI a 2026 "big-picture goal". Anything beyond is speculation | https://wordpress.org/roadmap/ |
| Our own plugin compatibility | wp.org API shows our tested-up-to 7.1.5; Strong Testimonials declares tested 7.2 (appears to be a beta/RC tag - ASSUMPTION) | wp.org API |

Implications (ASSUMPTION, each rooted in a verified fact):
- **AI Client**: our AI features can be provider-neutral and BYOK-free from our side: the site admin configures a connector once in WordPress; we only call `wp_ai_client_prompt()` and feature-detect with `is_supported_for_text_generation()`. This removes our API-key storage and cost, but requires WP 7.0+ for those features (our minimum is currently WP 6.5; AI UI must hide gracefully below 7.0).
- **Abilities API**: could expose "list pending testimonials", "approve testimonial" as abilities for agents - speculative demand; effort low-moderate; risk: write abilities need strict capability checks.
- **Block Bindings**: let a testimonial CPT field feed core blocks (paragraph/image) - could reduce the need for many bespoke blocks. Not verified for custom post meta ratings (custom sources are supported in principle per field guide; details not checked).
- **Interactivity API**: sliders/marquees/popups can move to `viewScriptModule` Interactivity stores; fits performance goals (competitor complaints on jQuery errors). Not verified which of our blocks already use it.
- **Schema/Google changes**: no 2027 Google change is verifiable; the only firm point is the self-serving-review rule that has been stable since 2019. Do not promise rich results.
- **Privacy**: the EU/GDPR/WordPress privacy tooling exists (Site Reviews integrates exporter/eraser). No new 2027 regulation verified here - UNVERIFIED.

---------------------------------------------------------------------

## 6. AI for testimonial management

Hard rules: AI must never create or invent testimonials/reviews (FTC rule bans AI-generated fake reviews). AI only reads, labels or drafts *about* real submissions; every output is a suggestion with preview and Undo; whitelisted values only; no code generation.

### 6.1 Shared architecture (ASSUMPTION)
Preferred path: WordPress 7 AI Client + Connectors (provider and key managed by WordPress, not by us). Fallback for WP < 7.0: feature hidden (no own key management). Everything opt-in; text leaves the site only after admin action (wp.org Guideline 7).

### 6.2 Cost basis (FACT: pricing from https://platform.claude.com/docs/en/about-claude/pricing, fetched 2026-12-02)
| Model | Input / MTok | Output / MTok | Batch (50%) |
|---|---|---|---|
| Claude Haiku 5.5 (prompts <=100k tokens) | $0.10 | $0.50 | $0.05 / $0.25 |
| Claude Sonnet 5.5 | $2 | $10 | $1 / $5 |
OpenAI and Google pricing were NOT fetched - UNVERIFIED. Because WordPress lets the owner pick the provider, cost is the site owner's, not ours.
Illustrative arithmetic (ASSUMPTION about token counts): 100 testimonials x ~100 tokens = ~10k input tokens; on Haiku 5.5 that is ~$0.001 input; a ~500-token summary output ~$0.00025. Sonnet 5.5 would be 20x more. So per-use cost is negligible; the real costs are engineering, QA, support, and privacy review.

### 6.3 Feature table

Effort: S <1 wk, M 1-3 wks, L 1+ month (ASSUMPTION, single dev). Confidence = my confidence the feature is valuable and safe.

| # | Feature | User problem | Input | Providers | Privacy | Risks | Complexity | Effort | Value | Confidence | Phase |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Summary of themes** ("what customers praise/complain about") | Owner with 50+ testimonials cannot see patterns | Approved testimonial text (no names/emails) | Any via WP AI Client | Send text only, strip PII; admin triggered | Hallucinated themes; summary must cite counts; never published as a "review" | Low | S-M | Medium-High (Senja gives it free; Real Testimonials Pro has AI summary) | Medium | 1 |
| 2 | **Sentiment label** (positive/neutral/negative) as private admin tag | Triage large inbox | Single submission | AI Client | Same | Mislabels; sarcasm; do NOT auto-reject negatives (FTC suppression risk) | Low | S | Medium | Medium | 1 |
| 3 | **Theme/tag suggestions** from the site's existing category list | Manual tagging effort | Text + whitelist of existing terms | AI Client | Same | Model invents tags -> enforce whitelist | Low | S | Medium | Medium-High | 1 |
| 4 | **Reply draft** to a submitter ("thank you" / follow-up) | Slow responses | Submission + tone preset | AI Client | Reviewer name/email stays local unless chosen | Draft must be human-sent; emails use wp_mail | Low | S | Medium (Trustindex sells ChatGPT replies) | Medium | 2 |
| 5 | **Case-study draft** from several real testimonials + owner notes | Marketing teams want stories | Selected testimonials | AI Client | Same; owner confirms customer consent | Fabricated numbers; must flag "draft, verify facts" ; consent | Medium | M | Medium-High (Senja/Testimonial.to offer) | Low-Medium | 3 |
| 6 | **Translation** of testimonial display text | Multilingual sites; Site Reviews cannot translate text | Single testimonial | AI Client or WPML | Same | Altering meaning of a testimonial is a compliance concern: keep original, label "translated" (Google also requires translation disclosure for its reviews) | Medium | M | Medium | Low-Medium | 3 |
| 7 | **Duplicate / fake-review signals** (near-duplicate text, same IP/email burst, templated language) | Spam/seeded reviews | Local rules first; AI optional | Local heuristics (no AI needed) | No external send | False positives; label as "signal", never auto-delete; no claim of authenticity | Medium | M | High for spam pain (see 2.) | Medium | 2 (heuristics) |
| 8 | **Quote/highlight extraction** (pull best sentence for a card) | Long testimonials overflow cards | Text | AI Client | Same | Misquote -> must be an exact substring (validate) | Low | S | Medium | High | 2 |
| 9 | **Block layout from prompt** | Setup friction | Prompt + block catalog | AI Client | Prompt only | Real Testimonials already offers "Build with AI" BYOK; avoid code writing (user rule); whitelist attributes | Medium | M | Low-Medium | Low | 3 |
| 10 | **Abilities exposure** for agents | Agent workflows | WP data | none | Local | Write abilities risky | Medium | M | Unknown | Low | Watch |

Not recommended: any "write a testimonial", "generate reviews", "rewrite to sound more positive" feature. Also not recommended: embeddings/semantic search until the 7.1 embedding API is confirmed stable in practice (announced as 7.1 goal, shipping details unverified).

---------------------------------------------------------------------

## 7. Future Pro feasibility (business proposal only; no code)

### 7.1 What competitors charge (FACT unless marked)
- ShapedPlugin Real Testimonials: $49 / $99 / $199 per year regular (1/5/unlimited), lifetime exists ($298 / $498 / $798 regular; sale prices shown on page).
- WP Chill Strong Testimonials: $78 / $138 / $198 regular per year (1/3/5 sites).
- Site Reviews Premium: EUR 89 / 179 / 289 per year (1/3/6 sites).
- Smash Balloon Reviews Feed Pro: $98-$298 normal ($49-$149 intro); all-access $179.40/yr intro (renewal at full price).
- SaaS: Senja $29-$59/mo; Testimonial.to $25-$95/mo; EmbedSocial $24-$80/mo; Trustindex and Elfsight UNVERIFIED.
Typical WP price band for a single site: ~$49-$98/yr; typical SaaS: $25-$60/mo.

### 7.2 What customers evidently pay for (inference from boundaries)
Video collection, multiple forms and custom fields, external review import, anti-spam/captcha, advanced layouts, filters/search, emails, support, AI summary. Most of these we already give free; that limits future Pro headroom (see 7.5).

### 7.3 WP.org constraints
Guideline 5: free plugin cannot contain locked features. Paid extras must live in a separate plugin hosted by us, or be an external service with real "functionality of substance" (Guideline 6) - not a license-check. Pro cannot be installed from our plugin (Guideline 8: "installing premium versions of the same plugin").

### 7.4 Services vs features
| Option | Fits Guideline 6? | Cost drivers | Notes |
|---|---|---|---|
| Separate Pro add-on plugin (new layouts, advanced forms) | Yes (separate download) | dev + support | Classic model; competitors do it |
| Hosted sync service for reviews (proxy so users need no Google key) | Yes if documented | Google Places Enterprise+Atmosphere SKU $25/1,000 (above 1,000 free events), storage, ToS legal risk, uptime | Smash Balloon and RichPlugins run such relay services; ToS risk on caching is UNVERIFIED |
| Hosted AI credits | Possible | Token cost (tiny per use per 6.2) + abuse/rate limiting + billing | WordPress 7 Connectors make BYOK trivial, weakening this |
| Hosted video storage/transcoding | Possible | Storage/bandwidth - high | Not recommended |
| Collection forms hosted on our domain (SaaS-lite) | Possible | Email deliverability, spam, GDPR processor role | Competes with Senja; avoid |
| Priority support / agency license | Yes | Support time | Revenue without feature locking |

### 7.5 Subscription ideas (all pricing UNVERIFIED as demand; derived from competitor bands)
1. "Pro add-on" at ~$49-$99/yr per site band, 3/unlimited tiers, lifetime optional - matches ShapedPlugin/Strong bands.
2. Annual license with intro-year discount, as competitors (Strong: first year ~35% of regular).
3. Agency/unlimited tier.
Risk: because core free already includes video, filters, imports, the only "premium-feeling" items left would be: hosted review sync relay, white-label, support SLA, advanced AI workflow, extra layout packs, Woo automation, webhooks/Zapier-style integrations (Testimonial.to/Senja gate API/webhooks behind $25-$50/mo). Whether people will pay for those at WP prices is UNVERIFIED. Do not decide on Pro before the free plugin reaches meaningful installs and reviews (ASSUMPTION: 200 installs is too small to test willingness-to-pay).

---------------------------------------------------------------------

## 8. Facts vs assumptions

### 8.1 Facts relied on (with source in sections above)
- wp.org install/rating/update numbers (section 1.1), dated 2026-12-02.
- Competitor Free/Pro boundaries and prices from their own pages (section 1.2).
- Google rules on self-serving reviews and "Don't aggregate reviews or ratings from other websites".
- Google Places: 5 reviews, SKU Enterprise + Atmosphere, $25/1,000, 1,000 free, attribution rules.
- Facebook Graph: pages_read_user_content + Page token.
- FTC rule: announced 2024-08-14, effective 2024-10-21; website owner displaying testimonials is not "merely hosting".
- WordPress 7.0 AI Client/Connectors/Abilities features; 7.1 roadmap items; 7.2 projected 2026-12-10.
- Anthropic pricing table (Haiku 5.5, Sonnet 5.5).
- wp.org guidelines 2, 5, 6, 7, 8.

### 8.2 Assumptions (my inference, not sourced)
- Free-tier breadth is our main differentiator; zero ratings hurts conversion.
- Page-builder widgets don't cover collection/moderation.
- Token counts in 6.2 illustrate cost; provider choice shifts cost to the owner.
- Single-developer effort estimates in 6.3.
- Rich result eligibility advice for our schema UI.
- The NPS poll could be read as gating if it branches by score.
- Demand for Abilities exposure, semantic search, translation.

### 8.3 UNVERIFIED list
1. Trustindex pricing and wp.org footprint (pricing page 404).
2. Elfsight pricing and free view limits (not on fetched page).
3. Rich Showcase Pro/paid plan existence and prices (not on wp.org page).
4. Site Reviews Premium regular/discount structure beyond EUR 89/179/289; any lifetime option.
5. Real Testimonials lifetime regular prices (machine summary mixed sale/regular figures).
6. Strong Testimonials lifetime price.
7. Google Maps Platform Service Specific Terms text on caching/storing review text (page did not load).
8. Whether our DB-stored Google reviews comply with those terms.
9. Trustpilot API rate limits, display terms (docs unreachable/404); whether review text can be shown via API on the owner's own site.
10. Meta App Review requirements for Page recommendations; Meta terms on storing/displaying.
11. FTC per-violation civil penalty amount (not on pages read); FTC stance on NPS/review-gating funnels.
12. Actual WordPress 7.0 release date; whether real-time collaboration shipped in 7.1.
13. OpenAI/Google model pricing.
14. Elementor/Bricks testimonial ecosystem pricing and feature depth.
15. Reddit/forum sentiment outside wp.org; Strong Testimonials 1-star review bodies (only titles read).
16. Whether Google ever penalises mismatched markup (not stated in docs read).
17. Date of last edit of Google's review-snippet/Places policy pages (not shown).
18. Whether v1.0.7 is released on wp.org (API shows 1.0.6).
19. Source of our installs/ratings drivers (no analytics read).
20. wp.org "tested 7.2" tag meaning for Strong Testimonials (ASSUMPTION it is a pre-release tag).

---------------------------------------------------------------------

## Source index (all fetched 2026-12-02 unless noted)
- https://api.wordpress.org/plugins/info/1.2/ (plugin_information, query_plugins)
- https://wordpress.org/plugins/strong-testimonials/ ; /site-reviews/ ; /testimonial-free/ ; /reviews-feed/ ; /widget-google-reviews/
- https://wordpress.org/support/plugin/{strong-testimonials,site-reviews,widget-google-reviews}/ and the four threads in section 2
- https://strongtestimonials.com/pricing/ ; https://niftyplugins.com/plugins/site-reviews-premium/ ; https://realtestimonials.io/pricing/ ; https://smashballoon.com/reviews-feed/pricing/
- https://senja.io/pricing ; https://testimonial.to/pricing ; https://embedsocial.com/pricing/ ; https://elfsight.com/google-reviews-widget/ ; https://www.trustindex.io/
- https://developers.google.com/search/docs/appearance/structured-data/review-snippet ; .../product-snippet ; https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful
- https://developers.google.com/maps/documentation/places/web-service/policies ; .../place-details ; https://developers.google.com/maps/billing-and-pricing/pricing
- https://developers.facebook.com/docs/graph-api/reference/page/ratings/
- Trustpilot: web search results only (https://developers.trustpilot.com/ pages)
- https://www.ftc.gov/news-events/news/press-releases/2024/08/federal-trade-commission-announces-final-rule-banning-fake-reviews-testimonials ; https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers
- https://developer.wordpress.org/plugins/wordpress-org/detailed-plugin-guidelines/
- https://make.wordpress.org/core/2026/03/24/introducing-the-ai-client-in-wordpress-7-0/ ; .../2026/05/14/wordpress-7-0-field-guide/ ; .../2026/06/19/roadmap-to-7-1/ ; https://wordpress.org/roadmap/ ; https://make.wordpress.org/project/2025/12/18/proposal-2026-major-release-schedule/
- https://platform.claude.com/docs/en/about-claude/pricing
