=== Testimonials Block ===
Contributors: bplugins, abuhayat, himur98
Donate link: https://www.buymeacoffee.com/abuhayat
Tags: testimonials, reviews, rating, social proof, video testimonials
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 1.0.8
Requires PHP: 7.4
License: GPLv3 or later
License URI: http://www.gnu.org/licenses/gpl-3.0.html

Testimonials Block makes it easy to display customer testimonials and reviews in a professional, responsive layout using the WordPress block editor.

== Description ==

Build testimonial, review, rating and social proof sections in the block editor. Pick from 40+ layouts, style them to match your site and manage every testimonial in one place. No coding needed.

[Testimonials](https://bplugins.com/products/b-testimonials-block/) | [Support](https://bplugins.com/support/) | [Demo](https://bblockswp.com/demo/testimonials-all-demos/)

= Features =

* **40+ layouts**: grids, sliders, carousels, masonry, card stacks, speech bubbles, timelines, marquees, quote boxes, rating summaries, NPS polls, comparison tables and more.
* **Reviews and ratings**: name, photo, job title, review text and star rating.
* **Video and audio testimonials**: YouTube, Vimeo or MP4 videos, and audio reviews with a waveform player.
* **Review badges**: Google, Facebook, Trustpilot, G2, Capterra and verified buyer badges. Google and Facebook read their official APIs, and Trustpilot and G2 can too with your own API key. For any badge you can also type the score once on the Review Sources screen, or in the block.
* **Testimonial Form**: visitors send a testimonial and you approve it before it shows. A honeypot, a timing check, a link limit, a rate limit and a duplicate check stop spam, with no CAPTCHA.
* **One place to manage**: the Testimonials post type keeps every testimonial, with categories, ready for any layout.
* **Filter, search and Show More**: visitors filter by category, search by keyword and load more without reloading the page.
* **Responsive and easy to style**: columns and gaps per device, plus colors, typography, spacing, borders, shadows, avatars and stars. Long reviews get a Read More link.
* **Rich results**: turn on **Review schema** in Settings to add Schema.org Review and AggregateRating JSON-LD. Google decides whether to show stars.
* **Patterns**: seven ready sections, such as Wall of Love and Ask for a Review.
* **Import**: bring testimonials from Strong Testimonials, Real Testimonials, Site Reviews or WooCommerce reviews, import Google reviews and Facebook recommendations, or use CSV. The other plugin is not changed.
* **Accessible**: ratings, filters, toggles and dialogs work with the keyboard and screen readers.

= Quick start =

1. Open a post or page in the block editor.
2. Add the Testimonials block and pick a layout.
3. Type your reviews, or load them from the Testimonials post type, and style the block in the sidebar.

If the plugin helps you, a [review on WordPress.org](https://wordpress.org/support/plugin/b-testimonials-block/reviews/#new-post) helps others find it.

== Installation ==

1. Go to **Plugins > Add New**, search for **Testimonials Block**, then click **Install Now** and **Activate**.
2. Or upload `testimonials.zip` under **Plugins > Add New > Upload Plugin**, then activate it.

== Frequently Asked Questions ==

= Can I move my testimonials from another plugin? =

Yes. Go to **Testimonials > Import / Export**. Strong Testimonials, Real Testimonials, Site Reviews and WooCommerce product reviews are found even when that plugin is deactivated. Nothing in it is changed, and items already imported are skipped if you run it again.

= Do my testimonials show as stars in Google? =

Turn on **Review schema** on the dashboard Settings page and the plugin adds Review and AggregateRating JSON-LD, which Google reads. Google decides whether to show stars. It is off on new installs, and stays on for sites that used the plugin before 1.0.8. If another plugin already adds review markup, leave it off.

= How do I show one category in a block? =

Set the block to the Testimonials post type and pick a category under Content Source.

= Can visitors send testimonials? =

Yes, with the Testimonial Form block. Nothing is published until you approve it.

= Where do the review badges get their score? =

Google and Facebook read their official APIs. Trustpilot and G2 can too with your own API key. For any badge you can type the score and count on the Review Sources screen or in the block. Trustpilot and G2 badges can also show the platform's own embed widget. A badge with no real score shows a sample in the editor only. These badges are not made or endorsed by Google, Facebook, Trustpilot, G2 or Capterra.

= Where can I get support? =

In the WordPress.org support forum or at [bPlugins Support](https://bplugins.com/support/).

== Screenshots ==

1. Activate the plugin.
2. Add a new page.
3. Add the Testimonials block.
4. Pick a layout.
5. Type your reviews and open the sidebar.
6. The Block Switcher with every layout.
7. Switching layouts loads that layout's sample content.
8. Edit and publish.
9. Centered Cards Grid: Layout and Elements panels.
10. Centered Cards Grid: Card style and Name typography.
11. Video Testimonials: Videos panel and size.
12. Google Reviews Badge: size, alignment and logo.
13. Cards with Read More.
14. Testimonials Slider.
15. Testimonials List.
16. Testimonials Masonry.
17. Testimonials Marquee.
18. Rating Summary.
19. Testimonial Stats.
20. Trust Badges.
21. Client Logos.
22. Video Testimonials.
23. Before & After.
24. Testimonial Form.
25. Centered Cards Grid.
26. Gradient Border Grid.
27. Coverflow Carousel.
28. Compact Reviews List.
29. Avatar Reviews List.
30. Quote Box Showcase.
31. Speech Bubble Cards.
32. Customer Journey Timeline.
33. Stacked Review Cards.
34. Customer Case Study.
35. Google Reviews Badge.
36. Trustpilot Score Badge.
37. G2 Review Badge.
38. Floating Review Badge.
39. Star Rating Progress Bars.
40. Social Proof Toast.
41. Audio Testimonials.
42. Feedback & NPS Poll.
43. Comparison Review Table.
44. FAQ Review Accordion.
45. Hero Testimonial Spotlight.
46. Minimalist Reviews Grid.
47. 3D Flip Perspective Carousel.
48. Floating Avatar Bubbles.
49. Facebook Recommendation Badge.
50. Capterra Score Badge.
51. Verified Buyer Trust Seal.
52. Popup Modal Review Trigger.

== External services ==

Nothing is sent anywhere when you install or activate the plugin. Each service below is used only after you set it up or click something that needs it.

Once a review platform below is connected, your site also asks it again in these cases: an hourly WP-Cron check fetches figures that are older than the cache time (12 hours by default) for platforms a badge has shown in the last 7 days, opening the Review Sources screen, the Import / Export screen (Google and Facebook only) or a block that uses the platform in the editor fetches figures that are out of date, and the "Test & fetch now" button fetches them at once. The cron check stops when no platform is connected.

* **Google Places API** (`places.googleapis.com`, `maps.googleapis.com`): used only if you enter a Google API key and Place ID on the Review Sources screen. Your site sends the key and Place ID and gets back your public rating and reviews. This happens when a Google badge loads its figures, when you press Refresh and when you import reviews. When a block shows Google reviews, the visitor's browser loads each reviewer's profile photo from Google (`googleusercontent.com`). [Terms](https://cloud.google.com/maps-platform/terms) | [Privacy Policy](https://policies.google.com/privacy)
* **Facebook Graph API** (`graph.facebook.com`): used only after you connect a Facebook Page on the Review Sources screen. Your site sends the Page access token and Page ID and gets back the Page rating and recommendations. This happens when a Facebook badge loads its figures, when you press Refresh and when you import. When a block shows Facebook recommendations, the visitor's browser loads each reviewer's profile photo from Facebook (`fbcdn.net`, `fbsbx.com`), so Facebook receives the visitor's IP address and browser details. [Terms](https://developers.facebook.com/terms/) | [Privacy Policy](https://www.facebook.com/privacy/policy/)
* **bPlugins authorisation service** (`api.bplugins.com`): used only when you press "Connect with Facebook" on the Review Sources screen. It does the Facebook login for you and returns your Page access token to your site. Your site sends a random single-use key. [Terms](https://bplugins.com/terms-of-service/) | [Privacy Policy](https://bplugins.com/privacy-policy/)
* **Trustpilot Business API** (`api.trustpilot.com`): used only if you enter a Trustpilot API key and business domain on the Review Sources screen. Your site sends them and gets back your TrustScore, review count and profile link. This happens when a Trustpilot badge loads its figures and when you press Refresh. [Terms](https://legal.trustpilot.com/for-businesses/business-terms-of-use) | [Privacy Policy](https://legal.trustpilot.com/for-reviewers/end-user-privacy-terms)
* **Trustpilot TrustBox** (`widget.trustpilot.com`): used only if you paste a TrustBox embed code on the Review Sources screen and a block is set to show it. The visitor's browser then loads Trustpilot's widget script. [Terms](https://legal.trustpilot.com/for-businesses/business-terms-of-use) | [Privacy Policy](https://legal.trustpilot.com/for-reviewers/end-user-privacy-terms)
* **G2 API** (`data.g2.com`): used only if you enter a G2 API token and product slug on the Review Sources screen. Your site sends them and gets back your rating, review count and product link. This happens when a G2 badge loads its figures and when you press Refresh. [Terms](https://legal.g2.com/terms-of-use) | [Privacy Policy](https://legal.g2.com/privacy-policy)
* **G2 Badge**: used only if you paste a G2 badge embed code on the Review Sources screen and a block is set to show it. The visitor's browser then loads the badge image from G2 (`www.g2.com` or `images.g2crowd.com`, whichever the embed code points to). [Terms](https://legal.g2.com/terms-of-use) | [Privacy Policy](https://legal.g2.com/privacy-policy)
* **Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`): off by default. Only after an administrator turns on "Google Fonts" on the dashboard Settings page, a Google font picked in a block's Typography settings is loaded from Google in the visitor's browser and in the editor. Google then receives the visitor's IP address and browser details. While it is off, system fonts are used. The plugin's admin screens never use Google Fonts. [Terms](https://policies.google.com/terms) | [Privacy Policy](https://policies.google.com/privacy)
* **Live demos** (`bblockswp.com`): when an administrator clicks a Live Demo card on the **Demo & Help** page, or a user who can edit posts clicks a demo link in a block's layout picker in the editor, the demo opens in a new tab on bPlugins' demo site. The browser sends its IP address and browser details to that site. No data about your site is sent. [Terms](https://bplugins.com/terms-of-service/) | [Privacy Policy](https://bplugins.com/privacy-policy/)
* **YouTube and Vimeo**: the **Video Testimonials** block embeds a YouTube or Vimeo video only for a card with such a link (the block's sample card has one), and only after a visitor clicks play. MP4 videos make no outside request. [YouTube Terms](https://www.youtube.com/t/terms) | [YouTube Privacy Policy](https://policies.google.com/privacy) | [Vimeo Terms](https://vimeo.com/terms) | [Vimeo Privacy Policy](https://vimeo.com/privacy)

== Privacy ==

Apart from the services above, the plugin sends nothing to other sites and does not track visitors.

The **Testimonial Form** stores what a visitor enters on your own site: name, email address, job title, company, rating, review text and an optional photo. The email address is never shown, nothing is published until you approve it, and the IP address is not stored. To stop spam, the form and the **Feedback & NPS Poll** count submissions per visitor for one hour under a salted hash of the visitor's network, never the IP address itself.

**Tools > Export Personal Data** and **Tools > Erase Personal Data** cover this data. Erasing keeps the review text without a name. Suggested privacy policy text is under **Settings > Privacy > Policy Guide**.

== Source Code ==

The non-minified source code is public on GitHub:

* **Plugin source:** [github.com/bPlugins/b-testimonials-block](https://github.com/bPlugins/b-testimonials-block)
* **Shared components that `src` imports:** [github.com/bPlugins/bpl-tools](https://github.com/bPlugins/bpl-tools), version [2.0.2](https://github.com/bPlugins/bpl-tools/tree/v2.0.2)

To build it, clone both repositories into the same parent folder, so `bpl-tools` sits next to the plugin folder. Then run `npm install` and `npm run build` in the plugin folder. The build uses @wordpress/scripts (Webpack, Babel, PostCSS) and writes the production files to `build/`.

== Third-Party Libraries ==

* [Swiper](https://github.com/nolimits4web/Swiper) 14.5.0 - MIT License (slider and carousel layouts).
* [react-responsive-masonry](https://github.com/cedricdelpoux/react-responsive-masonry) 2.9.0 - MIT License (Masonry layout).
* [immer](https://github.com/immerjs/immer) 11.2.14 - MIT License (settings state in the editor and dashboard).
* [react-router-dom](https://github.com/remix-run/react-router) 7.18.7 - MIT License (dashboard screens).
* [Font Awesome Free](https://github.com/FortAwesome/Font-Awesome) icons - CC BY 4.0 License, by Fonticons, Inc. (block Icon picker).
* [Bootstrap Icons](https://github.com/twbs/icons) - MIT License (block Icon picker).
* [Lucide](https://github.com/lucide-icons/lucide) icons - ISC License (block Icon picker).
* [Roboto](https://github.com/googlefonts/roboto-3-classic) 3.015 and [Lato](https://www.latofonts.com/) 1.104 fonts - SIL Open Font License 1.1 (bundled in assets/fonts for the admin screens, licence in assets/fonts/OFL.txt).
* [bpl-tools](https://github.com/bPlugins/bpl-tools) 2.0.2 - GPL-2.0-or-later (bPlugins' shared dashboard and editor components).

== Developers ==

Every testimonial block on a page adds to one Schema.org JSON-LD document, printed once in the footer. These filters change it:

* `bpbtb_schema_enabled`: return true or false to override the Settings switch.
* `bpbtb_schema_item_name`: the name of the reviewed item (default: the site name).
* `bpbtb_schema_item_type`: the schema.org type (default: `Product`).
* `bpbtb_schema_max_reviews`: the most reviews in the document (default: 50).
* `bpbtb_schema_data`: the finished document, with `$data` and `$reviews`.
* `bpbtb_schema_excluded_blocks`: block names that add no reviews.

== Changelog ==

= 1.0.8 - 7 December 2026 =
* Notices from WordPress and other plugins are no longer hidden on the plugin's admin pages.
* The Testimonial Form and Feedback & NPS Poll messages can now be translated.
* Connected review platforms are only refreshed in the background when a badge has shown them in the last 7 days, so unused connections spend no API quota.
* Deleting the plugin with "delete data" on no longer removes testimonials when a theme or another plugin also uses the testimonial post type.
* Review quote cards show the reviewer initial when a Google or Facebook photo can no longer be loaded.
* Connect with Facebook saves the Page again, and the review source warning shows again when a connected platform stops answering.
* Disconnecting or reconnecting Facebook, saving Review Sources or deleting the plugin removes the cached Facebook Page token.
* Removed the old local demo preview page and its sample audio files. Every demo link opens the block's page on bblockswp.com.
* Removed the Our Plugins tab and button from the dashboard, so the admin screens no longer ask api.wordpress.org for a plugin list.
* New: Review schema switch on the Settings page. It is off on new installs. Sites that used the plugin before keep their schema on.
* New: `[bpbtb_testimonial]` and `[bpbtb_testimonials_block]` shortcodes. The admin screens now show these names. The old `[testimonial]` and `[testimonials_block]` keep working.
* All review platforms work on every site. Review Sources shows Trustpilot, G2 and Capterra again, with their API key, typed rating and embed code fields.
* Nothing is loaded from other sites on activation or in the dashboard. The admin fonts ship with the plugin, and Google Fonts stay off until you turn them on in Settings.
* The plugin's styles and scripts load only on its own admin pages and in the block editor.
* Review badges no longer show a sample score on the live page.
* A TrustBox code without Trustpilot's loader script now shows the widget.
* The Review Badge Widget no longer shows your testimonial count as a platform's review count.
* Ratings read from an API refresh every 12 hours. The Refresh Window setting is gone, and a value saved earlier still works.
* Testimonials sent through the form are part of the WordPress privacy export and erase tools.
* Notices show only on the plugin's own screens and the Plugins page.
* Demos open in a new tab, and the Welcome page has no upgrade box.
* Swiper, Immer and React Responsive Masonry are updated, and shared files load once per page.
* Fixed: a PHP notice with half star ratings, lost backslashes in reviews, and poll votes from pages without the poll.
* Every text in the block settings can be translated.

Earlier releases are listed in changelog.txt in the plugin folder.
