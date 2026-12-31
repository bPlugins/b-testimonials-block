<?php
/**
 * Uninstall routine.
 *
 * Runs when the plugin is deleted, never on deactivation. API keys, tokens and
 * temporary data are always removed. Testimonials, votes and settings are
 * removed only when "delete data on uninstall" was switched on.
 *
 * @package b-testimonials-block
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Not WP_UNINSTALL_PLUGIN: it keeps the name of the first plugin deleted in a request.
$bpbtb_own_file = plugin_basename( __DIR__ . '/b-testimonials-block.php' );

// Another copy of the plugin in a different folder still needs the data.
require_once ABSPATH . 'wp-admin/includes/plugin.php';
foreach ( array_keys( get_plugins() ) as $bpbtb_file ) {
	if (
		$bpbtb_own_file !== $bpbtb_file
		&& 'b-testimonials-block.php' === basename( $bpbtb_file )
		&& file_exists( WP_PLUGIN_DIR . '/' . $bpbtb_file ) // The list can be older than a delete in the same request.
	) {
		return;
	}
}

// Deletes a photo sent through the form together with its testimonial.
// Another copy deleted in the same request may have loaded it already.
if ( ! function_exists( 'bpbtb_delete_form_photo' ) ) {
	require_once __DIR__ . '/includes/form.php';
}

// Closures, because two copies can be deleted in one request.

/**
 * Whether a testimonial has this plugin's own fields. Other plugins use the
 * same post type name, and theirs must stay.
 *
 * @param int $post_id Post ID.
 * @return bool
 */
$bpbtb_uninstall_is_own_testimonial = static function ( $post_id ) {
	return (bool) preg_grep( '/^_?bpbtb_/', (array) get_post_custom_keys( $post_id ) );
};

/**
 * Delete this plugin's posts of one type, trash included.
 *
 * @param string $post_type    Post type.
 * @param bool   $testimonials Testimonials: only our own, with the photos sent through the form.
 */
$bpbtb_uninstall_posts = static function ( $post_type, $testimonials ) use ( $bpbtb_uninstall_is_own_testimonial ) {
	$ids = get_posts(
		[
			'post_type'        => $post_type,
			'post_status'      => [ 'any', 'trash', 'auto-draft' ],
			'numberposts'      => -1,
			'fields'           => 'ids',
			'suppress_filters' => false,
		]
	);

	foreach ( $ids as $post_id ) {
		if ( $testimonials && ! $bpbtb_uninstall_is_own_testimonial( $post_id ) ) {
			continue;
		}

		// Force delete skips the trash and takes the post meta with it.
		wp_delete_post( $post_id, true );
	}
};

/**
 * Delete this plugin's testimonials, then the categories only they used.
 */
$bpbtb_uninstall_testimonials = static function () use ( $bpbtb_uninstall_is_own_testimonial, $bpbtb_uninstall_posts ) {
	$taxonomy = 'testimonial_category';

	// Someone else's taxonomy: the testimonials go, its terms stay.
	if ( taxonomy_exists( $taxonomy ) ) {
		$bpbtb_uninstall_posts( 'testimonial', true );
		return;
	}

	// WordPress cleans up the terms of a deleted post only in a registered taxonomy.
	register_taxonomy( $taxonomy, 'testimonial', [ 'public' => false ] );

	$used  = [];
	$terms = get_terms( [ 'taxonomy' => $taxonomy, 'hide_empty' => false, 'fields' => 'ids' ] );
	$terms = is_array( $terms ) ? $terms : [];

	foreach ( $terms as $term_id ) {
		foreach ( (array) get_objects_in_term( $term_id, $taxonomy ) as $post_id ) {
			if ( $bpbtb_uninstall_is_own_testimonial( $post_id ) ) {
				$used[] = $term_id;
				break;
			}
		}
	}

	$bpbtb_uninstall_posts( 'testimonial', true );

	foreach ( $used as $term_id ) {
		if ( [] === get_objects_in_term( $term_id, $taxonomy ) ) {
			wp_delete_term( $term_id, $taxonomy );
		}
	}

	unregister_taxonomy( $taxonomy );
};

/**
 * Remove the testimonials, votes and settings from one site.
 */
$bpbtb_uninstall_site_data = static function () use ( $bpbtb_uninstall_posts, $bpbtb_uninstall_testimonials ) {
	// This plugin is inactive by now, so if a post type is still registered,
	// a theme or another plugin owns it too. Its posts are left alone.
	if ( ! post_type_exists( 'testimonial' ) ) {
		$bpbtb_uninstall_testimonials();
	}

	if ( ! post_type_exists( 'testimonials-block' ) ) {
		$bpbtb_uninstall_posts( 'testimonials-block', false );
	}

	delete_option( 'bpbtb_nps_poll_votes' );
	delete_option( 'bpbtb_nps_categories' );
	delete_option( 'bpbtb_disabled_blocks' );
	delete_option( 'bpbtb_first_seen' );
	delete_option( 'bpbtb_review_state' );
	delete_transient( 'bpbtb_usage_signal' );
	delete_metadata( 'user', 0, 'bpbtb_dismissed_source_errors', '', true );
	delete_metadata( 'user', 0, 'bpbtb_submissions_notice_dismissed_count', '', true );
	delete_option( 'bpbtb_delete_data_on_uninstall' );
	delete_option( 'bpbtb_google_fonts' );
	delete_option( 'bpbtb_review_schema' );
	delete_option( 'bpbtb_old_names' );
	delete_option( 'bpbtb_review_sources' );
};

/**
 * Take the API keys and tokens out of the review sources. Typed ratings stay.
 */
$bpbtb_uninstall_review_keys = static function () {
	$sources = get_option( 'bpbtb_review_sources' );

	if ( ! is_array( $sources ) ) {
		return;
	}

	foreach ( $sources as $platform => $fields ) {
		if ( is_array( $fields ) ) {
			$sources[ $platform ] = array_diff_key( $fields, array_flip( [ 'api_key', 'access_token', 'api_token' ] ) );
		}
	}

	update_option( 'bpbtb_review_sources', $sources, false );
};

/**
 * Remove API keys, tokens, caches and temporary data from one site.
 */
$bpbtb_uninstall_credentials = static function () use ( $bpbtb_uninstall_review_keys ) {
	global $wpdb;

	$bpbtb_uninstall_review_keys();
	delete_option( 'bpbtb_review_sources_cache' );
	delete_option( 'bpbtb_review_sources_seen' );
	delete_transient( 'bpbtb_fb_page_token' );
	wp_clear_scheduled_hook( 'bpbtb_refresh_review_sources' );
	delete_option( 'bpbtb_activation_redirect' );

	foreach ( [ 'google', 'facebook', 'trustpilot', 'g2', 'capterra' ] as $bpbtb_platform ) {
		delete_transient( 'bpbtb_review_lock_' . $bpbtb_platform );
	}

	delete_option( 'bpbtb_review_import_errors' );
	delete_option( 'bpbtb_google_calls' );
	delete_option( 'bpbtb_google_endpoint' );
	delete_option( 'bpbtb_google_endpoint_state' );

	foreach ( [ 'google', 'facebook' ] as $bpbtb_platform ) {
		delete_transient( 'bpbtb_imported_reviews_' . $bpbtb_platform );
	}

	// Rate limit counters and Facebook login keys have a visitor or a random key in their names.
	foreach ( [ 'bpbtb_fs_', 'bpbtb_nps_site_rate_', 'bpbtb_fb_state_' ] as $bpbtb_prefix ) {
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- no API deletes transients by prefix.
		$wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$wpdb->options} WHERE option_name LIKE %s OR option_name LIKE %s",
				$wpdb->esc_like( '_transient_' . $bpbtb_prefix ) . '%',
				$wpdb->esc_like( '_transient_timeout_' . $bpbtb_prefix ) . '%'
			)
		);
	}
};

if ( is_multisite() ) {
	$bpbtb_sites = get_sites( [ 'fields' => 'ids', 'number' => 0 ] );

	foreach ( $bpbtb_sites as $bpbtb_site_id ) {
		switch_to_blog( $bpbtb_site_id );

		if ( get_option( 'bpbtb_delete_data_on_uninstall', false ) ) {
			$bpbtb_uninstall_site_data();
		}

		$bpbtb_uninstall_credentials();
		restore_current_blog();
	}
} else {
	if ( get_option( 'bpbtb_delete_data_on_uninstall', false ) ) {
		$bpbtb_uninstall_site_data();
	}

	$bpbtb_uninstall_credentials();
}
