<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Review_Import {
	const CACHE_PREFIX = 'bpbtb_imported_reviews_';
	const CACHE_TTL = HOUR_IN_SECONDS;

	public static function slugs() {
		return [ 'facebook' ];
	}

	public static function platforms() {
		return [
			'facebook' => __( 'Facebook recommendations', 'b-testimonials-block' ),
		];
	}

	public static function init() {
		add_filter( 'bpbtb_import_sources', [ __CLASS__, 'register_sources' ] );

		foreach ( self::slugs() as $slug ) {
			add_filter( 'bpbtb_import_read_' . $slug, [ __CLASS__, 'read_rows' ], 10, 1 );
		}

		add_action( 'admin_post_bpbtb_refresh_reviews', [ __CLASS__, 'handle_refresh' ] );
	}

	public static function is_connected( $platform ) {
		return class_exists( 'BPBTB_Review_Sources' )
			&& BPBTB_Review_Sources::is_connected( $platform );
	}

	public static function register_sources( $sources ) {
		foreach ( self::platforms() as $slug => $label ) {
			if ( ! self::is_connected( $slug ) ) {
				continue;
			}

			$sources[ $slug ] = [
				'label'          => $label,
				'post_type'      => '',
				'remote'         => true,
				'count_callback' => static function () use ( $slug ) {
					return count( self::fetch( $slug ) );
				},
			];
		}

		return $sources;
	}

	public static function read_rows( $rows ) {
		$filter = current_filter();
		$slug   = str_replace( 'bpbtb_import_read_', '', $filter );

		if ( ! in_array( $slug, self::slugs(), true ) ) {
			return $rows;
		}

		return self::fetch( $slug );
	}

	public static function fetch( $platform, $force = false ) {
		if ( ! in_array( $platform, self::slugs(), true ) || ! self::is_connected( $platform ) ) {
			return [];
		}

		$key = self::CACHE_PREFIX . $platform;

		if ( ! $force ) {
			$cached = get_transient( $key );

			if ( is_array( $cached ) ) {
				return $cached;
			}
		}

		$settings = BPBTB_Review_Sources::get_settings();
		$config   = isset( $settings[ $platform ] ) ? $settings[ $platform ] : [];
		$rows = self::fetch_facebook( $config );

		if ( is_wp_error( $rows ) ) {
			self::remember_error( $platform, $rows->get_error_message() );
			set_transient( $key, [], 5 * MINUTE_IN_SECONDS );
			return [];
		}

		self::remember_error( $platform, '' );
		set_transient( $key, $rows, self::CACHE_TTL );

		return $rows;
	}

	public static function remember_error( $platform, $set = null ) {
		$errors = get_option( 'bpbtb_review_import_errors', [] );
		$errors = is_array( $errors ) ? $errors : [];

		if ( null === $set ) {
			return isset( $errors[ $platform ] ) ? (string) $errors[ $platform ] : '';
		}

		if ( '' === $set ) {
			unset( $errors[ $platform ] );
		} else {
			$errors[ $platform ] = sanitize_text_field( $set );
		}

		update_option( 'bpbtb_review_import_errors', $errors, false );

		return (string) $set;
	}

	private static function plain_text( $text ) {
		return wpautop( esc_html( sanitize_textarea_field( (string) $text ) ) );
	}

	private static function fetch_facebook( $config ) {
		$page_id = trim( (string) ( $config['page_id'] ?? '' ) );
		$token   = trim( (string) ( $config['access_token'] ?? '' ) );

		if ( '' === $page_id || '' === $token ) {
			return new WP_Error( 'bpbtb_not_connected', __( 'Facebook is not connected.', 'b-testimonials-block' ) );
		}

		if ( class_exists( 'BPBTB_Review_Sources' ) ) {
			$token = BPBTB_Review_Sources::facebook_page_token( $config );
		}

		$response = wp_remote_get(
			add_query_arg(
				[
					'fields'       => 'reviewer{id,name,picture.width(120).height(120)},created_time,rating,recommendation_type,review_text',
					'limit'        => 100,
					'access_token' => rawurlencode( $token ),
				],
				BPBTB_Review_Sources::FB_API . rawurlencode( $page_id ) . '/ratings'
			),
			[ 'timeout' => 15 ]
		);

		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( ! is_array( $body ) ) {
			return new WP_Error( 'bpbtb_bad_json', __( 'Facebook returned something that was not JSON.', 'b-testimonials-block' ) );
		}

		if ( isset( $body['error']['message'] ) ) {
			return new WP_Error( 'bpbtb_facebook_error', sanitize_text_field( $body['error']['message'] ) );
		}

		$entries = isset( $body['data'] ) && is_array( $body['data'] ) ? $body['data'] : [];

		if ( ! $entries ) {
			return new WP_Error(
				'bpbtb_no_reviews',
				__( 'Facebook returned no recommendations. The Page needs recommendations switched on, and the token must be a Page access token for a Page you administer.', 'b-testimonials-block' )
			);
		}

		$rows = [];

		foreach ( $entries as $entry ) {
			$text = trim( BPBTB_Review_Sources::text( $entry['review_text'] ?? '' ) );

			if ( '' === $text ) {
				continue;
			}

			if ( isset( $entry['rating'] ) && is_numeric( $entry['rating'] ) ) {
				$rating = (float) $entry['rating'];
			} elseif ( isset( $entry['recommendation_type'] ) ) {
				$rating = 'positive' === $entry['recommendation_type'] ? 5.0 : 1.0;
			} else {
				$rating = 0.0;
			}

			$name = BPBTB_Review_Sources::text( $entry['reviewer']['name'] ?? '' );

			$rows[] = [
				'source_id' => sanitize_text_field( $entry['open_graph_story']['id'] ?? md5( $text . $name ) ),
				'name'      => sanitize_text_field( $name ? $name : __( 'Facebook user', 'b-testimonials-block' ) ),
				'content'   => self::plain_text( $text ),
				'job'       => '',
				'company'   => '',
				'rating'    => $rating,
				'image_id'  => 0,
				'date'      => self::to_mysql( BPBTB_Review_Sources::text( $entry['created_time'] ?? '' ) ),
			];
		}

		return $rows;
	}

	private static function to_mysql( $value ) {
		$value = trim( (string) $value );

		if ( '' === $value ) {
			return '';
		}

		$time = strtotime( $value );

		return $time ? gmdate( 'Y-m-d H:i:s', $time ) : '';
	}

	public static function handle_refresh() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You are not allowed to do that.', 'b-testimonials-block' ), '', [ 'response' => 403 ] );
		}

		check_admin_referer( 'bpbtb_import_export' );

		$platform = isset( $_POST['platform'] ) ? sanitize_key( wp_unslash( $_POST['platform'] ) ) : '';

		if ( in_array( $platform, self::slugs(), true ) ) {
			delete_transient( self::CACHE_PREFIX . $platform );
			self::fetch( $platform, true );
		}

		wp_safe_redirect(
			add_query_arg(
				[
					'post_type'  => 'testimonial',
					'page'       => 'bpbtb-import-export',
					'bpbtb_done' => 'refreshed',
				],
				admin_url( 'edit.php' )
			)
		);
		exit;
	}
}

BPBTB_Review_Import::init();
