# Merged Roadmap — Testimonials Block as a Complete Customer-Feedback & Social-Proof System

Date: 2 Dec 2026 · Proposal only, nothing started · Awaiting product-owner approval.

Sources merged:
- **Plan** = ChatGPT "Testimonials Block — Complete Development Plan" (29 Nov), advice written from wp.org data (v1.0.6) and a Free-only view.
- **Audit** = `AUDIT_2026-12-02.md` (source of v1.0.7).
- **Research** = `MARKET_FUTURE_AI_RESEARCH.md`, referenced in §8a once complete.
- **Prompt** = the master prompt (`# Testimonials Block — Complete Mas.txt`).

Where Plan and Audit disagree, the Audit wins. The product is **Free only**; no Pro plugin, licensing or tier change is proposed. Any "paid" idea is a business proposal for later.

## 1. Vision
Collect, moderate, organise, display and prove genuine customer feedback inside WordPress: a collection form, a moderation inbox, reusable testimonials, external review sources, honest ratings and schema, then optional AI. Not a CRM, email-marketing platform, review SaaS, or a replacement for Google/Facebook. No new layouts: 40 blocks already exist.

## 2. Gap analysis — Plan vs source
Status: **Done** · **Partial** · **Not**.

| Plan item | Status | Evidence / note |
|---|---|---|
| 40+ layouts, filter, search, load more | **Done** | 40 `block.json`; no new layouts needed |
| Central testimonial store (CPT `testimonial`, taxonomy, shortcode) | **Done** | `cpt.php`; saved-display CPT `testimonials-block` too |
| Review sources: Google Places, Facebook, Trustpilot; G2/Capterra manual | **Done** (more than Plan says) | `review-sources.php`, cron refresh, source-health Site Health test. Plan says Trustpilot is manual: source has an API path |
| Source manager: connect status, history, per-source errors, reconnect | Partial | health + notices exist; no import history table, no per-source counts screen |
| Import/migration from other plugins, CSV | **Done** | `import-sources.php`, `admin-import-export.php`, source-ID provenance |
| Collection form builder (multiple forms, custom fields, consent, conditional) | **Partial** | one form block, fixed fields; no builder |
| Video/audio collection from customers | **Not** | display only |
| Moderation (spam/private/notes/history/bulk) | Partial | pending / approve / reject / delete only |
| Verification and authenticity records | **Not** | badges are visual only; no evidence fields |
| Source/consent record per testimonial | **Not** | no consent field |
| Woo review automation (order trigger, emails, reminders) | **Not** | one-way import exists |
| Email notifications / thank-you / review request | **Not** | no `wp_mail` anywhere |
| Schema: consolidated Review/AggregateRating, sample exclusion, filters | **Done** | `schema.php` |
| Google-policy-safe schema (entity type, no mixing external aggregate) | **Partial / risk** | default `Product` named "Our service"; Rating Summary's declared third-party aggregate is emitted as the site's own (`schema.php:145-164`) |
| Rating summary / NPS | Done | NPS votes capped at 5,000 in one option |
| Public REST listing/search endpoint | **Not** | only submit, NPS, source status |
| Custom fields / ACF / Block Bindings | Partial | CPT meta (designation, company, rating) only |
| Multilingual / page-builder compat | Unverified | |
| AI assistant | **Not** | |
| Developer API / webhooks | **Not** | |
| Non-destructive layout switch | **Risk** | `BlockSwitcherModal.js:75-96` replaces with a default block; manual items may be lost (not run in a browser) |
| Tests / CI | **Not** | none |
| Uninstall | **Done** (opt-in) | deletes testimonials, attachments, saved displays |

## 3. Decisions where the sources conflict
| Topic | Plan | Audit | Merged call |
|---|---|---|---|
| Trustpilot | manual only | live API path exists | Keep, re-check API terms (research file) before promoting |
| Schema | "correct Google claims" | markup and docs claims need a fix, plus the declared-aggregate path | Treat as the first **trust** task; additive filters, no markup break |
| Layout switch | "loads demo content" | replaces child block with defaults | Verify in a browser, then fix by carrying items across (additive) |
| Pro/paid | possible paid services later | Free only; no repo | Keep everything Free; paid services remain proposals only |
| Tables | custom tables later | none today | Do not add tables until proven (submissions, consents) |
| Verified badge | needs evidence | purely visual | Rename/describe as "display badge" until evidence exists |
| New CPT | none | two exist already | Reuse both; no new CPT |

## 4. Module map (build order)
| # | Module | What it does | Phase |
|---|---|---|---|
| 0 | Compatibility + safety | Layout-switch safety, tests, deprecations, legacy fixtures | 1 |
| 1 | Trust & schema correctness | Entity type, no third-party aggregate mixing, claims in copy | 1 |
| 2 | Notifications | Owner email on submission, thank-you, approved/rejected | 2 |
| 3 | Collection form builder | Multiple forms, custom fields, consent, conditional; photo first, video later | 2 |
| 4 | Moderation & verification | Statuses, notes, history, evidence-based verification | 3 |
| 5 | Source manager | Per-source status, import history, reconnect, duplicate prevention | 3 |
| 6 | Display, search, REST | Server-side filtered REST listing, sort, pagination | 4 |
| 7 | Woo review automation | Order-triggered requests, reminders, verified purchase | 5 (demand check) |
| 8 | Custom fields / bindings | ACF first, then Block Bindings | 5 |
| 9 | AI | Summaries, sentiment, tags, reply drafts; never creates reviews | 6 |
| 10 | Developer API / webhooks | Only with demand | later |

Admin menu target: Dashboard · All Testimonials · Submissions · Forms · Review Sources · Import/Export · Feedback & NPS · Settings. Extend the existing admin screens; no second dashboard.

## 5. Merged roadmap
Rules: additive, off by default; legacy fixtures; real release date in changelog; user does version bump and build; never delete testimonials on deactivate or delete; demo content never reaches schema.

**Phase 1 — Stability and trust (now)**
1. Verify the layout-switch behaviour in a browser; if items are lost, carry Manual items across layouts (additive, undo-able).
2. Schema: stop emitting a third-party aggregate as the site's own (let it display, label it, or require an explicit opt-in); default entity name/type guidance; keep consolidated document and sample exclusion.
3. Align docs, readme and landing copy with what schema and badges actually do (no "Google stars guaranteed"; Verified badge is display-only).
4. Add `node --test` for item/schema logic, PHP lint step, deprecation scaffolding.
5. Measure a production build; keep the 1.0.5 bundle gains.
6. Trace Facebook token storage/masking and the reviewer-email path; document.

**Phase 2 — Collection: notifications and form builder**
Owner notification on submission, thank-you email (wp_mail, filterable), then multiple forms, custom fields, consent checkbox with a stored record, success messages.

**Phase 3 — Moderation, verification, sources**
Extra statuses (spam/private), notes and history; verification fields only with real evidence; per-source status and import history.

**Phase 4 — Display and discovery**
Server-side REST listing (`bptmb/v1/testimonials`) with filters, sort, pagination; saved views.

**Phase 5 — Automation (demand check first)**
WooCommerce order-triggered review requests (neutral wording, no review gating, incentive disclosure), ACF/Block Bindings.

**Phase 6 — AI (optional, last)**
BYOK via WP Connectors: summary, sentiment, tag suggestions, reply drafts; preview, approve, undo; never creates or edits a review silently.

## 6. Free-only boundary
Everything current stays Free. A future Pro or paid service (managed review sync, bulk email, cloud video, AI usage) is a proposal only; WP.org guideline 5 requires separate add-ons or genuine external services. No licensing code or Pro repo is created.

## 7. Do not do
New layouts, CRM or email marketing, scraping, fake or auto-generated reviews, review gating, "Verified" without evidence, mixing external and own ratings in one aggregate, AI auto-publish, telemetry, new CPT or tables before proven need.

## 8. Where this research differs from the ChatGPT plan
1. **Version.** Plan: 1.0.6. Source: **1.0.7**.
2. **Trustpilot.** Plan treats Trustpilot/G2/Capterra as manual; source has live Google, Facebook and Trustpilot paths (G2/Capterra manual), cron-refreshed, with a Site Health test.
3. **Schema.** Plan asks for a Schema Manager; source already has a consolidated document, sample exclusion and three filters. The real gap is the declared third-party aggregate and defaults.
4. **Layout switching.** Plan says "loads demo content"; source shows the cause: child block is replaced with `createBlock(...)`.
5. **Sources/migration.** Plan lists import and migration as features to build; they exist (Strong, Real, Site Reviews, Woo, CSV).
6. **Notifications.** Plan lists email as a P2 feature; source has **no email at all**, so even the owner submission alert is missing.
7. **New findings:** no consent field, no tests, 36 MB build folder, two CPTs and two shortcodes needing clear docs.
8. **Agreed with the Plan:** collection form + moderation + source/trust are the right investments; no new layouts; no Pro yet.

## 8a. What the market research adds (`MARKET_FUTURE_AI_RESEARCH.md`, 2 Dec; agent-written, 4 support threads read in full, the rest titles only; spot-check before quoting)
- **Baseline:** wp.org shows 200 installs, no ratings, v1.0.6 (1.0.7 not live yet).
- **Competitors:** Strong Testimonials 80k (4.8), Site Reviews 60k (4.9), Real Testimonials 40k (4.7), Rich Showcase for Google Reviews 100k, Smash Balloon Reviews Feed 100k. They paywall video, multiple forms, filters and layouts; we ship most of these free. Our gap is proof (200 installs, no reviews), not features.
- **Google review-snippet rules confirm risk #2:** a business's own reviews (even via widgets) get no stars on LocalBusiness/Organization markup, and Google says "Don't aggregate reviews or ratings from other websites", which bears on the declared third-party aggregate in our consolidated JSON-LD.
- **API costs:** Google Places returns 5 reviews per request, about $25 per 1,000 calls (1,000 free per month); free tier is tight. Facebook needs a Page token. FTC fake-review rule effective 21 Oct 2024. Trustpilot terms and Google caching terms: UNVERIFIED.
- **Pain points seen:** spam, schema bugs, import skips, Google quota, JS errors, accessibility.
- **Future:** WordPress 7.0 AI Client + Connectors verified (AI can be provider-neutral, WP 7.0+ only); 7.1 date from a secondary source; no 2027 plans published.
- **AI:** ten features (summary, sentiment, tags, reply drafts, etc.), all on real submissions, never creating reviews. A 100-testimonial summary costs about a tenth of a cent on a Haiku-class model (the agent's arithmetic).
- **Future Pro:** because most paid features rival products charge for are already free here, willingness to pay is UNVERIFIED; the advice is to wait for more installs and reviews before any paid service.

## 9. Open decisions (product owner)
1. Schema: stop emitting a declared third-party aggregate by default (recommended), or keep it behind an opt-in?
2. Notifications first, or form builder first?
3. Layout-switch fix: carry items across layouts (recommended)?
4. Is a future paid service worth a demand test (research file has the pricing view)?
5. Bump 1.0.7 and release the schema/docs fix as a patch (your release step).

## 10. Not verified
See `AUDIT_2026-12-02.md` §5. Gap statuses come from source checks, not from running the plugin.
