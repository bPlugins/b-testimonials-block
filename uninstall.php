<?php
/**
 * Uninstall routine.
 *
 * Runs only when the plugin is deleted, and only when the Settings page's
 * "delete data on uninstall" toggle was switched on. Deactivating changes
 * nothing, which is what the toggle's copy promises.
 *
 * @package b-testimonials-block
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

/**
 * Whether a testimonial has this plugin's own fields. Other plugins use the
 * same post type name, and theirs must stay.
 *
 * @param int $post_id Post ID.
 * @return bool
 */
function bpbtb_uninstall_is_own_testimonial( $post_id ) {
	return (bool) preg_grep( '/^_?bpbtb_/', (array) get_post_custom_keys( $post_id ) );
}

/**
 * Delete this plugin's posts of one type, trash included.
 *
 * @param string $post_type    Post type.
 * @param bool   $testimonials Testimonials: only our own, with their attached images.
 */
function bpbtb_uninstall_posts( $post_type, $testimonials ) {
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
		if ( $testimonials ) {
			if ( ! bpbtb_uninstall_is_own_testimonial( $post_id ) ) {
				continue;
			}

			$attached = get_posts(
				[
					'post_type'   => 'attachment',
					'post_parent' => $post_id,
					'numberposts' => -1,
					'fields'      => 'ids',
				]
			);

			foreach ( $attached as $attachment_id ) {
				wp_delete_attachment( $attachment_id, true );
			}
		}

		// Force delete skips the trash and takes the post meta with it.
		wp_delete_post( $post_id, true );
	}
}

/**
 * Remove every trace of the plugin from one site.
 */
function bpbtb_uninstall_site_data() {
	// This plugin is inactive by now, so if a post type is still registered,
	// a theme or another plugin owns it too. Its posts are left alone.
	if ( ! post_type_exists( 'testimonial' ) ) {
		bpbtb_uninstall_posts( 'testimonial', true );
	}

	if ( ! post_type_exists( 'testimonials-block' ) ) {
		bpbtb_uninstall_posts( 'testimonials-block', false );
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
}


function bpbtb_uninstall_credentials() {
	delete_option( 'bpbtb_review_sources' );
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
}

if ( is_multisite() ) {
	$bpbtb_sites = get_sites( [ 'fields' => 'ids', 'number' => 0 ] );

	foreach ( $bpbtb_sites as $bpbtb_site_id ) {
		switch_to_blog( $bpbtb_site_id );

		if ( get_option( 'bpbtb_delete_data_on_uninstall', false ) ) {
			bpbtb_uninstall_site_data();
		}

		bpbtb_uninstall_credentials();
		restore_current_blog();
	}
} else {
	if ( get_option( 'bpbtb_delete_data_on_uninstall', false ) ) {
		bpbtb_uninstall_site_data();
	}

	bpbtb_uninstall_credentials();
}
