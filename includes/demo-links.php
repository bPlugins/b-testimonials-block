<?php
/**
 * Demo links for the Demos screen, the All Blocks screen and the editor's
 * layout pickers. Every block has a page on bblockswp.com.
 *
 * @package b-testimonials-block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Demo page per block, keyed by the block name without the `bptmb/` prefix.
 *
 * @return array<string, string> slug => demo URL.
 */
function bpbtb_hosted_demo_urls() {
	return [
		'b-testimonials'               => 'https://bblockswp.com/demo/testimonials-default/',
		'testimonials-grid-2'          => 'https://bblockswp.com/demo/testimonials-centered-cards-grid/',
		'testimonials-grid-3'          => 'https://bblockswp.com/demo/testimonials-gradient-border-grid/',
		'testimonials-grid-minimal'    => 'https://bblockswp.com/demo/testimonials-minimalist-reviews-grid/',
		'testimonials-list'            => 'https://bblockswp.com/demo/testimonials-list/',
		'testimonials-compact'         => 'https://bblockswp.com/demo/testimonials-compact-reviews-list/',
		'testimonials-avatar-list'     => 'https://bblockswp.com/demo/testimonials-avatar-reviews-list/',
		'testimonials-masonry'         => 'https://bblockswp.com/demo/testimonials-masonry/',
		'testimonials-card-stack'      => 'https://bblockswp.com/demo/testimonials-stacked-review-cards/',
		'testimonials-floating-bubble' => 'https://bblockswp.com/demo/testimonials-floating-avatar-bubbles/',
		'testimonials-slider'          => 'https://bblockswp.com/demo/testimonials-slider/',
		'testimonials-carousel-2'      => 'https://bblockswp.com/demo/testimonials-coverflow-carousel/',
		'testimonials-slider-3d'       => 'https://bblockswp.com/demo/testimonials-3d-flip-perspective-carousel/',
		'testimonials-marquee'         => 'https://bblockswp.com/demo/testimonials-marquee/',
		'social-proof-toast'           => 'https://bblockswp.com/demo/testimonials-social-proof-toast/',
		'testimonials-hero'            => 'https://bblockswp.com/demo/testimonials-hero-testimonial-spotlight/',
		'testimonials-quote-box'       => 'https://bblockswp.com/demo/testimonials-quote-box-showcase/',
		'testimonials-speech-bubble'   => 'https://bblockswp.com/demo/testimonials-speech-bubble-cards/',
		'testimonials-timeline'        => 'https://bblockswp.com/demo/testimonials-customer-journey-timeline/',
		'case-study-card'              => 'https://bblockswp.com/demo/testimonials-customer-case-study/',
		'video-testimonials'           => 'https://bblockswp.com/demo/video-testimonials/',
		'audio-testimonials'           => 'https://bblockswp.com/demo/audio-testimonials/',
		'before-after'                 => 'https://bblockswp.com/demo/testimonials-before-after/',
		'rating-summary'               => 'https://bblockswp.com/demo/testimonials-rating-summary/',
		'star-rating-bars'             => 'https://bblockswp.com/demo/testimonials-star-rating-progress-bars/',
		'testimonial-stats'            => 'https://bblockswp.com/demo/testimonials-testimonial-stats/',
		'comparison-testimonial-table' => 'https://bblockswp.com/demo/testimonials-comparison-review-table/',
		'google-review-badge'          => 'https://bblockswp.com/demo/testimonials-google-reviews-badge/',
		'facebook-review-badge'        => 'https://bblockswp.com/demo/testimonials-facebook-recommendation-badge/',
		'g2-review-badge'              => 'https://bblockswp.com/demo/testimonials-g2-review-badge/',
		'capterra-review-badge'        => 'https://bblockswp.com/demo/testimonials-capterra-score-badge/',
		'trustpilot-review-badge'      => 'https://bblockswp.com/demo/testimonials-trustpilot-score-badge/',
		'review-badge-widget'          => 'https://bblockswp.com/demo/testimonials-floating-review-badge/',
		'verified-buyer-badge'         => 'https://bblockswp.com/demo/testimonials-verified-buyer-trust-seal/',
		'trust-badges'                 => 'https://bblockswp.com/demo/testimonials-trust-badges/',
		'client-logos'                 => 'https://bblockswp.com/demo/testimonials-client-logos/',
		'testimonial-form'             => 'https://bblockswp.com/demo/testimonials-testimonial-form/',
		'user-feedback-poll'           => 'https://bblockswp.com/demo/testimonials-feedback-nps-poll/',
		'faq-testimonial-accordion'    => 'https://bblockswp.com/demo/testimonials-faq-review-accordion/',
		'testimonials-popup-modal'     => 'https://bblockswp.com/demo/testimonials-popup-modal-review-trigger/',
	];
}

/**
 * One block's demo URL, or '' when it has none.
 *
 * @param string $slug Block name without the `bptmb/` prefix.
 * @return string
 */
function bpbtb_demo_url( $slug ) {
	$hosted = bpbtb_hosted_demo_urls();

	/**
	 * Filters one block's demo URL.
	 *
	 * @param string $url  The demo URL, or '' when the block has none.
	 * @param string $slug Block name without the `bptmb/` prefix.
	 */
	return (string) apply_filters( 'bpbtb_demo_url', $hosted[ $slug ] ?? '', $slug );
}

/**
 * The page that lists every demo.
 *
 * @return string
 */
function bpbtb_demo_index_url() {
	/**
	 * Filters the URL of the demo index.
	 *
	 * @param string $url The demo index URL.
	 */
	return (string) apply_filters( 'bpbtb_demo_index_url', 'https://bblockswp.com/demo/testimonials-all-demos/' );
}

/**
 * Demo URLs for the blocks that are registered, so a block switched off on the
 * All Blocks screen gets no link.
 *
 * @return array<string, string> slug => demo URL.
 */
function bpbtb_demo_urls() {
	$urls = [];

	if ( ! class_exists( 'WP_Block_Type_Registry' ) ) {
		return $urls;
	}

	foreach ( array_keys( WP_Block_Type_Registry::get_instance()->get_all_registered() ) as $name ) {
		if ( 0 !== strpos( $name, 'bptmb/' ) ) {
			continue;
		}

		$slug = substr( $name, strlen( 'bptmb/' ) );
		$url  = bpbtb_demo_url( $slug );

		if ( '' !== $url ) {
			$urls[ $slug ] = $url;
		}
	}

	return $urls;
}

/**
 * Hand the editor the demo URLs. `wp-blocks` loads with every block, so one
 * inline script reaches all of them.
 */
function bpbtb_demo_editor_data() {
	wp_add_inline_script(
		'wp-blocks',
		'window.bpbtbDemos = ' . wp_json_encode(
			[
				'index' => bpbtb_demo_index_url(),
				'urls'  => bpbtb_demo_urls(),
			]
		) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'bpbtb_demo_editor_data' );
