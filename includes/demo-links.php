<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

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

function bpbtb_demo_url( $slug ) {
	$hosted = bpbtb_hosted_demo_urls();
	return (string) apply_filters( 'bpbtb_demo_url', $hosted[ $slug ] ?? '', $slug );
}

function bpbtb_demo_index_url() {
	return (string) apply_filters( 'bpbtb_demo_index_url', 'https://bblockswp.com/demo/testimonials-all-demos/' );
}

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

function bpbtb_demo_editor_data() {
	wp_add_inline_script(
		'bpbtb-blocks-editor',
		'window.bpbtbDemos = ' . wp_json_encode(
			[
				'index' => bpbtb_demo_index_url(),
				'urls'  => bpbtb_demo_urls(),
			]
		) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'bpbtb_demo_editor_data', 20 );
