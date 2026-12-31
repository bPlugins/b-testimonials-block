=== Testimonials Block – Customer Reviews, Ratings, Badges & Video Testimonials ===
Contributors: bplugins, abuhayat, himur98
Donate link: https://www.buymeacoffee.com/abuhayat
Tags: testimonials, reviews, rating, social proof, video testimonials
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 1.0.8
Requires PHP: 7.4
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Testimonials Block makes it easy to display customer testimonials and reviews in a professional, responsive layout using the WordPress block editor.

== Description ==

Build testimonial, review, rating and social proof sections in the block editor. Pick from 39 layouts, style them to match your site and manage every testimonial in one place. No coding needed.

[Testimonials](https://bplugins.com/products/b-testimonials-block/) | [Support](https://bplugins.com/support/) | [Demo](https://bblockswp.com/demo/testimonials-all-demos/)

= Features =

* **39 layouts**: grids, sliders, carousels, masonry, card stacks, speech bubbles, timelines, marquees, quote boxes, rating summaries, NPS polls, comparison tables and more.
* **Reviews and ratings**: name, photo, job title, review text and star rating.
* **Video and audio testimonials**: YouTube, Vimeo or MP4 videos, and audio reviews with a waveform player.
* **Review badges**: Google, Facebook, Trustpilot, G2, Capterra and verified buyer badges. Google and Facebook read their official APIs, and Trustpilot and G2 can too with your own API key. Google ratings are never saved; they are read when a badge is shown, up to 30 times a day. For any badge you can also type the score once on the Review Sources screen, or in the block.
* **Testimonial Form**: visitors send a testimonial and you approve it before it shows. A honeypot, a timing check, a link limit, a rate limit and a duplicate check stop spam, with no CAPTCHA.
* **One place to manage**: the Testimonials post type keeps every testimonial, with categories, ready for any layout.
* **Filter, search and Show More**: visitors filter by category, search by keyword and load more without reloading the page.
* **Responsive and easy to style**: columns and gaps per device, plus colors, typography, spacing, borders, shadows, avatars and stars. Long reviews get a Read More link.
* **Rich results**: turn on **Review schema** in Settings to add Schema.org Review and AggregateRating JSON-LD. Google decides whether to show stars.
* **Patterns**: seven ready sections, such as Wall of Love and Ask for a Review.
* **Import**: bring testimonials from Strong Testimonials or WooCommerce reviews, import Facebook recommendations, or use CSV. The other plugin is not changed.
* **Accessible**: ratings, filters, toggles and dialogs work with the keyboard and screen readers.

= Quick start =

1. Open a post or page in the block editor.
2. Add the Testimonials block and pick a layout.
3. Type your reviews, or load them from the Testimonials post type, and style the block in the sidebar.

If the plugin helps you, a [review on WordPress.org](https://wordpress.org/support/plugin/b-testimonials-block/reviews/#new-post) helps others find it.

== Installation ==

1. Go to **Plugins > Add New**, search for **Testimonials Block**, then click **Install Now** and **Activate**.
2. Or upload `b-testimonials-block.zip` under **Plugins > Add New > Upload Plugin**, then activate it.

== Frequently Asked Questions ==

= Can I move my testimonials from another plugin? =

Yes. Go to **Testimonials > Import / Export**. Strong Testimonials and WooCommerce product reviews are found even when that plugin is deactivated. Nothing in it is changed, and items already imported are skipped if you run it again.

= Do my testimonials show as stars in Google? =

Turn on **Review schema** on the dashboard Settings page and the plugin adds Review and AggregateRating JSON-LD, which Google reads. Google decides whether to show stars. It is off on new installs, and stays on for sites that used the plugin before 1.0.7. If another plugin already adds review markup, leave it off.

= How do I show one category in a block? =

Set the block to the Testimonials post type and pick a category under Content Source.

= Can visitors send testimonials? =

Yes, with the Testimonial Form block. Nothing is published until you approve it.

= Where do the review badges get their score? =

Google and Facebook read their official APIs. Trustpilot and G2 can too with your own API key. For any badge you can type the score and count on the Review Sources screen or in the block. A platform badge with no real score shows a sample in the editor only. These badges are not made or endorsed by Google, Facebook, Trustpilot, G2 or Capterra.

= Where can I get support? =

In the WordPress.org support forum or at [bPlugins Support](https://bplugins.com/support/).

== Screenshots ==

1. Activate the plugin.
2. Add a new page.
3. Add the Testimonials block.
4. Pick a layout.
5. Type your reviews and open the sidebar.
6. The Block Switcher with every layout.
7. Switching layouts keeps your testimonials.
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

Once a review platform below other than Google is connected, your site also asks it again in these cases: an hourly WP-Cron check fetches figures that are older than the cache time (12 hours by default) for platforms a badge has shown in the last 7 days, opening the Review Sources screen, the Import / Export screen (Facebook only) or a block that uses the platform in the editor fetches figures that are out of date, a visitor's page view fetches them when none are saved yet, and the "Test & fetch now" button fetches them at once. The cron check stops when no platform is connected.

* **Google Places API** (`places.googleapis.com`): used only if you enter a Google API key and Place ID on the Review Sources screen. Your site sends the key and Place ID and gets back your public rating and reviews. Google does not allow its ratings and reviews to be saved, so nothing is kept: your site asks again each time a visitor's page shows a Google badge, when an administrator opens the Review Sources screen, when anyone who can edit posts opens a Google block in the editor, and when an administrator presses "Test & fetch now". It stops at 30 requests a day, and at 10 a day for each visitor's network and for each logged-in user who is not an administrator, which keeps a site inside Google's free allowance, and then shows the rating you typed on the Review Sources screen, if any. Google may bill your Google Cloud account if you raise the limit. When a block shows Google reviews, the visitor's browser loads each reviewer's profile photo from Google (`googleusercontent.com`). [Terms](https://cloud.google.com/maps-platform/terms) | [Privacy Policy](https://policies.google.com/privacy)
* **Facebook Graph API** (`graph.facebook.com`): used only after you connect a Facebook Page on the Review Sources screen. Your site sends the Page access token and Page ID and gets back the Page rating and recommendations. This happens when a Facebook badge loads its figures, when you press Refresh and when you import. When a block shows Facebook recommendations, the visitor's browser loads each reviewer's profile photo from Facebook (`fbcdn.net`, `fbsbx.com`), so Facebook receives the visitor's IP address and browser details. [Terms](https://developers.facebook.com/terms/) | [Privacy Policy](https://www.facebook.com/privacy/policy/)
* **bPlugins authorisation service** (`api.bplugins.com`): used only when you press "Connect with Facebook" on the Review Sources screen. It does the Facebook login for you in a popup, which reads the list of your Pages so you can choose one. bPlugins' server receives your Facebook user ID, your user access token, and the access token and ID of the Page you choose, and returns them to your site, which saves only the Page access token and Page ID. The tokens wait on bPlugins' server only so your site can collect them, and expire there one hour after the last step of the login. The server keeps your Facebook user ID and the single-use key of each login, without the tokens, so that it can find and delete your data when Facebook sends it a deletion request. Your site sends a random single-use key and, as WordPress does with its requests, its own address. The popup sends your IP address, browser details and, as browsers do, the address of your site. [Terms](https://bplugins.com/terms-of-service/) | [Privacy Policy](https://bplugins.com/privacy-policy/)
* **Trustpilot Business API** (`api.trustpilot.com`): used only if you enter a Trustpilot API key and business domain on the Review Sources screen. Your site sends them and gets back your TrustScore, review count and profile link. This happens when a Trustpilot badge loads its figures and when you press Refresh. [Terms](https://corporate.trustpilot.com/legal/for-businesses/terms-of-use-and-sale-for-businesses) | [Privacy Policy](https://legal.trustpilot.com/for-reviewers/end-user-privacy-terms)
* **G2 API** (`data.g2.com`): used only if you enter a G2 API token and product slug on the Review Sources screen. Your site sends them and gets back your rating, review count and product link. This happens when a G2 badge loads its figures and when you press Refresh. [Terms](https://legal.g2.com/terms-of-use) | [Privacy Policy](https://legal.g2.com/privacy-policy)
* **Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`): off until an administrator turns on "Google Fonts" on the dashboard Settings page. While it is on, a Google font picked in a block's Typography settings is loaded from Google in the visitor's browser and in the editor. Google then receives the visitor's IP address and browser details. While it is off, system fonts are used. The plugin's admin screens never use Google Fonts. [Terms](https://policies.google.com/terms) | [Privacy Policy](https://policies.google.com/privacy)
* **Live demos** (`bblockswp.com`): when an administrator clicks a Live Demo card on the **Demo & Help** page, or a user who can edit posts clicks a demo link in a block's layout picker in the editor, the demo opens in a new tab on bPlugins' demo site. The browser sends its IP address and browser details to that site. No data about your site is sent. [Terms](https://bplugins.com/terms-of-service/) | [Privacy Policy](https://bplugins.com/privacy-policy/)
* **Facebook group** (`facebook.com`): only when you click the community link in the dashboard. The group opens in a new browser tab. [Terms](https://www.facebook.com/terms.php) | [Privacy Policy](https://www.facebook.com/privacy/policy/)
* **YouTube and Vimeo** (`www.youtube.com`, `player.vimeo.com`): the **Video Testimonials** block embeds a YouTube or Vimeo video only for a card where you added such a link, and only after a visitor clicks play. MP4 videos and the sample video, which ships with the plugin, make no outside request. [YouTube Terms](https://www.youtube.com/t/terms) | [YouTube Privacy Policy](https://policies.google.com/privacy) | [Vimeo Terms](https://vimeo.com/terms) | [Vimeo Privacy Policy](https://vimeo.com/privacy)

== Privacy ==

Apart from the services above, the plugin sends nothing to other sites and does not track visitors.

The **Testimonial Form** stores what a visitor enters on your own site: name, email address, job title, company, rating, review text and an optional photo. Hidden data in the photo, such as the place where it was taken, is removed before it is saved. The email address is never shown, nothing is published until you approve it, and the IP address is not stored. To stop spam, the form and the **Feedback & NPS Poll** count submissions per visitor for one hour under a salted hash of the visitor's network, never the IP address itself. A Google badge counts its requests the same way for one day.

**Tools > Export Personal Data** and **Tools > Erase Personal Data** cover this data. Erasing keeps the review text without a name. Suggested privacy policy text is under **Settings > Privacy > Policy Guide**.

== Source Code ==

The non-minified source code is public on GitHub:

* **Plugin source:** [github.com/bPlugins/b-testimonials-block](https://github.com/bPlugins/b-testimonials-block), version [1.0.8](https://github.com/bPlugins/b-testimonials-block/tree/v1.0.8). Each release has a tag, except 1.0.1, which was made outside this repository. The tags of versions before 1.0.8 can differ slightly from the files on WordPress.org.
* **Shared components that `src` imports:** [github.com/bPlugins/bpl-tools](https://github.com/bPlugins/bpl-tools), version 3.2.1, commit [0d99103](https://github.com/bPlugins/bpl-tools/tree/0d99103)

To build it, clone both repositories into the same parent folder, so `bpl-tools` sits next to the plugin folder, and run `git checkout 0d99103` in `bpl-tools`. Then run `npm ci` and `npm run build` in the plugin folder. The packages that `bpl-tools` code needs come from the plugin's `package-lock.json`, so `bpl-tools` needs no install of its own. The build uses @wordpress/scripts (Webpack, Babel, PostCSS) and writes the production files to `build/`.

== Third-Party Libraries ==

* [Swiper](https://github.com/nolimits4web/Swiper) 14.5.0 - MIT License (slider and carousel layouts).
* [react-responsive-masonry](https://github.com/cedricdelpoux/react-responsive-masonry) 2.9.1 - MIT License (Masonry layout).
* [immer](https://github.com/immerjs/immer) 11.2.26 - MIT License (settings state in the editor and dashboard).
* [react-router-dom](https://github.com/remix-run/react-router) 7.18.8 - MIT License (dashboard screens).
* [Font Awesome Free](https://github.com/FortAwesome/Font-Awesome) icons - CC BY 4.0 License, by Fonticons, Inc. (block Icon picker).
* [Bootstrap Icons](https://github.com/twbs/icons) - MIT License (block Icon picker).
* [Lucide](https://github.com/lucide-icons/lucide) icons - ISC License (block Icon picker).
* [Roboto](https://github.com/googlefonts/roboto-3-classic) 3.015 and [Lato](https://www.latofonts.com/) 1.104 fonts - SIL Open Font License 1.1 (bundled in assets/fonts for the admin screens, licence in assets/fonts/OFL.txt).
* [bpl-tools](https://github.com/bPlugins/bpl-tools) 3.2.1 - GPL-2.0-or-later (bPlugins' shared dashboard and editor components).
* The sample video and poster in the Video Testimonials block were made for this plugin and share its license.

== Developers ==

Every testimonial block on a page adds to one Schema.org JSON-LD document, printed once in the footer. These filters change it:

* `bpbtb_schema_enabled`: return true or false to override the Settings switch.
* `bpbtb_schema_item_name`: the name of the reviewed item (default: the site name).
* `bpbtb_schema_item_type`: the schema.org type (default: `Product`).
* `bpbtb_schema_max_reviews`: the most reviews in the document (default: 50).
* `bpbtb_schema_data`: the finished document, with `$data` and `$reviews`.
* `bpbtb_schema_excluded_blocks`: block names that add no reviews.

The most Google Places requests in a day is 30. Change it with the `bpbtb_google_daily_limit` filter.

== Changelog ==

= 1.0.9 =
* Security: visitors who are not logged in can no longer list testimonials, testimonial blocks or categories through the REST API.
* Data saved by 1.0.7 and older from the review platforms is cleaned before it is used.
* The place, the time and other hidden data are removed from a photo sent with the Testimonial Form. Photos already on your site do not change.
* Changing the layout keeps the testimonials you typed and their colours. If the new layout cannot show them, the editor asks first.
* A second copy of the plugin in another folder no longer stops the site with a critical error, in whichever order the two copies load.
* Names with bold or italic text show correctly in every layout.
* The marquee and the testimonial form work on right-to-left sites.
* The review schema leaves out blocks that are switched off and reviews of a layout that was replaced.
* Poll votes count wherever the poll is shown.
* New Testimonial Stats and Trust Badges blocks start with their labels in the language of your site.
* Quote Box Showcase no longer offers a second card colour that the card never used, and Floating Avatar Bubbles no longer offers a name colour (the bubble uses the accent colour).
* Compact Reviews List: a photo size you set is now used. Lists where the size was never changed look the same.

= 1.0.8 - 28 December 2026 =
* Security: A testimonial form typed into block markup can no longer send visitors' details to another site.
* The copy shortcode button in the editor works on sites without https.
* Testimonial text, icons and poster image URLs are sanitized.
* Security: style settings can no longer load files from other sites.
* Security: Video testimonial players can no longer be used to run scripts from typed block markup.
* Removed the TrustBox and G2 Badge embed code fields. Badges that used a widget show your typed or API rating, so check that a score is set on the Review Sources screen.
* Data received from review platforms is sanitized before it is saved.
* Security: visitor text can no longer run shortcodes, and poll votes, CSV files and data erasure are hardened.
* Styles and scripts shared by the blocks load once per page.
* More front end labels can be translated.
* Google ratings and reviews are no longer saved, as Google's terms require. Badges read them when shown, up to 30 times a day, and Google reviews can no longer be imported. Testimonials already imported stay.
* All review platforms work on every site. Review Sources shows Trustpilot, G2 and Capterra again.
* Nothing is loaded from other sites on activation or in the dashboard. Google Fonts stay off until you turn them on in Settings, also on sites that used the plugin before.
* The plugin loads its files only on its own admin pages and in the block editor, and its notices show only there.
* New: Review schema switch on the Settings page. It is off on new installs. Sites that used the plugin before keep their schema on.
* New: `[bpbtb_testimonial]` and `[bpbtb_testimonials_block]` shortcodes. The old `[testimonial]` and `[testimonials_block]` keep working.
* Removed the Our Plugins tab and the local demo preview. Demos open on bblockswp.com in a new tab.
* Review badges no longer show a sample score on the live page, and the Review Badge Widget no longer shows your testimonial count as a platform count.
* New Rating Summary, Testimonial Stats, Star Rating Bars and Social Proof Toast blocks keep their sample content off the live page until you edit it. Blocks you already use do not change.
* The Review Platform Trust Bar and SaaS Hero patterns no longer come with sample scores.
* The sample reviews in the block patterns stay off the live page until you change them. Patterns already on your pages do not change: if you left their sample reviews and scores in, visitors still see them, so replace them with your own. The lists of pages and posts mark such a page with "Shows sample reviews", and the block says so in the editor. Trust Badges, Verified Buyer Trust Seal, Video Testimonials and Review Badge Widget blocks that still show what they came with are marked too.
* Deleting the plugin with its data leaves testimonials made by other plugins alone.
* Connect with Facebook saves the Page again.
* Testimonials sent through the form are part of the WordPress privacy export and erase tools.
* More texts in the blocks and the editor can be translated.
* The Video Testimonials sample card plays a short video that ships with the plugin instead of a YouTube video.
* New Video Testimonials blocks keep their sample card off the live page until you add your own video. Blocks you already use do not change.
* The help buttons on the Welcome page open the FAQ of this plugin.
* Copying a shortcode copies all of it. The closing bracket was cut off for longer post IDs.
* The NPS Poll settings and the review warning no longer stop with an error when they get data in an unexpected format.
* The old `[testimonial]` and `[testimonials_block]` shortcodes no longer replace the same shortcode of another plugin.
* The Testimonial Form and the poll work for logged-in visitors on a cached page.
* Permanently deleting a testimonial also deletes the photo sent with it, unless the site uses the photo elsewhere. Photos sent before this version stay.
* A review that comes without a rating shows no stars instead of five, and is left out of averages and schema. Set the rating of a testimonial to 0 for the same.
* CSV export has a status column, and import keeps drafts, pending and private testimonials that way.
* The Testimonial Form works on pages cached for more than 12 hours.
* Deleting the plugin with its data removes only photos sent through the form, and only when the site does not use them elsewhere.
* Rating Summary schema is correct when the rating is out of a number other than 5.
* Rating Summary and Star Rating Bars never mix sample numbers with your saved testimonials, and stay off the live page when none of them has a rating.
* Uninstalling the plugin removes saved API keys and keeps the ratings you typed, unless you chose to delete the data.
* A photo sent with a testimonial is also kept when it is used in a gallery, a widget, a category or the site settings.
* A wrong character in a font or color setting no longer breaks the styles of the block.
* The All Blocks page of the dashboard fits small screens.
* Editing one item of a new Social Proof Toast, Comparison Review Table or Trust Badges block no longer puts the other sample items on the live page. Blocks you already use do not change.
* CSV export and import keep scheduled testimonials and passwords, and importing the same file again adds nothing twice.
* The Testimonial Form says when a photo is too large or of a type it cannot use, instead of leaving it out without a word.
* The Submissions page has page links, and its select all box works.
* A new Customer Case Study block keeps its sample text off the live page until you change it. Blocks you already use do not change.
* A new Review Badge Widget with only a typed score no longer adds "Based on 1 review".
* CSV import turns ratings out of 10 or 100 into stars out of 5, and says so.
* A logged-in user who is not an administrator can use at most 10 of the day's 30 Google requests.
* A block that is on a page twice, such as a synced pattern, gets its own id each time.
* CSV import accepts files with a link in a review on every PHP version. Some servers called them not a CSV.
* A review platform that answers in an unexpected format no longer breaks the page with the badge.
* The Testimonial Form refuses a PNG photo that is cut off, and says so.
* An old link past the last page of Submissions opens the last page.
* The Masonry layout no longer stops with an error when a column number was saved as text.
* A review count below zero or far too large from a platform is ignored, and a Facebook recommendation of an unknown kind gets no stars instead of one.
* Review schema is also off on the sites of a multisite network when the plugin is new there.
* The Ask for a Review pattern lists the reviews you approve instead of sample ones.
* A space or Enter typed into a review in the editor is no longer lost.
* Erasing personal data keeps a photo the site also uses elsewhere, and says so.
* Importing from another plugin keeps the password of a protected testimonial, and WooCommerce reviews of products that are not public wait for approval.
* CSV import adds a row that is twice in the same file once, and reads 4,5 as 4.5 stars, 8/10 as 4 stars and "4 stars" as 4.
* CSV import keeps accented letters of a file saved by Excel on Windows.
* The styles of the sliders, the editor panels and the dashboard no longer reach other plugins.
* Class names and CSS variables on the page start with `bpbtb`. A site that already had the plugin keeps the old names too, so your own CSS keeps working.
* The slider and grid layouts work when a column number was saved as text.
* The Testimonial Form also refuses a JPG, WebP or GIF photo that is cut off.
* Sliders, the marquee, the card stack and the floating bubbles stand still for visitors whose device asks for less motion.
* The daily Google request limit also holds when many visitors come at the same moment.
* The slider arrows sit on both sides on right to left sites.
* A Trustpilot or G2 badge keeps its last live rating when the platform cannot be read for a while.
* Review schema leaves out sample reviews, sample numbers and reviews without stars, and shows the & sign correctly.
* Activating the plugin for a whole network no longer leaves Network Admin.
* The Case Study Card shows only the review of a saved testimonial, without sample challenge and result texts.
* New Review Badge Widget, Verified Buyer Trust Seal and Trust Badges blocks keep their sample content off the live page until you add your own. Setting your rating in a new Rating Summary or Testimonial Stats block clears the other sample numbers. Blocks you already use do not change.
* Facebook ratings and reviews use a current version of the Facebook API.
* Block descriptions say what each block does.
* Swiper and Immer are updated, and several small fixes.

The full list for this release and every earlier release is in changelog.txt in the plugin folder.
