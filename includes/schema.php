<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const BPBTB_SCHEMA_OPTION    = 'bpbtb_review_schema';
const BPBTB_OLD_NAMES_OPTION = 'bpbtb_old_names';

function bpbtb_schema_setting() {
	$value = get_option( BPBTB_SCHEMA_OPTION, null );

	return null === $value ? true : (bool) $value;
}

function bpbtb_new_install_defaults() {
	global $wpdb;

	if ( null !== get_option( BPBTB_SCHEMA_OPTION, null ) ) {
		return;
	}

	$has_testimonials = (bool) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_type = %s LIMIT 1", 'testimonial' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
	$has_blocks       = $has_testimonials || (bool) $wpdb->get_var( $wpdb->prepare( "SELECT ID FROM {$wpdb->posts} WHERE post_content LIKE %s LIMIT 1", '%' . $wpdb->esc_like( '<!-- wp:bptmb/' ) . '%' ) ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery

	if ( ! $has_blocks ) {
		add_option( BPBTB_SCHEMA_OPTION, '0' );

		// The admin sets this one on its first load, so an earlier install has it.
		if ( ! get_option( BPBTB_Review_Request::INSTALLED_OPTION ) ) {
			add_option( BPBTB_OLD_NAMES_OPTION, '0' );
		}
	}
}

/**
 * Whether blocks keep the class names and id from before 1.0.8 beside the new ones.
 * Only a new site has the option, so every other site's own CSS keeps working.
 *
 * @return bool
 */
function bpbtb_keeps_old_names() {
	return '0' !== get_option( BPBTB_OLD_NAMES_OPTION, '1' );
}

/**
 * Set the defaults on every site when the plugin is activated for a network.
 */
function bpbtb_network_install_defaults() {
	foreach ( get_sites( [ 'fields' => 'ids', 'number' => 0 ] ) as $site_id ) {
		switch_to_blog( $site_id );
		bpbtb_new_install_defaults();
		restore_current_blog();
	}
}

/**
 * The same for a site added to the network later.
 *
 * @param WP_Site $site New site.
 */
function bpbtb_new_site_defaults( $site ) {
	$active = (array) get_site_option( 'active_sitewide_plugins', [] );

	if ( isset( $active[ plugin_basename( dirname( __DIR__ ) . '/b-testimonials-block.php' ) ] ) ) {
		switch_to_blog( $site->blog_id );
		bpbtb_new_install_defaults();
		restore_current_blog();
	}
}
add_action( 'wp_initialize_site', 'bpbtb_new_site_defaults', 100 );

function bpbtb_schema_enabled() {
	if ( is_admin() || is_feed() ) {
		return false;
	}

	if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
		return false;
	}

	return (bool) apply_filters( 'bpbtb_schema_enabled', bpbtb_schema_setting() );
}

function bpbtb_schema_excluded_blocks() {
	return (array) apply_filters(
		'bpbtb_schema_excluded_blocks',
		[
			'bptmb/capterra-review-badge',
			'bptmb/facebook-review-badge',
			'bptmb/g2-review-badge',
			'bptmb/google-review-badge',
			'bptmb/trustpilot-review-badge',
			'bptmb/review-badge-widget',
			'bptmb/verified-buyer-badge',
			'bptmb/trust-badges',
			'bptmb/client-logos',
			'bptmb/before-after',
			'bptmb/testimonial-form',
			'bptmb/testimonial-stats',
			'bptmb/star-rating-bars',
			'bptmb/user-feedback-poll',
		]
	);
}

function bpbtb_schema_is_sample_body( $body ) {
	$body = strtolower( trim( $body ) );

	if ( '' === $body ) {
		return false;
	}

	$samples = function_exists( 'bpbtb_sample_review_bodies' ) ? bpbtb_sample_review_bodies() : [];

	foreach ( $samples as $sample ) {
		$sample = strtolower( trim( (string) $sample ) );

		if ( '' !== $sample && 0 === strpos( $body, $sample ) ) {
			return true;
		}
	}

	// The shorter ones from before 1.0.8 count only as a whole, a real review may start the same.
	return in_array( $body, array_map( 'strtolower', array_filter( bpbtb_old_samples()['texts'], 'is_string' ) ), true );
}


function bpbtb_schema_bucket( $add = null ) {
	static $reviews = [];

	if ( null !== $add ) {
		$reviews[] = $add;
	}

	return $reviews;
}


function bpbtb_schema_declared_aggregate( $set = null ) {
	static $aggregate = null;

	if ( null !== $set ) {
		$aggregate = $set;
	}

	return $aggregate;
}


// Plain text for search engines, where "&amp;" would be read as written.
function bpbtb_schema_text( $value ) {
	return html_entity_decode( wp_strip_all_tags( $value ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
}


function bpbtb_schema_normalise_item( $item ) {
	if ( ! is_array( $item ) ) {
		return null;
	}

	$str = static function ( $value ) {
		return is_scalar( $value ) ? bpbtb_schema_text( (string) $value ) : '';
	};
	$body = trim( $str( $item['reviewText'] ?? '' ) );
	$name = trim( $str( $item['name'] ?? '' ) );
	if ( bpbtb_schema_is_sample_body( $body ) ) {
		return null;
	}

	$rating = isset( $item['rating'] ) && is_numeric( $item['rating'] ) ? (float) $item['rating'] : 0;

	if ( '' === $body && $rating <= 0 ) {
		return null;
	}

	return [
		'name'        => $name,
		'body'        => $body,
		'designation' => trim( $str( $item['deg'] ?? '' ) ),
		'company'     => trim( $str( $item['company'] ?? '' ) ),
		'rating'      => $rating,
		'date'        => trim( $str( $item['date'] ?? '' ) ),
	];
}


function bpbtb_schema_collect_block( $block_content, $block ) {
	$name = $block['blockName'] ?? '';

	if ( ! $name || 0 !== strpos( $name, 'bptmb/' ) ) {
		return $block_content;
	}

	if ( ! bpbtb_schema_enabled() ) {
		return $block_content;
	}

	// A block that prints nothing, such as one switched off under All Blocks, has no reviews on the page.
	if ( '' === trim( (string) $block_content ) ) {
		return $block_content;
	}

	if ( in_array( $name, bpbtb_schema_excluded_blocks(), true ) ) {
		return $block_content;
	}

	$attrs = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : [];

	// Outside classic mode the page shows the layout inside, or an empty wrapper, but not the reviews saved here.
	$is_classic  = ! empty( $attrs['useClassicEditor'] ) || ! empty( $attrs['isLegacyBlock'] );
	$prints_none = ! empty( $block['innerBlocks'] ) || false === strpos( $block_content, 'data-attributes=' );
	if ( 'bptmb/b-testimonials' === $name && ! $is_classic && $prints_none ) {
		return $block_content;
	}

	if ( 'bptmb/rating-summary' === $name && empty( $attrs['sample'] ) ) {
		$declared_rating = isset( $attrs['rating'] ) && is_numeric( $attrs['rating'] ) ? (float) $attrs['rating'] : 0;
		$declared_count  = isset( $attrs['count'] ) && is_numeric( $attrs['count'] ) ? (int) $attrs['count'] : 0;

		$declared_scale  = isset( $attrs['outOf'] ) && is_numeric( $attrs['outOf'] ) && $attrs['outOf'] > 0 ? (float) $attrs['outOf'] : 5;

		$is_sample = ! isset( $attrs['sample'] ) && in_array( [ $declared_rating, $declared_count ], bpbtb_old_samples()['summary'], true );

		if ( ! $is_sample && $declared_rating > 0 && $declared_count > 0 && 'cpt' !== ( $attrs['dataSource'] ?? 'manual' ) ) {
			bpbtb_schema_declared_aggregate(
				[
					'rating' => min( 5, $declared_rating / $declared_scale * 5 ),
					'count'  => $declared_count,
				]
			);
		}
	}

	if ( 'cpt' === ( $attrs['dataSource'] ?? 'manual' ) && function_exists( 'bpbtb_get_testimonial_items' ) ) {
		$query = isset( $attrs['query'] ) && is_array( $attrs['query'] ) ? $attrs['query'] : [];
		$items = bpbtb_get_testimonial_items( $query );
	} else {
		// The rating summary shows figures only, none of its items.
		$items = 'bptmb/rating-summary' === $name ? [] : bpbtb_own_items( $attrs );
	}

	foreach ( $items as $item ) {
		$review = bpbtb_schema_normalise_item( $item );

		if ( $review ) {
			bpbtb_schema_bucket( $review );
		}
	}

	return $block_content;
}
add_filter( 'render_block', 'bpbtb_schema_collect_block', 10, 2 );

function bpbtb_schema_build( $reviews ) {
	$seen      = [];
	$deduped   = [];
	foreach ( $reviews as $review ) {
		// Google does not accept a review without a rating.
		if ( $review['rating'] <= 0 || $review['rating'] > 5 ) {
			continue;
		}

		$key = md5( strtolower( $review['name'] . '|' . $review['body'] ) );

		if ( isset( $seen[ $key ] ) ) {
			continue;
		}

		$seen[ $key ] = true;
		$deduped[]    = $review;
	}

	$max     = (int) apply_filters( 'bpbtb_schema_max_reviews', 50 );
	$deduped = $max > 0 ? array_slice( $deduped, 0, $max ) : $deduped;

	$declared = bpbtb_schema_declared_aggregate();

	if ( ! $reviews || ( ! $deduped && ! $declared ) ) {
		return null;
	}

	$structured = [];

	foreach ( $deduped as $review ) {
		$author = [
			'@type' => 'Person',
			'name'  => '' !== $review['name'] ? $review['name'] : __( 'Anonymous', 'b-testimonials-block' ),
		];

		if ( '' !== $review['designation'] ) {
			$author['jobTitle'] = $review['designation'];
		}

		if ( '' !== $review['company'] ) {
			$author['worksFor'] = [
				'@type' => 'Organization',
				'name'  => $review['company'],
			];
		}

		$entry = [
			'@type'  => 'Review',
			'author' => $author,
		];

		if ( '' !== $review['body'] ) {
			$entry['reviewBody'] = $review['body'];
		}

		if ( '' !== $review['date'] ) {
			$timestamp = strtotime( $review['date'] );

			if ( $timestamp ) {
				$entry['datePublished'] = gmdate( 'Y-m-d', $timestamp );
			}
		}

		$entry['reviewRating'] = [
			'@type'       => 'Rating',
			'ratingValue' => round( $review['rating'], 1 ),
			'bestRating'  => 5,
			'worstRating' => 1,
		];

		$structured[] = $entry;
	}

	$item_name = bpbtb_schema_text( (string) get_bloginfo( 'name' ) );
	$item_name = (string) apply_filters( 'bpbtb_schema_item_name', $item_name );
	$type = (string) apply_filters( 'bpbtb_schema_item_type', 'Product' );

	$data = [
		'@context' => 'https://schema.org',
		'@type'    => $type,
		'name'     => '' !== $item_name ? $item_name : __( 'Our service', 'b-testimonials-block' ),
	];

	if ( $structured ) {
		$data['review'] = $structured;
	}

	if ( $declared ) {
		$data['aggregateRating'] = [
			'@type'       => 'AggregateRating',
			'ratingValue' => round( $declared['rating'], 1 ),
			'reviewCount' => $declared['count'],
			'bestRating'  => 5,
			'worstRating' => 1,
		];
	} else {
		$rated = array_column( $deduped, 'rating' );

		$data['aggregateRating'] = [
			'@type'       => 'AggregateRating',
			'ratingValue' => round( array_sum( $rated ) / count( $rated ), 1 ),
			'reviewCount' => count( $rated ),
			'bestRating'  => 5,
			'worstRating' => 1,
		];
	}
	return (array) apply_filters( 'bpbtb_schema_data', $data, $deduped );
}

function bpbtb_schema_print() {
	if ( ! bpbtb_schema_enabled() ) {
		return;
	}

	$data = bpbtb_schema_build( bpbtb_schema_bucket() );

	if ( ! $data ) {
		return;
	}
	$json = wp_json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );

	if ( ! $json ) {
		return;
	}

	wp_print_inline_script_tag( $json, array( 'type' => 'application/ld+json' ) );
}
add_action( 'wp_footer', 'bpbtb_schema_print', 20 );
