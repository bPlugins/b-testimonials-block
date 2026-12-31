<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function bpbtb_sample_testimonials() {
	return [
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Amara Okafor',
			'deg'        => 'Head of Marketing',
			'company'    => 'Northwind Studio',
			'reviewText' => 'We replaced three separate tools with this one. Setup took an afternoon and the team never asked me how to use it.',
			'rating'     => 5,
		],
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Daniel Reyes',
			'deg'        => 'Founder',
			'company'    => 'Bright Harbour',
			'reviewText' => 'Support replied on a Sunday evening with a fix, not a ticket number. That is the reason we renewed.',
			'rating'     => 5,
		],
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Yuki Tanaka',
			'deg'        => 'Product Designer',
			'company'    => 'Foldpath',
			'reviewText' => 'It matched our brand out of the box, which never happens. I spent my time on copy instead of fighting CSS.',
			'rating'     => 5,
		],
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Priya Sharma',
			'deg'        => 'Operations Lead',
			'company'    => 'Cedarline',
			'reviewText' => 'Our conversion rate on the pricing page moved within a fortnight of adding customer quotes above the fold.',
			'rating'     => 4,
		],
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Tom Becker',
			'deg'        => 'Agency Owner',
			'company'    => 'Meridian',
			'reviewText' => 'I have shipped this on eleven client sites now. Not one of them has come back with a layout problem.',
			'rating'     => 5,
		],
		[
			'img'        => [ 'url' => '' ],
			'name'       => 'Sofia Marchetti',
			'deg'        => 'E-commerce Manager',
			'company'    => 'Vellum & Co',
			'reviewText' => 'Shoppers see real names and real photos next to the buy button. Returns went down, which I did not expect.',
			'rating'     => 5,
		],
	];
}


function bpbtb_sample_review_bodies() {
	$bodies = wp_list_pluck( bpbtb_sample_testimonials(), 'reviewText' );
	$bodies[] = 'It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout';
	return (array) apply_filters( 'bpbtb_sample_review_bodies', $bodies );
}

/**
 * The sample texts and figures that blocks and patterns came with before 1.0.8,
 * and the layouts that never show their review texts.
 *
 * @return array
 */
function bpbtb_old_samples() {
	return [
		'texts'   => array_merge(
			array_values( bpbtb_sample_review_bodies() ),
			[
				'Exceptional service and outstanding quality!',
				'Transformed our workflow, highly recommended.',
				'Great support team and very user friendly.',
				'Bought the annual plan',
				'Great experience working with this plugin!',
				'Solid functionality and easy setup.',
				'Just left a 5-star review',
				'Great product and excellent support!',
			]
		),
		'noTexts' => [
			'capterra-review-badge',
			'facebook-review-badge',
			'g2-review-badge',
			'google-review-badge',
			'trustpilot-review-badge',
			'verified-buyer-badge',
			'user-feedback-poll',
		],
		'summary' => [ [ 4.8, 1234 ], [ 4.9, 1240 ] ],
		'stats'   => [ 5000, 4.9, 98 ],
		'badges'  => [ '312 reviews', '1,204 reviews', '486 reviews' ],
		'trust'   => [ 'Verified reviews|100% authentic', 'Money-back|30-day guarantee', 'Secure|SSL protected' ],
		'saved'   => ! empty( wp_count_posts( 'testimonial' )->publish ),
	];
}

/**
 * Whether a badge shows the figures of a connected platform instead of its own.
 *
 * @param array $attributes Block attributes.
 * @return bool
 */
function bpbtb_block_is_connected( $attributes ) {
	$platform = 'manual' === ( $attributes['ratingSource'] ?? 'live' ) ? '' : BPBTB_Review_Sources::platform_for_attributes( $attributes );

	return $platform && BPBTB_Review_Sources::is_connected( $platform ) && ! BPBTB_Review_Sources::has_no_rating( $platform );
}

/**
 * Whether the parent block still waits for a layout. It prints nothing then.
 *
 * @param array $attributes Block attributes.
 * @return bool
 */
function bpbtb_is_empty_block( $attributes ) {
	if ( ! empty( $attributes['useClassicEditor'] ) || ! empty( $attributes['isLegacyBlock'] ) ) {
		return false;
	}

	$items = (array) ( $attributes['items'] ?? [] );
	$item  = 1 === count( $items ) && is_array( $items[0] ?? null ) ? $items[0] : [];

	return 'John Doe' === ( $item['name'] ?? '' )
		&& 'Developer' === ( $item['deg'] ?? '' )
		&& 'It is a long-established fact that a reader will be distracted by the readable content of a page when looking at its layout' === ( $item['reviewText'] ?? '' )
		&& in_array( $attributes['theme'] ?? 'default', [ '', 'default' ], true )
		&& in_array( $attributes['layout'] ?? 'default', [ '', 'default' ], true )
		&& in_array( $attributes['dataSource'] ?? 'manual', [ '', 'manual' ], true );
}

/**
 * Whether a block saved before 1.0.8 shows visitors a sample review or figure.
 * Such a block has no `sample` attribute, and is left as it is.
 *
 * @param array $block Parsed block.
 * @return bool
 */
function bpbtb_block_shows_samples( $block ) {
	foreach ( $block['innerBlocks'] ?? [] as $inner ) {
		if ( bpbtb_block_shows_samples( $inner ) ) {
			return true;
		}
	}

	$name = (string) ( $block['blockName'] ?? '' );
	$type = 0 === strpos( $name, 'bptmb/' ) ? WP_Block_Type_Registry::get_instance()->get_registered( $name ) : null;

	// A block with inner blocks only holds them.
	if ( ! $type || ! empty( $block['innerBlocks'] ) ) {
		return false;
	}

	$attributes = $type->prepare_attributes_for_render( (array) $block['attrs'] );

	if ( isset( $attributes['sample'] ) ) {
		return false;
	}

	if ( 'bptmb/b-testimonials' === $name && bpbtb_is_empty_block( $attributes ) ) {
		return false;
	}

	$samples = bpbtb_old_samples();
	$layout  = $attributes['layout'] ?? '';
	$items   = array_filter( (array) ( $attributes['items'] ?? [] ), 'is_array' );

	if ( 'verified-buyer-badge' === $layout ) {
		return ! array_filter( [ $attributes['badgeTitle'] ?? '', $attributes['badgeDesc'] ?? '' ] );
	}

	if ( 'trust-badges' === $layout ) {
		$own = array_filter( $items, static function ( $item ) use ( $samples ) {
			return ! in_array( implode( '|', array_filter( [ $item['title'] ?? '', $item['subtitle'] ?? '' ], 'is_string' ) ), $samples['trust'], true );
		} );

		return $items && ! $own;
	}

	// A video card without a video plays the sample one.
	if ( 'video-testimonials' === $layout ) {
		return (bool) array_filter( $items, static function ( $item ) {
			return ! empty( $item['sample'] ) && empty( $item['videoUrl'] );
		} );
	}

	// With no saved testimonial yet, these fill in sample figures.
	if ( 'cpt' === ( $attributes['dataSource'] ?? '' ) ) {
		if ( $samples['saved'] || ( 'star-rating-bars' !== $layout && '' !== ( $attributes['badgeScore'] ?? '' ) ) ) {
			return false;
		}

		if ( 'review-badge-widget' === $layout ) {
			return ! bpbtb_block_is_connected( $attributes );
		}

		if ( 'rating-summary' !== $layout ) {
			return 'star-rating-bars' === $layout && ! array_filter( [ 1, 2, 3, 4, 5 ], static function ( $star ) use ( $attributes ) {
				return '' !== ( $attributes[ "star{$star}Count" ] ?? '' );
			} );
		}
	}

	if ( 'rating-summary' === $layout ) {
		return in_array( [ (float) ( $attributes['rating'] ?? 0 ), (int) ( $attributes['count'] ?? 0 ) ], $samples['summary'], true );
	}

	if ( 'testimonial-stats' === $layout ) {
		$numbers = array_column( $items, 'number' );

		return $items && $numbers === array_filter( $numbers, 'is_scalar' ) && ! array_diff( array_map( 'strval', $numbers ), array_map( 'strval', $samples['stats'] ) );
	}

	if ( in_array( $attributes['badgeCount'] ?? '', $samples['badges'], true ) ) {
		return ! bpbtb_block_is_connected( $attributes );
	}

	if ( in_array( $layout, $samples['noTexts'], true ) ) {
		return false;
	}

	// Without its own score or quotes this badge shows the average of its items.
	if ( 'review-badge-widget' === $layout ) {
		$quotes = 'quotes' === ( $attributes['displayMode'] ?? '' ) && 'manual' === ( $attributes['ratingSource'] ?? 'live' )
			? array_filter( array_column( array_filter( (array) ( $attributes['manualQuotes'] ?? [] ), 'is_array' ), 'text' ) )
			: [];

		if ( $quotes || '' !== ( $attributes['badgeScore'] ?? '' ) || bpbtb_block_is_connected( $attributes ) ) {
			return false;
		}
	}

	foreach ( $items as $item ) {
		$text = is_string( $item['reviewText'] ?? null ) ? strtolower( trim( $item['reviewText'] ) ) : '';

		foreach ( $samples['texts'] as $sample ) {
			if ( is_string( $sample ) && '' !== $sample && 0 === strpos( $text, strtolower( $sample ) ) ) {
				return true;
			}
		}
	}

	return false;
}

/**
 * Mark the pages that still show sample reviews in the list of pages and posts.
 *
 * @param string[] $states Post states.
 * @param WP_Post  $post   Post.
 * @return string[]
 */
function bpbtb_sample_post_state( $states, $post ) {
	if ( false === strpos( $post->post_content, '<!-- wp:bptmb/' ) || ! current_user_can( 'edit_post', $post->ID ) ) {
		return $states;
	}

	foreach ( parse_blocks( $post->post_content ) as $block ) {
		if ( bpbtb_block_shows_samples( $block ) ) {
			$states['bpbtb_samples'] = esc_html__( 'Shows sample reviews', 'b-testimonials-block' );
			break;
		}
	}

	return $states;
}
add_filter( 'display_post_states', 'bpbtb_sample_post_state', 10, 2 );

function bpbtb_editor_samples() {
	wp_add_inline_script(
		'bpbtb-blocks-editor',
		'window.bpbtbSamples = ' . wp_json_encode( bpbtb_old_samples(), JSON_HEX_TAG ) . ';',
		'before'
	);

	if ( bpbtb_keeps_old_names() ) {
		wp_add_inline_script( 'bpbtb-blocks-editor', 'window.bpbtbOldNames = true;', 'before' );
	}
}
add_action( 'enqueue_block_editor_assets', 'bpbtb_editor_samples', 20 );
