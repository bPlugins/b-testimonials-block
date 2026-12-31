<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Review_Sources {
	const OPTION = 'bpbtb_review_sources';
	const CACHE = 'bpbtb_review_sources_cache';
	const CRON_HOOK = 'bpbtb_refresh_review_sources';
	const SEEN = 'bpbtb_review_sources_seen';
	const SEEN_WINDOW = WEEK_IN_SECONDS;
	const FB_PAGE_TOKEN = 'bpbtb_fb_page_token';
	const FB_API = 'https://graph.facebook.com/v25.0/'; // Works until July 2028.
	const LOCK_PREFIX = 'bpbtb_review_lock_';
	const DEFAULT_CACHE_HOURS = 12;
	const ERROR_TTL = 900;
	const GOOGLE_CALLS = 'bpbtb_google_calls';
	const GOOGLE_DAILY_LIMIT = 30;
	private static $google = null;
	const LAYOUT_PLATFORMS = [
		'google-review-badge'     => 'google',
		'capterra-review-badge'   => 'capterra',
		'facebook-review-badge'   => 'facebook',
		'trustpilot-review-badge' => 'trustpilot',
		'g2-review-badge'         => 'g2',
	];

	const GENERIC_LAYOUT = 'review-badge-widget';

	public static function platforms() {
		return [
			'google'     => [
				'label'  => __( 'Google', 'b-testimonials-block' ),
				'note'   => __( 'Official Places API (New). Google does not allow its ratings to be saved, so they are read when a badge is shown, up to 30 times a day. After that the badge shows the rating typed below.', 'b-testimonials-block' ),
				'doc'      => 'https://developers.google.com/maps/documentation/places/web-service/place-id',
				'manual'   => true,
				'api'      => [ 'place_id', 'api_key' ],
				'typed'    => [ 'score', 'count', 'profile_url' ],
				'requires' => [ [ 'place_id', 'api_key' ], [ 'score' ] ],
				'fields'   => [
					'place_id' => [
						'label'    => __( 'Place ID', 'b-testimonials-block' ),
						'help'     => __( 'Your listing\'s Place ID, e.g. ChIJN1t_tDeuEmsRUsoyG83frY4. Find it with Google\'s Place ID Finder.', 'b-testimonials-block' ),
					],
					'api_key'  => [
						'label'    => __( 'API key', 'b-testimonials-block' ),
						'help'     => __( 'A Google Cloud API key with the Places API (New) enabled.', 'b-testimonials-block' ),
						'secret'   => true,
					],
					'score'       => [
						'label' => __( 'Rating', 'b-testimonials-block' ),
						'help'  => __( 'Optional. Out of 5, shown when Google cannot be read.', 'b-testimonials-block' ),
						'type'  => 'number',
					],
					'count'       => [
						'label' => __( 'Review count', 'b-testimonials-block' ),
						'help'  => __( 'Optional. Total reviews, shown with the rating above.', 'b-testimonials-block' ),
						'type'  => 'integer',
					],
					'profile_url' => [
						'label' => __( 'Google listing URL', 'b-testimonials-block' ),
						'help'  => __( 'Optional. The badge title links here so a visitor can check the rating.', 'b-testimonials-block' ),
						'type'  => 'url',
					],
				],
			],
			'facebook'   => [
				'label'  => __( 'Facebook', 'b-testimonials-block' ),
				'note'   => __( 'Official Graph API. Needs a Page access token with pages_read_engagement. A Page must have recommendations switched on to report a star rating at all.', 'b-testimonials-block' ),
				'doc'      => 'https://developers.facebook.com/docs/pages-api/getting-started',
				'requires' => [ [ 'page_id', 'access_token' ] ],
				'fields'   => [
					'page_id'      => [
						'label'    => __( 'Page ID', 'b-testimonials-block' ),
						'help'     => __( 'The numeric Page ID, or the Page\'s username.', 'b-testimonials-block' ),
					],
					'access_token' => [
						'label'    => __( 'Page access token', 'b-testimonials-block' ),
						'help'     => __( 'A long-lived Page access token. A short-lived one will stop working within hours.', 'b-testimonials-block' ),
						'secret'   => true,
					],
				],
			],
			'trustpilot' => [
				'label'  => __( 'Trustpilot', 'b-testimonials-block' ),
				'note'   => __( 'Add a Trustpilot Business API key to read your TrustScore and review count, or type them below.', 'b-testimonials-block' ),
				'doc'    => 'https://developers.trustpilot.com/business-units-api',
				'manual'   => true,
				'api'      => [ 'domain', 'api_key' ],
				'typed'    => [ 'score', 'count', 'profile_url' ],
				'requires' => [ [ 'domain', 'api_key' ], [ 'score' ] ],
				'fields'   => [
					'domain'  => [
						'label'    => __( 'Business domain', 'b-testimonials-block' ),
						'help'     => __( 'The domain your Trustpilot profile is registered under, e.g. bplugins.com, without https://.', 'b-testimonials-block' ),
					],
					'api_key' => [
						'label'    => __( 'API key', 'b-testimonials-block' ),
						'help'     => __( 'The API key from your Trustpilot Business account.', 'b-testimonials-block' ),
						'secret'   => true,
					],
					'score'       => [
						'label' => __( 'TrustScore', 'b-testimonials-block' ),
						'help'  => __( 'Out of 5, as shown on your Trustpilot page, e.g. 4.5', 'b-testimonials-block' ),
						'type'  => 'number',
					],
					'count'       => [
						'label' => __( 'Review count', 'b-testimonials-block' ),
						'help'  => __( 'Total reviews. Leave it empty and the badge shows no count line at all.', 'b-testimonials-block' ),
						'type'  => 'integer',
					],
					'profile_url' => [
						'label' => __( 'Trustpilot page URL', 'b-testimonials-block' ),
						'help'  => __( 'Optional. The badge title links here so a visitor can check the rating.', 'b-testimonials-block' ),
						'type'  => 'url',
					],
				],
			],
			'g2'         => [
				'label'  => __( 'G2', 'b-testimonials-block' ),
				'note'   => __( 'Add a G2 API token and product slug to read your rating and review count, if your G2 plan includes the API, or type them below.', 'b-testimonials-block' ),
				'doc'    => 'https://documentation.g2.com/docs/developer-portal',
				// Either group is enough on its own. A saved API token and slug
				// win, and the typed figure is the fallback for when the API
				// cannot be reached.
				'manual'   => true,
				'api'      => [ 'api_token', 'product_slug' ],
				'typed'    => [ 'score', 'count', 'profile_url' ],
				'requires' => [ [ 'api_token', 'product_slug' ], [ 'score' ] ],
				'fields'   => [
					'api_token'    => [
						'label'  => __( 'G2 API token', 'b-testimonials-block' ),
						'help'   => __( 'An access token from my.G2 > Developers > Access Tokens, with Read on the products endpoint.', 'b-testimonials-block' ),
						'secret' => true,
					],
					'product_slug' => [
						'label' => __( 'G2 product slug', 'b-testimonials-block' ),
						'help'  => __( 'The last part of your G2 product URL: for g2.com/products/your-product/reviews that is "your-product".', 'b-testimonials-block' ),
					],
					'score'        => [
						'label' => __( 'Rating', 'b-testimonials-block' ),
						'help'  => __( 'Out of 5, as shown on your G2 product page, e.g. 4.8', 'b-testimonials-block' ),
						'type'  => 'number',
					],
					'count'       => [
						'label' => __( 'Review count', 'b-testimonials-block' ),
						'help'  => __( 'Total reviews. Leave it empty and the badge shows no count line at all. For a category label instead, "Leader, Spring 2026", type that into the block\'s own Category / Text field; a value there wins over this one.', 'b-testimonials-block' ),
						'type'  => 'integer',
					],
					'profile_url' => [
						'label' => __( 'G2 product page URL', 'b-testimonials-block' ),
						'help'  => __( 'Optional. The badge title links here so a visitor can check the rating.', 'b-testimonials-block' ),
						'type'  => 'url',
					],
				],
			],
			'capterra'   => [
				'label'  => __( 'Capterra', 'b-testimonials-block' ),
				'note'   => __( 'Capterra has no public rating API, so type its rating once here. Every Capterra badge on the site reads it.', 'b-testimonials-block' ),
				'doc'      => 'https://www.capterra.com/',
				'manual'   => true,
				'typed'    => [ 'score', 'count', 'profile_url' ],
				'requires' => [ [ 'score' ] ],
				'fields'   => [
					'score'       => [
						'label'    => __( 'Rating', 'b-testimonials-block' ),
						'help'     => __( 'Out of 5, as shown on your Capterra product page, e.g. 4.6', 'b-testimonials-block' ),
						'type'     => 'number',
					],
					'count'       => [
						'label' => __( 'Review count', 'b-testimonials-block' ),
						'help'  => __( 'Total reviews. Leave it empty and the badge shows no count line at all: the rating and the stars, and nothing else. Any text in the block\'s own Review Count / Text field wins over this.', 'b-testimonials-block' ),
						'type'  => 'integer',
					],
					'profile_url' => [
						'label' => __( 'Capterra product page URL', 'b-testimonials-block' ),
						'help'  => __( 'Optional. The badge title links here so a visitor can check the rating.', 'b-testimonials-block' ),
						'type'  => 'url',
					],
				],
			],
		];
	}

	public static function is_platform( $platform ) {
		return is_string( $platform ) && isset( self::platforms()[ $platform ] );
	}

	public static function get_settings() {
		$stored = get_option( self::OPTION, [] );
		$stored = is_array( $stored ) ? $stored : [];

		$settings = [
			'cache_hours' => isset( $stored['cache_hours'] ) ? max( 1, min( 168, (int) $stored['cache_hours'] ) ) : self::DEFAULT_CACHE_HOURS,
		];

		foreach ( self::platforms() as $slug => $platform ) {
			$saved = isset( $stored[ $slug ] ) && is_array( $stored[ $slug ] ) ? $stored[ $slug ] : [];

			$settings[ $slug ] = [];
			foreach ( $platform['fields'] as $key => $field ) {
				$settings[ $slug ][ $key ] = isset( $saved[ $key ] ) ? self::clean_value( $key, $saved[ $key ] ) : '';
			}
		}

		return $settings;
	}

	/**
	 * Facebook Page IDs, usernames and tokens use a known set of characters.
	 */
	public static function clean_value( $key, $value ) {
		$value = (string) $value;

		if ( 'page_id' === $key ) {
			return preg_replace( '/[^A-Za-z0-9._-]/', '', $value );
		}

		if ( 'access_token' === $key ) {
			return preg_replace( '/[^A-Za-z0-9._|-]/', '', $value );
		}

		return $value;
	}

	public static function cache_ttl() {
		$settings = self::get_settings();
		$hours = (int) apply_filters( 'bpbtb_review_sources_cache_hours', $settings['cache_hours'] );

		return max( 1, min( 168, $hours ) ) * HOUR_IN_SECONDS;
	}
	public static function is_connected( $platform ) {
		if ( ! self::is_platform( $platform ) ) {
			return false;
		}

		$settings = self::get_settings()[ $platform ];
		$groups   = self::platforms()[ $platform ]['requires'];
		foreach ( $groups as $group ) {
			$complete = true;

			foreach ( $group as $key ) {
				if ( '' === trim( (string) ( $settings[ $key ] ?? '' ) ) ) {
					$complete = false;
					break;
				}
			}

			if ( $complete ) {
				return true;
			}
		}

		return false;
	}

	public static function is_live_source( $platform ) {
		if ( ! self::is_platform( $platform ) ) {
			return false;
		}

		$definition = self::platforms()[ $platform ];

		if ( empty( $definition['manual'] ) ) {
			return true;
		}

		if ( empty( $definition['api'] ) ) {
			return false;
		}

		$settings = self::get_settings()[ $platform ];

		foreach ( $definition['api'] as $key ) {
			if ( '' === trim( (string) $settings[ $key ] ) ) {
				return false;
			}
		}

		return true;
	}

	public static function platform_for_attributes( $attributes ) {
		$layout = isset( $attributes['layout'] ) ? (string) $attributes['layout'] : '';

		if ( isset( self::LAYOUT_PLATFORMS[ $layout ] ) ) {
			return self::LAYOUT_PLATFORMS[ $layout ];
		}

		if ( self::GENERIC_LAYOUT === $layout ) {
			$picked = isset( $attributes['ratingPlatform'] ) ? (string) $attributes['ratingPlatform'] : '';

			return self::is_platform( $picked ) ? $picked : '';
		}

		return '';
	}

	private static function blank( $error = '' ) {
		return [
			'score'   => null,
			'count'   => null,
			'title'   => '',
			'url'     => '',
			'fetched' => 0,
			'error'   => (string) $error,
			'note'    => '',
			'detail'  => '',
			'live'    => false,
			'stale'   => false,
			'reviews' => [],
		];
	}

	/**
	 * Versions up to 1.0.7 saved the answers of a platform as they came, so
	 * every saved entry is cleaned here, before it is used or saved again.
	 */
	public static function read_cache() {
		$cache = get_option( self::CACHE, [] );

		return is_array( $cache ) ? array_map( [ __CLASS__, 'clean_entry' ], array_filter( $cache, 'is_array' ) ) : [];
	}

	private static function clean_entry( $entry ) {
		$entry = array_merge( self::blank(), $entry );
		$score = self::number( $entry['score'] );

		return [
			'score'   => null === $score ? null : max( 0, min( 5, $score ) ),
			'count'   => self::whole_number( $entry['count'] ),
			'title'   => sanitize_text_field( self::text( $entry['title'] ) ),
			'url'     => esc_url_raw( self::text( $entry['url'] ) ),
			'fetched' => absint( self::text( $entry['fetched'] ) ),
			'error'   => sanitize_text_field( self::text( $entry['error'] ) ),
			'note'    => sanitize_text_field( self::text( $entry['note'] ) ),
			'detail'  => sanitize_text_field( self::text( $entry['detail'] ) ),
			'live'    => true === $entry['live'],
			'stale'   => true === $entry['stale'],
			'reviews' => is_array( $entry['reviews'] ) ? array_values( array_map( [ __CLASS__, 'clean_review' ], array_filter( $entry['reviews'], 'is_array' ) ) ) : [],
		];
	}

	private static function clean_review( $review ) {
		return [
			'id'                 => sanitize_text_field( self::text( $review['id'] ?? '' ) ),
			'author'             => sanitize_text_field( self::text( $review['author'] ?? '' ) ),
			'rating'             => self::stars( $review['rating'] ?? null ),
			'recommendationType' => sanitize_key( self::text( $review['recommendationType'] ?? '' ) ),
			'text'               => sanitize_textarea_field( self::text( $review['text'] ?? '' ) ),
			'time'               => sanitize_text_field( self::text( $review['time'] ?? '' ) ),
			'avatarUrl'          => esc_url_raw( self::text( $review['avatarUrl'] ?? '' ) ),
			'authorUrl'          => esc_url_raw( self::text( $review['authorUrl'] ?? '' ) ),
		];
	}

	private static function write_cache( $platform, $data ) {
		$cache              = self::read_cache();
		$cache[ $platform ] = $data;

		update_option( self::CACHE, $cache, false );
	}

	/**
	 * Whether a platform was read and never gave a rating, so its badges show
	 * their own figures. Google is not saved, so it cannot be known there.
	 *
	 * @param string $platform Platform slug.
	 * @return bool
	 */
	public static function has_no_rating( $platform ) {
		$stored = self::read_cache()[ $platform ] ?? null;

		return 'google' !== $platform && is_array( $stored ) && (float) ( $stored['score'] ?? 0 ) <= 0;
	}

	public static function get_data( $platform, $force = false ) {
		if ( ! self::is_platform( $platform ) ) {
			return self::blank();
		}

		if ( 'google' === $platform ) {
			return self::get_google_data( $force );
		}

		if ( ! is_admin() && ! wp_doing_cron() ) {
			self::mark_seen( $platform );
		}

		$cache  = self::read_cache();
		$stored = $cache[ $platform ] ?? null;

		if ( ! self::is_connected( $platform ) ) {
			$out = $stored ? $stored : self::blank();

			$out['error'] = __( 'Not connected. Add this platform\'s details under Testimonials > Review Sources.', 'b-testimonials-block' );
			$out['note']   = '';
			$out['detail'] = '';
			$out['live']   = false;
			$out['stale'] = (bool) $stored;

			return $out;
		}

		$ttl     = ( $stored && '' !== $stored['error'] ) ? self::ERROR_TTL : self::cache_ttl();
		$age     = $stored ? ( time() - (int) $stored['fetched'] ) : PHP_INT_MAX;
		$is_fresh = $stored && $age < $ttl;

		if ( $is_fresh && ! $force ) {
			return $stored;
		}

		$lock = self::LOCK_PREFIX . $platform;
		if ( get_transient( $lock ) && $stored && ! $force ) {
			$stored['stale'] = true;

			return $stored;
		}

		$defer = $stored && ! $force && ! is_admin() && ! wp_doing_cron()
			&& ! ( defined( 'REST_REQUEST' ) && REST_REQUEST );

		if ( $defer ) {
			$stored['stale'] = true;

			return $stored;
		}

		set_transient( $lock, 1, 5 * MINUTE_IN_SECONDS );

		$result = self::fetch( $platform );

		delete_transient( $lock );

		// A platform that cannot be read for a while keeps its last live rating, not the typed one.
		$has_live = $stored && null !== $stored['score'] && ( $stored['live'] || '' !== $stored['error'] );
		if ( $has_live && ! is_wp_error( $result ) && ! empty( $result['detail'] ) ) {
			$result = new WP_Error( 'bpbtb_api_error', $result['detail'] );
		}

		if ( ! is_wp_error( $result ) && null !== $result['score'] ) {
			$result['score'] = max( 0, min( 5, (float) $result['score'] ) );
		}

		if ( is_wp_error( $result ) ) {
			$data            = $stored ? $stored : self::blank();
			$data['error']   = $result->get_error_message();
			$data['note']    = '';
			$data['detail']  = '';
			$data['live']    = false;
			$data['fetched'] = time();
			$data['stale']   = true;

			self::write_cache( $platform, $data );

			return $data;
		}

		$data = array_merge(
			self::blank(),
			$result,
			[
				'fetched' => time(),
				'error'   => '',
				'stale'   => false,
			]
		);

		self::write_cache( $platform, $data );

		return $data;
	}

	private static function get_google_data( $force ) {
		if ( null !== self::$google && ! $force ) {
			return self::$google;
		}

		$data = self::typed_data( 'google' );

		if ( ! self::is_connected( 'google' ) ) {
			$data['error'] = __( 'Not connected. Add this platform\'s details under Testimonials > Review Sources.', 'b-testimonials-block' );
		} elseif ( self::is_live_source( 'google' ) ) {
			if ( self::take_google_call() ) {
				$result = self::fetch_google( self::get_settings()['google'] );

				if ( is_wp_error( $result ) ) {
					$data['error'] = $result->get_error_message();
					self::write_cache( 'google', array_merge( self::blank( $data['error'] ), [ 'fetched' => time() ] ) );
				} else {
					$data          = array_merge( self::blank(), $result );
					$data['score'] = max( 0, min( 5, (float) $data['score'] ) );
					self::forget_google();
				}

				$data['fetched'] = time();
			} else {
				$data['error'] = __( 'Today\'s Google request limit is used up. It resets at midnight UTC.', 'b-testimonials-block' );
			}
		}

		self::$google = $data;

		return $data;
	}

	public static function typed_data( $platform ) {
		$typed = self::resolve_entered( self::get_settings()[ $platform ], self::platforms()[ $platform ]['label'] );

		return is_wp_error( $typed ) ? self::blank() : array_merge( self::blank(), $typed );
	}

	/**
	 * Count one Google request, which the site owner may pay for. Visitors can
	 * come at the same moment, so the count is saved only when nobody else has
	 * changed it since it was read, and is read again otherwise.
	 *
	 * @return bool False when today's limit is reached.
	 */
	private static function take_google_call() {
		global $wpdb;

		$limit = (int) apply_filters( 'bpbtb_google_daily_limit', self::GOOGLE_DAILY_LIMIT );
		$today = gmdate( 'Y-m-d' );

		// phpcs:disable WordPress.DB.DirectDatabaseQuery -- get_option() may be cached, and update_option() cannot compare.
		for ( $try = 0; $try < 20; $try++ ) {
			$row   = $wpdb->get_row( $wpdb->prepare( "SELECT option_value FROM {$wpdb->options} WHERE option_name = %s", self::GOOGLE_CALLS ) );
			$saved = $row ? $row->option_value : maybe_serialize( [] );

			if ( ! $row ) {
				$wpdb->query( $wpdb->prepare( "INSERT IGNORE INTO {$wpdb->options} ( option_name, option_value, autoload ) VALUES ( %s, %s, 'no' )", self::GOOGLE_CALLS, $saved ) );
			}

			$used  = maybe_unserialize( $saved );
			$count = is_array( $used ) && isset( $used['day'], $used['count'] ) && $today === $used['day'] ? (int) $used['count'] : 0;

			if ( $count >= $limit ) {
				return false;
			}

			$new = maybe_serialize( [ 'day' => $today, 'count' => $count + 1 ] );

			if ( $wpdb->query( $wpdb->prepare( "UPDATE {$wpdb->options} SET option_value = %s WHERE option_name = %s AND option_value = %s", $new, self::GOOGLE_CALLS, $saved ) ) ) {
				wp_cache_delete( self::GOOGLE_CALLS, 'options' );

				return true;
			}
		}
		// phpcs:enable

		return false;
	}

	private static function forget_google() {
		$cache = self::read_cache();

		if ( isset( $cache['google'] ) ) {
			unset( $cache['google'] );
			update_option( self::CACHE, $cache, false );
		}
	}

	private static function fetch( $platform ) {
		$config = self::get_settings()[ $platform ];
		if ( ! self::is_live_source( $platform ) ) {
			return self::resolve_entered( $config, self::platforms()[ $platform ]['label'] );
		}

		switch ( $platform ) {
			case 'facebook':
				return self::fetch_facebook( $config );
			case 'trustpilot':
				return self::fetch_trustpilot( $config );
			case 'g2':
				return self::fetch_g2( $config );
		}

		return new WP_Error( 'bpbtb_unknown_platform', __( 'Unknown review platform.', 'b-testimonials-block' ) );
	}

	/**
	 * Text from a platform's answer, or '' when it sent a list or an object.
	 */
	public static function text( $value ) {
		return is_string( $value ) || is_numeric( $value ) ? (string) $value : '';
	}

	private static function number( $value ) {
		return is_numeric( $value ) ? (float) $value : null;
	}

	// A count no platform can have is treated as missing.
	private static function whole_number( $value ) {
		return is_numeric( $value ) && $value >= 0 && $value <= 1000000000 ? (int) $value : null;
	}

	private static function stars( $value ) {
		return max( 0, min( 5, (float) self::number( $value ) ) );
	}

	private static function decode_json( $response, $label ) {
		if ( is_wp_error( $response ) ) {
			// translators: 1: service name, 2: error message.
			return new WP_Error( 'bpbtb_http', sprintf( __( 'Could not reach %1$s: %2$s', 'b-testimonials-block' ), $label, sanitize_text_field( $response->get_error_message() ) ) );
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( ! is_array( $body ) ) {
			/* translators: 1: platform name, 2: HTTP status code */
			return new WP_Error( 'bpbtb_bad_json', sprintf( __( '%1$s returned an unreadable response (HTTP %2$d).', 'b-testimonials-block' ), $label, (int) wp_remote_retrieve_response_code( $response ) ) );
		}

		if ( isset( $body['error'] ) ) {
			$message = '';
			if ( is_array( $body['error'] ) && ! empty( $body['error']['message'] ) ) {
				$message = sanitize_text_field( $body['error']['message'] );
			} elseif ( is_string( $body['error'] ) ) {
				$message = sanitize_text_field( $body['error'] );
			}
			/* translators: 1: platform name, 2: error message from the platform */
			return new WP_Error( 'bpbtb_api_error', sprintf( __( '%1$s: %2$s', 'b-testimonials-block' ), $label, $message ? $message : __( 'request rejected', 'b-testimonials-block' ) ) );
		}

		$code = (int) wp_remote_retrieve_response_code( $response );
		if ( $code < 200 || $code > 299 ) {
			/* translators: 1: platform name, 2: HTTP status code */
			return new WP_Error( 'bpbtb_http_status', sprintf( __( '%1$s returned HTTP %2$d.', 'b-testimonials-block' ), $label, $code ) );
		}

		return $body;
	}


	private static function site_wants_google_reviews() {
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- runs once per cache window, see above.
		$found = $wpdb->get_var(
			"SELECT 1 FROM {$wpdb->posts}
			 WHERE post_status IN ( 'publish', 'draft', 'pending', 'future', 'private' )
			 AND (
			     ( post_content LIKE '%wp:bptmb/google-review-badge%' AND post_content LIKE '%\"displayMode\":\"quotes\"%' )
			     OR (
			         post_content LIKE '%wp:bptmb/review-badge-widget%'
			         AND post_content LIKE '%\"ratingPlatform\":\"google\"%'
			         AND post_content LIKE '%\"displayMode\":\"quotes\"%'
			     )
			 )
			 LIMIT 1"
		);

		return (bool) $found;
	}
	private static function fetch_google( $config ) {
		$place = trim( $config['place_id'] );
		$place = preg_replace( '#^places/#', '', $place );

		$field_mask = 'id,displayName,rating,userRatingCount,googleMapsUri';

		if ( self::site_wants_google_reviews() ) {
			$field_mask .= ',reviews';
		}

		$response = wp_remote_get(
			'https://places.googleapis.com/v1/places/' . rawurlencode( $place ),
			[
				'timeout' => 12,
				'headers' => [
					'X-Goog-Api-Key'   => trim( $config['api_key'] ),
					'X-Goog-FieldMask' => $field_mask,
				],
			]
		);

		$body = self::decode_json( $response, __( 'Google', 'b-testimonials-block' ) );

		if ( is_wp_error( $body ) ) {
			return $body;
		}

		$score = self::number( $body['rating'] ?? null );

		if ( null === $score ) {
			return new WP_Error( 'bpbtb_no_rating', __( 'Google returned no rating for this Place ID: the listing may have no reviews yet.', 'b-testimonials-block' ) );
		}

		return [
			'score'   => $score,
			'count'   => self::whole_number( $body['userRatingCount'] ?? null ),
			'reviews' => self::parse_google_reviews( $body ),
			'title'   => sanitize_text_field( $body['displayName']['text'] ?? '' ),
			'url'     => esc_url_raw( self::text( $body['googleMapsUri'] ?? '' ) ),
			'live'    => true,
		];
	}

	private static function parse_google_reviews( $body ) {
		if ( empty( $body['reviews'] ) || ! is_array( $body['reviews'] ) ) {
			return [];
		}

		$reviews = [];

		foreach ( $body['reviews'] as $review ) {
			$text = sanitize_textarea_field( $review['text']['text'] ?? '' );
			if ( '' === trim( $text ) ) {
				continue;
			}

			$reviews[] = [
				'id'         => sanitize_text_field( $review['name'] ?? '' ),
				'author'     => sanitize_text_field( $review['authorAttribution']['displayName'] ?? '' ),
				'rating'     => self::stars( $review['rating'] ?? null ),
				'text'       => $text,
				'time'       => sanitize_text_field( $review['relativePublishTimeDescription'] ?? '' ),
				'avatarUrl'  => esc_url_raw( self::text( $review['authorAttribution']['photoUri'] ?? '' ) ),
				'authorUrl'  => esc_url_raw( self::text( $review['authorAttribution']['uri'] ?? '' ) ),
			];
		}

		return $reviews;
	}


	private static function fetch_facebook( $config ) {
		$token   = self::facebook_page_token( $config );
		$page_id = trim( (string) $config['page_id'] );

		$response = wp_remote_get(
			add_query_arg(
				[
					'fields'       => 'name,overall_star_rating,rating_count,link',
					'access_token' => rawurlencode( $token ),
				],
				self::FB_API . rawurlencode( $page_id )
			),
			[ 'timeout' => 12 ]
		);

		$body    = self::decode_json( $response, __( 'Facebook', 'b-testimonials-block' ) );
		$entries = self::fetch_facebook_ratings( $page_id, $token );

		if ( is_wp_error( $body ) && is_wp_error( $entries ) ) {
			return $body;
		}

		$entries = is_wp_error( $entries ) ? [] : $entries;
		$page    = is_wp_error( $body ) ? [] : $body;

		$score = self::number( $page['overall_star_rating'] ?? null );

		if ( null === $score && $entries ) {
			$score = self::facebook_average( $entries );
		}

		if ( null === $score ) {
			return new WP_Error( 'bpbtb_no_rating', __( 'Facebook returned no star rating. The Page needs recommendations switched on, and at least one recommendation.', 'b-testimonials-block' ) );
		}
		$count = self::whole_number( $page['rating_count'] ?? null );

		if ( ! $count && $entries ) {
			$count = count( $entries );
		}

		return [
			'score'   => $score,
			'count'   => $count,
			'title'   => sanitize_text_field( $page['name'] ?? '' ),
			'url'     => esc_url_raw( self::text( $page['link'] ?? '' ) ?: 'https://www.facebook.com/' . rawurlencode( $page_id ) . '/reviews' ),
			'live'    => true,
			'reviews' => self::parse_facebook_reviews( $entries ),
		];
	}

	private static function facebook_average( $entries ) {
		$sum = 0;
		$n   = 0;

		foreach ( $entries as $entry ) {
			$rating = self::facebook_entry_rating( $entry );

			if ( $rating > 0 ) {
				$sum += $rating;
				++$n;
			}
		}

		return $n ? round( $sum / $n, 1 ) : null;
	}

	public static function facebook_entry_rating( $entry ) {
		if ( is_numeric( $entry['rating'] ?? null ) ) {
			return (int) self::stars( $entry['rating'] );
		}

		if ( 'positive' === ( $entry['recommendation_type'] ?? '' ) ) {
			return 5;
		}

		if ( 'negative' === ( $entry['recommendation_type'] ?? '' ) ) {
			return 1;
		}

		return 0;
	}

	public static function facebook_page_token( $config ) {
		$page_id = trim( (string) ( $config['page_id'] ?? '' ) );
		$token   = trim( (string) ( $config['access_token'] ?? '' ) );

		if ( '' === $page_id || '' === $token ) {
			return $token;
		}

		$for    = md5( $page_id . '|' . $token );
		$cached = get_transient( self::FB_PAGE_TOKEN );

		if ( is_array( $cached ) && ( $cached['for'] ?? '' ) === $for ) {
			$saved = self::clean_value( 'access_token', self::text( $cached['token'] ?? '' ) );

			if ( '' !== $saved ) {
				return $saved;
			}
		}

		$response = wp_remote_get(
			add_query_arg(
				[
					'fields'       => 'id,access_token',
					'limit'        => 250,
					'access_token' => rawurlencode( $token ),
				],
				self::FB_API . 'me/accounts'
			),
			[ 'timeout' => 12 ]
		);

		if ( is_wp_error( $response ) ) {
			return $token;
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( ! is_array( $body ) ) {
			return $token;
		}

		$resolved = $token;

		foreach ( ( isset( $body['data'] ) && is_array( $body['data'] ) ) ? $body['data'] : [] as $account ) {
			if ( $page_id === self::text( $account['id'] ?? '' ) && '' !== self::text( $account['access_token'] ?? '' ) ) {
				$resolved = self::clean_value( 'access_token', $account['access_token'] );
				break;
			}
		}

		set_transient( self::FB_PAGE_TOKEN, [ 'for' => $for, 'token' => $resolved ], 12 * HOUR_IN_SECONDS );

		return $resolved;
	}

	private static function fetch_facebook_ratings( $page_id, $token ) {
		$response = wp_remote_get(
			add_query_arg(
				[
					'fields'       => 'reviewer{id,name,picture.width(120).height(120)},created_time,rating,recommendation_type,review_text',
					'limit'        => 100,
					'access_token' => rawurlencode( $token ),
				],
				self::FB_API . rawurlencode( trim( (string) $page_id ) ) . '/ratings'
			),
			[ 'timeout' => 15 ]
		);

		$body = self::decode_json( $response, __( 'Facebook', 'b-testimonials-block' ) );

		if ( is_wp_error( $body ) ) {
			return $body;
		}

		return isset( $body['data'] ) && is_array( $body['data'] ) ? $body['data'] : [];
	}

	private static function parse_facebook_reviews( $entries ) {
		$reviews = [];

		foreach ( array_values( $entries ) as $index => $entry ) {
			$text = sanitize_textarea_field( $entry['review_text'] ?? '' );
			if ( '' === $text ) {
				continue;
			}

			$rating = self::facebook_entry_rating( $entry );
			$time   = strtotime( self::text( $entry['created_time'] ?? '' ) );

			$reviews[] = [
				'id'                 => 'fb-' . $index . '-' . substr( md5( $text ), 0, 8 ),
				'author'             => sanitize_text_field( preg_replace( '/[\x{E000}-\x{F8FF}\x{F0000}-\x{FFFFD}\x{100000}-\x{10FFFD}]/u', '', self::text( $entry['reviewer']['name'] ?? '' ) ?: __( 'Facebook user', 'b-testimonials-block' ) ) ),
				'rating'             => $rating,
				'recommendationType' => isset( $entry['rating'] ) ? '' : sanitize_key( $entry['recommendation_type'] ?? '' ),
				'text'               => $text,
				'time'               => $time
					? sprintf(
						/* translators: %s: time since the review, e.g. "3 days" */
						__( '%s ago', 'b-testimonials-block' ),
						human_time_diff( $time )
					)
					: '',
				'avatarUrl'          => esc_url_raw( self::text( $entry['reviewer']['picture']['data']['url'] ?? '' ) ),
				'authorUrl'          => '',
			];
		}

		return $reviews;
	}
	private static function fetch_trustpilot( $config ) {
		$domain = trim( $config['domain'] );
		$domain = preg_replace( '#^https?://#i', '', $domain );
		$domain = preg_replace( '#^www\.#i', '', $domain );
		$domain = trim( strtok( $domain, '/' ) );

		$response = wp_remote_get(
			add_query_arg(
				[
					'name'   => rawurlencode( $domain ),
					'apikey' => rawurlencode( trim( $config['api_key'] ) ),
				],
				'https://api.trustpilot.com/v1/business-units/find'
			),
			[ 'timeout' => 12 ]
		);

		$label = __( 'Trustpilot', 'b-testimonials-block' );
		$body  = self::decode_json( $response, $label );

		if ( is_wp_error( $body ) ) {
			$status = is_wp_error( $response ) ? 0 : (int) wp_remote_retrieve_response_code( $response );
			$hints  = [
				401 => __( 'Trustpilot did not accept the API key. Copy it again from your Trustpilot Business account.', 'b-testimonials-block' ),
				403 => __( 'Trustpilot refused the request. It often blocks requests from web hosts, so a typed TrustScore is the safer choice.', 'b-testimonials-block' ),
				404 => __( 'Trustpilot found no business for this domain. Use the domain your Trustpilot page is listed under, e.g. example.com.', 'b-testimonials-block' ),
			];

			if ( isset( $hints[ $status ] ) ) {
				$body = new WP_Error( 'bpbtb_api_error', $hints[ $status ] );
			}

			return self::api_fallback( $config, $body, $label );
		}

		$score = self::number( $body['score']['trustScore'] ?? null );

		if ( null === $score ) {
			return self::api_fallback(
				$config,
				new WP_Error( 'bpbtb_no_rating', __( 'Trustpilot returned no TrustScore for this domain.', 'b-testimonials-block' ) ),
				$label
			);
		}

		$count = self::whole_number( $body['numberOfReviews']['total'] ?? $body['numberOfReviews'] ?? null );

		$url = esc_url_raw( self::text( $body['profileUrl'] ?? '' ) );
		if ( '' === $url ) {
			$url = (string) $config['profile_url'];
		}
		if ( '' === $url && $domain ) {
			$url = esc_url_raw( 'https://www.trustpilot.com/review/' . rawurlencode( $domain ) );
		}

		return [
			'score' => $score,
			'count' => $count,
			'title' => sanitize_text_field( $body['displayName'] ?? '' ),
			'url'   => $url,
			'live'  => true,
		];
	}

	
	private static function fetch_g2( $config ) {
		$token = trim( (string) $config['api_token'] );
		$slug  = trim( (string) $config['product_slug'] );
		if ( false !== strpos( $slug, '/' ) ) {
			if ( preg_match( '#/products/([a-z0-9_-]+)#i', $slug, $m ) ) {
				$slug = $m[1];
			} else {
				$slug = trim( basename( (string) wp_parse_url( $slug, PHP_URL_PATH ) ) );
			}
		}

		$response = wp_remote_get(
			'https://data.g2.com/api/v2/products?filter%5Bslug%5D%5B%5D=' . rawurlencode( $slug ),
			[
				'timeout' => 12,
				'headers' => [
					'Authorization' => 'Bearer ' . $token,
					'Accept'        => 'application/vnd.api+json',
				],
			]
		);

		$body = self::decode_g2( $response );

		if ( is_wp_error( $body ) ) {
			return self::api_fallback( $config, $body, __( 'G2', 'b-testimonials-block' ) );
		}

		$product = isset( $body['data'][0] ) ? $body['data'][0] : null;

		if ( ! $product || ! isset( $product['attributes'] ) ) {
			return self::api_fallback(
				$config,
				new WP_Error(
					'bpbtb_no_product',
					sprintf(
						/* translators: %s: product slug */
						__( 'G2 returned no product for the slug "%s". Either the slug is wrong (it is the last part of your G2 product URL), or this token\'s account has no G2 product listing attached to it. Check that the token\'s Resource Owner is your organization rather than your user.', 'b-testimonials-block' ),
						$slug
					)
				),
				__( 'G2', 'b-testimonials-block' )
			);
		}

		$attributes = $product['attributes'];

		$score = self::number( $attributes['star_rating'] ?? null );
		$url   = esc_url_raw( self::text( $attributes['g2_url'] ?? '' ) );

		if ( ! $score || $score < 0 ) {
			return self::api_fallback(
				$config,
				new WP_Error( 'bpbtb_no_rating', __( 'G2 returned no star rating for that product: it may have no reviews yet.', 'b-testimonials-block' ) ),
				__( 'G2', 'b-testimonials-block' )
			);
		}

		return [
			'score' => $score,
			'count' => self::whole_number( $attributes['review_count'] ?? null ),
			'title' => sanitize_text_field( $attributes['name'] ?? '' ),
			'url'   => $url ? $url : (string) ( $config['profile_url'] ?? '' ),
			'live'  => true,
			'note'  => __( 'Read live from the G2 API.', 'b-testimonials-block' ),
		];
	}

	private static function api_fallback( $config, $why, $label ) {
		$entered = self::resolve_entered( $config, $label );

		if ( is_wp_error( $entered ) ) {
			return $why;
		}

		// translators: %s: service name.
		$entered['note']   = sprintf( __( 'Showing the fallback rating: the %s API could not be read.', 'b-testimonials-block' ), $label );
		$entered['detail'] = $why->get_error_message();

		return $entered;
	}

	private static function decode_g2( $response ) {
		if ( is_wp_error( $response ) ) {
			/* translators: %s: transport error */
			return new WP_Error( 'bpbtb_http', sprintf( __( 'Could not reach the G2 API: %s', 'b-testimonials-block' ), sanitize_text_field( $response->get_error_message() ) ) );
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );
		$code = (int) wp_remote_retrieve_response_code( $response );

		if ( ! is_array( $body ) ) {
			/* translators: %d: HTTP status code */
			return new WP_Error( 'bpbtb_bad_json', sprintf( __( 'The G2 API returned an unreadable response (HTTP %d).', 'b-testimonials-block' ), $code ) );
		}

		if ( ! empty( $body['errors'] ) && is_array( $body['errors'] ) ) {
			$titles = [];
			foreach ( $body['errors'] as $error ) {
				if ( is_array( $error ) && ! empty( $error['title'] ) ) {
					$titles[] = sanitize_text_field( $error['title'] );
				}
			}

			return new WP_Error(
				'bpbtb_api_error',
				$titles
					/* translators: %s: error message from G2 */
					? sprintf( __( 'G2: %s', 'b-testimonials-block' ), implode( '; ', $titles ) )
					/* translators: %d: HTTP status code */
					: sprintf( __( 'The G2 API returned HTTP %d.', 'b-testimonials-block' ), $code )
			);
		}

		if ( $code < 200 || $code > 299 ) {
			/* translators: %d: HTTP status code */
			return new WP_Error( 'bpbtb_http_status', sprintf( __( 'The G2 API returned HTTP %d.', 'b-testimonials-block' ), $code ) );
		}

		return $body;
	}
	private static function resolve_entered( $config, $label ) {
		if ( '' === trim( (string) $config['score'] ) ) {
			/* translators: %s: platform name */
			return new WP_Error( 'bpbtb_no_rating', sprintf( __( 'No %s rating has been entered yet.', 'b-testimonials-block' ), $label ) );
		}

		return [
			'score' => (float) $config['score'],
			'count' => '' === trim( (string) $config['count'] ) ? null : (int) $config['count'],
			'title' => '',
			'url'   => (string) $config['profile_url'],
			'note'  => __( 'Entered by hand on the Review Sources screen.', 'b-testimonials-block' ),
			'live'  => false,
		];
	}
	private static function mark_seen( $platform ) {
		$seen = get_option( self::SEEN, [] );
		$seen = is_array( $seen ) ? $seen : [];

		if ( empty( $seen[ $platform ] ) || time() - (int) $seen[ $platform ] > DAY_IN_SECONDS ) {
			$seen[ $platform ] = time();
			update_option( self::SEEN, $seen );
		}
	}
	public static function refresh_stale() {
		$seen = get_option( self::SEEN, [] );
		$seen = is_array( $seen ) ? $seen : [];
		$cache = self::read_cache();
		if ( isset( $cache['google']['score'] ) ) {
			self::forget_google();
		}

		foreach ( array_keys( self::platforms() ) as $platform ) {
			if ( 'google' === $platform ) {
				continue;
			}

			$recent = ! empty( $seen[ $platform ] ) && time() - (int) $seen[ $platform ] < self::SEEN_WINDOW;

			if ( $recent && self::is_connected( $platform ) ) {
				self::get_data( $platform );
			}
		}
	}

	public static function maybe_schedule() {
		$connected = false;
		foreach ( array_keys( self::platforms() ) as $platform ) {
			if ( self::is_connected( $platform ) ) {
				$connected = true;
				break;
			}
		}

		$scheduled = wp_next_scheduled( self::CRON_HOOK );

		if ( $connected && ! $scheduled ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'hourly', self::CRON_HOOK );
		} elseif ( ! $connected && $scheduled ) {
			wp_clear_scheduled_hook( self::CRON_HOOK );
		}
	}

	public static function flush_cache() {
		self::$google = null;
		delete_option( self::CACHE );
		delete_transient( self::FB_PAGE_TOKEN );

		foreach ( array_keys( self::platforms() ) as $platform ) {
			delete_transient( self::LOCK_PREFIX . $platform );
		}
	}

	/**
	 * Whether this person may read the platform now. Google allows few requests
	 * a day, so nobody but an administrator can use them all up.
	 *
	 * @param string $platform Platform slug.
	 * @return bool
	 */
	public static function may_read( $platform ) {
		if ( 'google' !== $platform || ! self::is_live_source( $platform ) || current_user_can( 'manage_options' ) ) {
			return true;
		}

		$user = get_current_user_id();

		return BPBTB_Form_Security::throttle( 'google', 10, DAY_IN_SECONDS, $user );
	}

	public static function get_public_state( $platform, $force = false ) {
		$data = self::may_read( $platform ) ? self::get_data( $platform, $force ) : self::typed_data( $platform );
		$can_manage = current_user_can( 'manage_options' );
		$error      = (string) $data['error'];
		$detail     = (string) $data['detail'];

		if ( ! $can_manage ) {
			$error  = '' === $error ? '' : __( 'This platform is not connected properly. An administrator can check Testimonials > Review Sources.', 'b-testimonials-block' );
			$detail = '' === $detail ? '' : __( 'See Testimonials > Review Sources for details.', 'b-testimonials-block' );
		}

		return [
			'platform'  => $platform,
			'label'     => self::is_platform( $platform ) ? self::platforms()[ $platform ]['label'] : '',
			'connected' => self::is_connected( $platform ),
			'score'     => null === $data['score'] ? null : (float) $data['score'],
			'count'     => null === $data['count'] ? null : (int) $data['count'],
			'title'     => (string) $data['title'],
			'url'       => (string) $data['url'],
			'fetched'   => (int) $data['fetched'],
			'error'     => $error,
			'note'      => (string) $data['note'],
			'detail'    => $detail,
			'live'      => (bool) $data['live'],
			'api'       => self::is_live_source( $platform ),
			'stale'     => (bool) $data['stale'],
			'manual'    => ! self::is_live_source( $platform ),
			'reviews'   => is_array( $data['reviews'] ?? null ) ? $data['reviews'] : [],
		];
	}
}

add_action( BPBTB_Review_Sources::CRON_HOOK, [ 'BPBTB_Review_Sources', 'refresh_stale' ] );
add_action( 'init', [ 'BPBTB_Review_Sources', 'maybe_schedule' ] );

function bpbtb_editor_review_sources_url() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}

	wp_add_inline_script(
		'bpbtb-blocks-editor',
		'window.bpbtbReviewSources = ' . wp_json_encode(
			[
				'settingsUrl' => admin_url( 'edit.php?post_type=testimonial&page=bpbtb-review-sources' ),
			]
		) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'bpbtb_editor_review_sources_url', 20 );

function bpbtb_apply_live_review_data( $attributes ) {
	if ( ! class_exists( 'BPBTB_Review_Sources' ) || ! is_array( $attributes ) ) {
		return $attributes;
	}

	foreach ( [ 'liveScore', 'liveCount', 'liveTitle', 'liveUrl', 'liveReviews', 'liveFetch' ] as $live_key ) {
		unset( $attributes[ $live_key ] );
	}

	$source = isset( $attributes['ratingSource'] ) ? (string) $attributes['ratingSource'] : 'live';

	if ( 'live' !== $source ) {
		return $attributes;
	}

	$platform = BPBTB_Review_Sources::platform_for_attributes( $attributes );

	if ( ! $platform ) {
		return $attributes;
	}

	if ( ! BPBTB_Review_Sources::is_connected( $platform ) ) {
		return $attributes;
	}

	if ( 'google' === $platform && BPBTB_Review_Sources::is_live_source( $platform ) ) {
		// In the footer, not in the block's own output: the wrapper block filters
		// scripts out, and a render can be thrown away.
		add_action( 'wp_footer', 'bpbtb_print_google_rating_url', 5 );

		$attributes['liveFetch'] = true;
		$data                    = BPBTB_Review_Sources::typed_data( $platform );
	} else {
		$data = BPBTB_Review_Sources::get_data( $platform );
	}

	return array_merge( $attributes, bpbtb_live_review_attributes( $data ) );
}

function bpbtb_print_google_rating_url() {
	$url = rest_url( 'bptmb/v1/google-rating' );

	// Lets the endpoint know an administrator, who has no limit per visitor.
	if ( current_user_can( 'manage_options' ) ) {
		$url = add_query_arg( '_wpnonce', wp_create_nonce( 'wp_rest' ), $url );
	}

	wp_print_inline_script_tag( 'window.bpbtbGoogleRating = ' . wp_json_encode( $url, JSON_HEX_TAG ) . ';' );
}

/**
 * A platform result as the attributes the badge draws from.
 */
function bpbtb_live_review_attributes( $data ) {
	$attributes = [];

	if ( null === $data['score'] ) {
		return $attributes;
	}

	$attributes['liveScore'] = (float) $data['score'];
	$attributes['liveTitle'] = (string) $data['title'];
	$attributes['liveUrl']   = (string) $data['url'];

	if ( null !== $data['count'] ) {
		$attributes['liveCount'] = (int) $data['count'];
	}

	if ( ! empty( $data['reviews'] ) && is_array( $data['reviews'] ) ) {
		$attributes['liveReviews'] = $data['reviews'];
	}

	return $attributes;
}

function bpbtb_register_review_source_routes() {
	register_rest_route(
		'bptmb/v1',
		'/google-rating',
		[
			'methods'             => 'GET',
			'callback'            => 'bpbtb_rest_google_rating',
			'permission_callback' => '__return_true',
		]
	);

	register_rest_route(
		'bptmb/v1',
		'/review-sources',
		[
			'methods'             => 'GET',
			'callback'            => 'bpbtb_rest_review_sources',
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
		]
	);

	register_rest_route(
		'bptmb/v1',
		'/review-sources/(?P<platform>[a-z0-9_-]+)',
		[
			'methods'             => 'GET',
			'callback'            => 'bpbtb_rest_review_source',
			'permission_callback' => function () {
				return current_user_can( 'edit_posts' );
			},
			'args'                => [
				'platform' => [
					'type'              => 'string',
					'required'          => true,
					'sanitize_callback' => 'sanitize_key',
				],
				'refresh'  => [
					'type'    => 'boolean',
					'default' => false,
				],
			],
		]
	);
}
add_action( 'rest_api_init', 'bpbtb_register_review_source_routes' );

function bpbtb_rest_google_rating() {
	$data = BPBTB_Review_Sources::may_read( 'google' ) ? BPBTB_Review_Sources::get_data( 'google' ) : BPBTB_Review_Sources::typed_data( 'google' );

	$response = rest_ensure_response( (object) bpbtb_live_review_attributes( $data ) );
	$response->header( 'Cache-Control', 'no-store' );

	return $response;
}

function bpbtb_rest_review_sources() {
	$out = [];

	foreach ( array_keys( BPBTB_Review_Sources::platforms() ) as $platform ) {
		$out[ $platform ] = BPBTB_Review_Sources::get_public_state( $platform );
	}

	return rest_ensure_response( $out );
}

function bpbtb_rest_review_source( $request ) {
	$platform = sanitize_key( $request['platform'] );

	if ( ! BPBTB_Review_Sources::is_platform( $platform ) ) {
		return new WP_Error( 'bpbtb_unknown_platform', __( 'Unknown review platform.', 'b-testimonials-block' ), [ 'status' => 404 ] );
	}

	$force =(bool) $request->get_param( 'refresh' ) && current_user_can( 'manage_options' );

	return rest_ensure_response( BPBTB_Review_Sources::get_public_state( $platform, $force ) );
}
