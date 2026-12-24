<?php
/**
 * Importing Facebook recommendations as testimonials, with the credentials
 * saved on the Review Sources screen.
 *
 * Google is not offered: its terms do not allow reviews to be saved.
 *
 * @package b-testimonials-block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Review_Import {

	/**
	 * Fetched reviews are cached under this transient, per platform.
	 */
	const CACHE_PREFIX = 'bpbtb_imported_reviews_';

	/**
	 * How long a fetched batch stays usable.
	 *
	 * Long, deliberately. This is a manual import -- somebody presses a button --
	 * so the cache exists to stop a double-click costing two API calls, not to
	 * keep anything fresh. "Refresh from the platform" clears it.
	 */
	const CACHE_TTL = HOUR_IN_SECONDS;

	/**
	 * The platform slugs, with no translated strings attached.
	 *
	 * Separate from platforms() because this file runs while the plugin is
	 * loading, and init() needs the slugs then to register its hooks. Calling
	 * __() that early makes WordPress load the text domain before `init`, which
	 * it warns about and which breaks translation for the whole plugin.
	 *
	 * @return string[]
	 */
	public static function slugs() {
		return [ 'facebook' ];
	}

	/**
	 * Platforms this can read reviews from.
	 *
	 * Trustpilot and G2 are absent on purpose: neither publishes review text on
	 * the plan a normal site owner has. Trustpilot's review content is a paid
	 * API tier, and G2's is a vendor partnership. Their badges keep working;
	 * only the import is missing, which is honest about what is reachable.
	 *
	 * @return array<string,string> Slug => label.
	 */
	public static function platforms() {
		return [
			'facebook' => __( 'Facebook recommendations', 'b-testimonials-block' ),
		];
	}

	/**
	 * Hook into the import screen.
	 */
	public static function init() {
		add_filter( 'bpbtb_import_sources', [ __CLASS__, 'register_sources' ] );

		foreach ( self::slugs() as $slug ) {
			add_filter( 'bpbtb_import_read_' . $slug, [ __CLASS__, 'read_rows' ], 10, 1 );
		}

		add_action( 'admin_post_bpbtb_refresh_reviews', [ __CLASS__, 'handle_refresh' ] );
	}

	/**
	 * Whether the badge settings already hold what this platform needs.
	 *
	 * @param string $platform Platform slug.
	 * @return bool
	 */
	public static function is_connected( $platform ) {
		return class_exists( 'BPBTB_Review_Sources' )
			&& BPBTB_Review_Sources::is_connected( $platform );
	}

	/**
	 * Add the connected platforms to the import screen's source list.
	 *
	 * @param array $sources Existing sources.
	 * @return array
	 */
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

	/**
	 * Rows for the importer, in the shape BPBTB_Import_Sources::create() wants.
	 *
	 * @param array|null $rows Passed through from the filter; always null here.
	 * @return array|null
	 */
	public static function read_rows( $rows ) {
		$filter = current_filter();
		$slug   = str_replace( 'bpbtb_import_read_', '', $filter );

		if ( ! in_array( $slug, self::slugs(), true ) ) {
			return $rows;
		}

		return self::fetch( $slug );
	}

	/**
	 * Fetch a platform's reviews, from cache when possible.
	 *
	 * @param string $platform Platform slug.
	 * @param bool   $force    Skip the cache.
	 * @return array[] Normalised rows.
	 */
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

			// A short cache on failure too, so a broken key does not mean an
			// outbound request on every page load of the import screen.
			set_transient( $key, [], 5 * MINUTE_IN_SECONDS );

			return [];
		}

		self::remember_error( $platform, '' );
		set_transient( $key, $rows, self::CACHE_TTL );

		return $rows;
	}

	/**
	 * The last error a platform reported, for the screen to show.
	 *
	 * @param string $platform Platform slug.
	 * @param string|null $set Message to store, or null to read.
	 * @return string
	 */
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

	/**
	 * Review text from Facebook as safe HTML.
	 *
	 * The platforms return exactly what the reviewer typed, and anyone can
	 * leave a review. Treated as HTML, wp_kses_post() would keep a link with
	 * a `style` big enough to cover the whole page. It is plain text, so it is
	 * escaped and only the line breaks become paragraphs.
	 *
	 * @param string $text Raw review text.
	 * @return string
	 */
	private static function plain_text( $text ) {
		return wpautop( esc_html( sanitize_textarea_field( (string) $text ) ) );
	}

	/**
	 * Facebook Page recommendations, via the Graph API.
	 *
	 * @param array $config Stored Facebook settings.
	 * @return array[]|WP_Error
	 */
	private static function fetch_facebook( $config ) {
		$page_id = trim( (string) ( $config['page_id'] ?? '' ) );
		$token   = trim( (string) ( $config['access_token'] ?? '' ) );

		if ( '' === $page_id || '' === $token ) {
			return new WP_Error( 'bpbtb_not_connected', __( 'Facebook is not connected.', 'b-testimonials-block' ) );
		}

		// A pasted USER token gets `(#210) A page access token is required`
		// from /ratings; this trades it for the Page's own token first.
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
				'https://graph.facebook.com/v21.0/' . rawurlencode( $page_id ) . '/ratings'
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
			$text = trim( (string) ( $entry['review_text'] ?? '' ) );

			// A recommendation with no words is a thumbs-up and nothing more.
			// There is no testimonial to show, so it is not imported.
			if ( '' === $text ) {
				continue;
			}

			/*
			 * Facebook replaced star ratings with recommend / does not recommend
			 * in 2018, so `rating` is absent on anything recent. A positive
			 * recommendation is mapped to five stars and a negative one to one,
			 * which is the convention every other plugin in this space uses --
			 * and negatives are kept rather than dropped, because silently
			 * importing only the good ones is how review markup gets penalised.
			 */
			if ( isset( $entry['rating'] ) && is_numeric( $entry['rating'] ) ) {
				$rating = (float) $entry['rating'];
			} elseif ( isset( $entry['recommendation_type'] ) ) {
				$rating = 'positive' === $entry['recommendation_type'] ? 5.0 : 1.0;
			} else {
				$rating = 0.0;
			}

			$reviewer = $entry['reviewer'] ?? [];

			$rows[] = [
				'source_id' => sanitize_text_field( $entry['open_graph_story']['id'] ?? md5( $text . ( $reviewer['name'] ?? '' ) ) ),
				'name'      => sanitize_text_field( (string) ( $reviewer['name'] ?? __( 'Facebook user', 'b-testimonials-block' ) ) ),
				'content'   => self::plain_text( $text ),
				'job'       => '',
				'company'   => '',
				'rating'    => $rating,
				'image_id'  => 0,
				'date'      => self::to_mysql( $entry['created_time'] ?? '' ),
			];
		}

		return $rows;
	}

	/**
	 * Turn a platform timestamp into one wp_insert_post() accepts.
	 *
	 * Facebook sends ISO 8601 with a zone. Left empty when it cannot be
	 * read, which makes wp_insert_post() use "now" rather than 1970.
	 *
	 * @param string $value Timestamp.
	 * @return string
	 */
	private static function to_mysql( $value ) {
		$value = trim( (string) $value );

		if ( '' === $value ) {
			return '';
		}

		$time = strtotime( $value );

		return $time ? gmdate( 'Y-m-d H:i:s', $time ) : '';
	}

	/**
	 * Clear a platform's cache so the next read goes to the API.
	 */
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
