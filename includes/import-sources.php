<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Import_Sources {
	const SOURCE_META = '_bpbtb_import_source';
	const SOURCE_ID_META = '_bpbtb_import_source_id';
	const STATUSES = [ 'publish', 'future', 'draft', 'pending', 'private' ];


	private static function post_type_sources() {
		return [
			'strong-testimonials' => [
				'label'     => 'Strong Testimonials',
				'post_type' => 'wpm-testimonial',
				'name'      => [ 'client_name' ],
				'job'       => [ 'client_title', 'position' ],
				'company'   => [ 'company_name', 'company' ],
				'rating'    => [ 'star_rating', 'rating' ],
				'plugin'    => 'strong-testimonials/strong-testimonials.php',
			],
			'real-testimonials'   => [
				'label'     => 'Real Testimonials',
				'post_type' => 'sp_testimonial',
				'name'      => [ 'sp_testimonial_client_name' ],
				'job'       => [ 'sp_testimonial_client_designation' ],
				'company'   => [ 'sp_testimonial_client_company' ],
				'rating'    => [ 'sp_testimonial_client_rating', 'sp_testimonial_rating' ],
				'plugin'    => 'testimonial-free/testimonial-free.php',
			],
			'site-reviews'        => [
				'label'     => 'Site Reviews',
				'post_type' => 'site-review',
				'name'      => [ '_author', '_review_author', 'author' ],
				'job'       => [],
				'company'   => [],
				'rating'    => [ '_rating', '_review_rating', 'rating' ],
				'plugin'    => 'site-reviews/site-reviews.php',
			],
		];
	}


	public static function all() {
		$sources = self::post_type_sources();

		$sources['woocommerce'] = [
			'label'     => __( 'WooCommerce product reviews', 'b-testimonials-block' ),
			'post_type' => '',
			'plugin'    => 'woocommerce/woocommerce.php',
		];


		return (array) apply_filters( 'bpbtb_import_sources', $sources );
	}


	public static function survey() {
		$out = [];

		foreach ( self::all() as $slug => $source ) {
			if ( isset( $source['count_callback'] ) && is_callable( $source['count_callback'] ) ) {
				$available = (int) call_user_func( $source['count_callback'] );
			} else {
				$available = 'woocommerce' === $slug
					? self::count_woo_reviews()
					: self::count_posts( $source['post_type'] ?? '' );
			}

			if ( ! $available ) {
				continue;
			}

			$out[ $slug ] = [
				'label'     => $source['label'],
				'available' => $available,
				'imported'  => self::count_imported( $slug ),
			];
		}

		return $out;
	}


	private static function count_posts( $post_type ) {
		global $wpdb;

		if ( ! $post_type ) {
			return 0;
		}

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- no cache API for a foreign post type; the screen runs this once.
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(ID) FROM {$wpdb->posts} WHERE post_type = %s AND post_status IN ( 'publish', 'draft', 'pending', 'private' )",
				$post_type
			)
		);
	}


	private static function count_woo_reviews() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- see count_posts().
		return (int) $wpdb->get_var(
			"SELECT COUNT(comment_ID) FROM {$wpdb->comments} WHERE comment_type = 'review' AND comment_approved = '1'"
		);
	}


	public static function count_imported( $slug ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- see count_posts().
		return (int) $wpdb->get_var(
			$wpdb->prepare(
				"SELECT COUNT(pm.post_id) FROM {$wpdb->postmeta} pm
				 INNER JOIN {$wpdb->posts} p ON p.ID = pm.post_id AND p.post_type = 'testimonial'
				 WHERE pm.meta_key = %s AND pm.meta_value = %s",
				self::SOURCE_META,
				$slug
			)
		);
	}


	private static function already_imported( $slug ) {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- see count_posts().
		$ids = $wpdb->get_col(
			$wpdb->prepare(
				"SELECT src.meta_value FROM {$wpdb->postmeta} src
				 INNER JOIN {$wpdb->postmeta} from_ ON from_.post_id = src.post_id AND from_.meta_key = %s AND from_.meta_value = %s
				 INNER JOIN {$wpdb->posts} p ON p.ID = src.post_id AND p.post_type = 'testimonial'
				 WHERE src.meta_key = %s",
				self::SOURCE_META,
				$slug,
				self::SOURCE_ID_META
			)
		);

		return $ids ? array_fill_keys( array_map( 'strval', $ids ), true ) : [];
	}

	private static function meta( $post_id, $keys ) {
		foreach ( (array) $keys as $key ) {
			$value = get_post_meta( $post_id, $key, true );

			if ( is_array( $value ) ) {
				// Strong Testimonials stores some fields as a one-element array.
				$value = reset( $value );
			}

			if ( is_scalar( $value ) && '' !== trim( (string) $value ) ) {
				return trim( (string) $value );
			}
		}

		return '';
	}

	public static function read( $slug ) {
		if ( 'woocommerce' === $slug ) {
			return self::read_woo();
		}

		$external = apply_filters( 'bpbtb_import_read_' . sanitize_key( $slug ), null );

		if ( is_array( $external ) ) {
			return $external;
		}

		$sources = self::post_type_sources();

		if ( ! isset( $sources[ $slug ] ) ) {
			return [];
		}

		$source = $sources[ $slug ];

		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- see count_posts().
		$posts = $wpdb->get_results(
			$wpdb->prepare(
				"SELECT ID, post_title, post_content, post_excerpt, post_date, post_status, post_password FROM {$wpdb->posts}
				 WHERE post_type = %s AND post_status IN ( 'publish', 'draft', 'pending', 'private' )
				 ORDER BY post_date ASC",
				$source['post_type']
			)
		);

		$rows = [];

		foreach ( $posts as $post ) {
			$name = self::meta( $post->ID, $source['name'] );

			$content = trim( (string) $post->post_content );

			if ( '' === $content ) {
				$content = trim( (string) $post->post_excerpt );
			}

			if ( '' === $name && '' !== $content ) {
				$name = trim( (string) $post->post_title );
			} elseif ( '' === $name && '' === $content ) {
				$content = trim( (string) $post->post_title );
			}

			if ( '' === $content && '' === $name ) {
				continue;
			}

			$rating = self::meta( $post->ID, $source['rating'] );

			$rows[] = [
				'source_id' => (string) $post->ID,
				'name'      => $name,
				'content'   => $content,
				'job'       => self::meta( $post->ID, $source['job'] ),
				'company'   => self::meta( $post->ID, $source['company'] ),
				'rating'    => is_numeric( $rating ) ? (float) $rating : 0,
				'image_id'  => (int) get_post_thumbnail_id( $post->ID ),
				'date'      => (string) $post->post_date,
				// Kept so an unmoderated review stays unmoderated here.
				'status'    => 'publish' === $post->post_status ? 'publish' : ( 'private' === $post->post_status ? 'private' : 'pending' ),
				'password'  => (string) $post->post_password,
			];
		}

		return $rows;
	}


	private static function read_woo() {
		$comments = get_comments(
			[
				'type'    => 'review',
				'status'  => 'approve',
				'orderby' => 'comment_date_gmt',
				'order'   => 'ASC',
				'number'  => 0,
			]
		);

		$rows = [];

		foreach ( $comments as $comment ) {
			$content = trim( (string) $comment->comment_content );

			if ( '' === $content ) {
				continue;
			}

			$rating   = get_comment_meta( $comment->comment_ID, 'rating', true );
			$verified = get_comment_meta( $comment->comment_ID, 'verified', true );
			$product  = get_post( $comment->comment_post_ID );
			$public   = $product && 'publish' === $product->post_status && '' === $product->post_password;

			$rows[] = [
				'source_id' => (string) $comment->comment_ID,
				'name'      => trim( (string) $comment->comment_author ),
				'content'   => $content,
				'job'       => $verified ? __( 'Verified buyer', 'b-testimonials-block' ) : '',
				'company'   => $product ? $product->post_title : '',
				'rating'    => is_numeric( $rating ) ? (float) $rating : 0,
				// Product reviews carry no photo of the reviewer.
				'image_id'  => 0,
				'date'      => (string) $comment->comment_date,
				// A review of a product visitors cannot open waits for approval.
				'status'    => $public ? 'publish' : 'pending',
			];
		}

		return $rows;
	}


	public static function import( $slug ) {
		$rows    = self::read( $slug );
		$seen    = self::already_imported( $slug );
		$created = 0;
		$skipped = 0;

		foreach ( $rows as $row ) {
			if ( isset( $seen[ $row['source_id'] ] ) ) {
				$skipped++;
				continue;
			}

			if ( self::create( $slug, $row ) ) {
				$created++;
			}
		}

		return [
			'imported' => $created,
			'skipped'  => $skipped,
			'total'    => count( $rows ),
		];
	}

	/**
	 * A testimonial without a name is titled with its first words.
	 */
	private static function title( $name, $content ) {
		return '' !== $name ? $name : wp_trim_words( wp_strip_all_tags( $content ), 6, '...' );
	}

	/**
	 * One name with one review, however it is spaced or encoded.
	 */
	private static function fingerprint( $title, $content ) {
		$text = html_entity_decode( wp_strip_all_tags( $title . '|' . $content ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );

		return md5( strtolower( (string) preg_replace( '/\s+/', '', $text ) ) );
	}

	/**
	 * Fingerprints of the testimonials already here, trashed ones left out.
	 */
	private static function existing_fingerprints() {
		global $wpdb;

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- see count_posts().
		$posts = $wpdb->get_results( "SELECT post_title, post_content FROM {$wpdb->posts} WHERE post_type = 'testimonial' AND post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' )" );
		$seen  = [];

		foreach ( $posts as $post ) {
			$seen[ self::fingerprint( $post->post_title, $post->post_content ) ] = true;
		}

		return $seen;
	}

	public static function create( $slug, $row ) {
		$name    = sanitize_text_field( (string) ( $row['name'] ?? '' ) );
		$content = wp_kses_post( (string) ( $row['content'] ?? '' ) );
		$status  = $row['status'] ?? '';

		if ( '' === trim( wp_strip_all_tags( $content ) ) && '' === $name ) {
			return false;
		}

		$time = ! empty( $row['date'] ) && is_string( $row['date'] ) ? strtotime( $row['date'] ) : false;

		// Without a date there is nothing to schedule it for.
		if ( 'future' === $status && ! $time ) {
			$status = 'pending';
		}

		$post_id = wp_insert_post(
			wp_slash(
				[
					'post_type'     => 'testimonial',
					'post_title'    => self::title( $name, $content ),
					'post_content'  => $content,
					'post_status'   => in_array( $status, self::STATUSES, true ) ? $status : 'publish',
					'post_date'     => $time ? gmdate( 'Y-m-d H:i:s', $time ) : '',
					'post_password' => 'private' === $status ? '' : substr( (string) ( $row['password'] ?? '' ), 0, 255 ),
				]
			),
			true
		);

		if ( is_wp_error( $post_id ) || ! $post_id ) {
			return false;
		}

		$rating = isset( $row['rating'] ) && is_numeric( $row['rating'] ) ? (float) $row['rating'] : 0;

		update_post_meta( $post_id, 'bpbtb_rating', bpbtb_sanitize_rating( $rating ) );

		if ( ! empty( $row['job'] ) ) {
			update_post_meta( $post_id, 'bpbtb_designation', sanitize_text_field( (string) $row['job'] ) );
		}

		if ( ! empty( $row['company'] ) ) {
			update_post_meta( $post_id, 'bpbtb_company', sanitize_text_field( (string) $row['company'] ) );
		}

		/*
		 * The photo is pointed at, not copied. Both plugins' attachments are
		 * already in this site's media library, so re-uploading would leave two
		 * copies of every avatar and double the disk cost of migrating.
		 */
		if ( ! empty( $row['image_id'] ) ) {
			set_post_thumbnail( $post_id, (int) $row['image_id'] );
		}

		if ( $slug ) {
			update_post_meta( $post_id, self::SOURCE_META, sanitize_key( $slug ) );
			update_post_meta( $post_id, self::SOURCE_ID_META, (string) ( $row['source_id'] ?? '' ) );
		}

		return $post_id;
	}

	public static function csv_columns() {
		return [ 'name', 'designation', 'company', 'rating', 'review', 'image_url', 'date', 'status', 'password' ];
	}


	public static function export_rows() {
		$posts = get_posts(
			[
				'post_type'      => 'testimonial',
				'post_status'    => self::STATUSES,
				'posts_per_page' => -1,
				'orderby'        => 'date',
				'order'          => 'ASC',
			]
		);

		$rows = [ self::csv_columns() ];

		foreach ( $posts as $post ) {
			$rows[] = [
				$post->post_title,
				(string) get_post_meta( $post->ID, 'bpbtb_designation', true ),
				(string) get_post_meta( $post->ID, 'bpbtb_company', true ),
				(string) bpbtb_get_rating( $post->ID ),
				$post->post_content,
				(string) get_the_post_thumbnail_url( $post->ID, 'full' ),
				$post->post_date,
				$post->post_status,
				$post->post_password,
			];
		}

		foreach ( $rows as $r => $row ) {
			foreach ( $row as $c => $cell ) {
				// A cell that already starts with the guard gets one more, as import takes one off.
				if ( is_string( $cell ) && preg_match( "/^'*[=+\\-@\t\r]/", $cell ) ) {
					$rows[ $r ][ $c ] = "'" . $cell;
				}
			}
		}

		return $rows;
	}

	public static function map_header( $header ) {
		$aliases = [
			'name'          => 'name',
			'author'        => 'name',
			'client'        => 'name',
			'client_name'   => 'name',
			'reviewer'      => 'name',
			'customer'      => 'name',
			'full_name'     => 'name',
			'designation'   => 'job',
			'title'         => 'job',
			'job'           => 'job',
			'job_title'     => 'job',
			'position'      => 'job',
			'role'          => 'job',
			'company'       => 'company',
			'organisation'  => 'company',
			'organization'  => 'company',
			'business'      => 'company',
			'rating'        => 'rating',
			'stars'         => 'rating',
			'star_rating'   => 'rating',
			'score'         => 'rating',
			'review'        => 'content',
			'content'       => 'content',
			'text'          => 'content',
			'testimonial'   => 'content',
			'feedback'      => 'content',
			'comment'       => 'content',
			'message'       => 'content',
			'body'          => 'content',
			'image'         => 'image_url',
			'image_url'     => 'image_url',
			'photo'         => 'image_url',
			'avatar'        => 'image_url',
			'picture'       => 'image_url',
			'date'          => 'date',
			'created'       => 'date',
			'published'     => 'date',
			'status'        => 'status',
			'post_status'   => 'status',
			'password'      => 'password',
			'post_password' => 'password',
		];

		$map = [];

		foreach ( (array) $header as $i => $cell ) {
			// "Client Name", "client-name" and "CLIENT_NAME" are one column.
			$key = strtolower( trim( (string) $cell ) );
			$key = preg_replace( '/[^a-z0-9]+/', '_', $key );
			$key = trim( (string) $key, '_' );

			if ( isset( $aliases[ $key ] ) ) {
				$map[ $i ] = $aliases[ $key ];
			}
		}

		return $map;
	}


	public static function import_csv_rows( $rows ) {
		$rows = array_values( array_filter( (array) $rows, 'is_array' ) );

		if ( count( $rows ) < 2 ) {
			return [
				'imported' => 0,
				'skipped'  => 0,
				'error'    => 'no-rows',
			];
		}

		$map = self::map_header( array_shift( $rows ) );

		if ( ! in_array( 'content', $map, true ) && ! in_array( 'name', $map, true ) ) {
			return [
				'imported' => 0,
				'skipped'  => 0,
				'error'    => 'no-columns',
			];
		}

		$imported = 0;
		$skipped  = 0;
		$seen     = self::existing_fingerprints();
		$out_of   = self::rating_scale( $rows, $map );

		foreach ( $rows as $cells ) {
			$row = [
				'name'    => '',
				'content' => '',
				'job'     => '',
				'company' => '',
				'rating'  => 0,
				'date'    => '',
			];

			foreach ( $map as $i => $field ) {
				if ( ! isset( $cells[ $i ] ) ) {
					continue;
				}

				$value = trim( (string) $cells[ $i ] );

				if ( 'image_url' === $field ) {
					$row['image_id'] = $value ? self::attachment_id_from_url( $value ) : 0;
					continue;
				}

				if ( 'rating' === $field ) {
					$number = self::csv_number( $value );
					$value  = is_numeric( $number ) && ! self::names_scale( $value ) ? (float) $number * 5 / $out_of : $number;
				}

				$row[ $field ] = 'status' === $field ? self::csv_status( $value ) : $value;
			}

			if ( '' === $row['name'] && '' === $row['content'] ) {
				$skipped++;
				continue;
			}

			$name    = sanitize_text_field( $row['name'] );
			$content = wp_kses_post( $row['content'] );

			$print   = self::fingerprint( self::title( $name, $content ), $content );

			if ( isset( $seen[ $print ] ) ) {
				$skipped++;
				continue;
			}

			if ( self::create( '', $row ) ) {
				$seen[ $print ] = true;
				$imported++;
			} else {
				$skipped++;
			}
		}

		return [
			'imported' => $imported,
			'skipped'  => $skipped,
			'error'    => '',
			'out_of'   => $out_of,
		];
	}

	/**
	 * The scale the ratings of a CSV file use: 5, 10 or 100. A file reads as
	 * out of 100 only when every rating is above 5, so one typing mistake in a
	 * file of stars does not shrink the others.
	 *
	 * @param array $rows Data rows.
	 * @param array $map  Column number to field name.
	 * @return int
	 */
	private static function rating_scale( $rows, $map ) {
		$ratings = [];

		foreach ( array_keys( $map, 'rating', true ) as $column ) {
			foreach ( $rows as $cells ) {
				$value  = trim( (string) ( $cells[ $column ] ?? '' ) );
				$number = self::csv_number( $value );

				if ( is_numeric( $number ) && $number > 0 && ! self::names_scale( $value ) ) {
					$ratings[] = (float) $number;
				}
			}
		}

		$highest = $ratings ? max( $ratings ) : 0;

		if ( $highest > 5 && $highest <= 10 ) {
			return 10;
		}

		return $highest > 10 && $highest <= 100 && min( $ratings ) > 5 ? 100 : 5;
	}

	// "8/10" and "4 stars" say what they are out of, so the scale of the file is not for them.
	private static function names_scale( $value ) {
		return 1 === preg_match( '~(?:/|out of)\s*0*[1-9]|star~i', $value );
	}

	/**
	 * A rating cell as a number: "4,5" is 4.5, "4 stars" is 4, and "8/10" or
	 * "8 out of 10" is 4, as such a cell names its own scale.
	 *
	 * @param string $value Cell value.
	 * @return string The cell itself when it is something else.
	 */
	private static function csv_number( $value ) {
		if ( ! preg_match( '~^(\d+(?:[.,]\d+)?)\s*(?:(?:/|out of)\s*(\d+))?\s*(?:stars?)?$~i', $value, $part ) ) {
			return $value;
		}

		$number = str_replace( ',', '.', $part[1] );
		$scale  = (int) ( $part[2] ?? 0 );

		return $scale ? (string) ( (float) $number * 5 / $scale ) : $number;
	}

	/**
	 * Text as UTF-8. Excel on Windows saves a plain CSV in Windows-1252.
	 *
	 * @param string $text Cell value.
	 * @return string
	 */
	public static function utf8( $text ) {
		if ( preg_match( '//u', $text ) ) {
			return $text;
		}

		if ( function_exists( 'mb_convert_encoding' ) ) {
			return (string) mb_convert_encoding( $text, 'UTF-8', 'Windows-1252' );
		}

		return function_exists( 'iconv' ) ? (string) iconv( 'Windows-1252', 'UTF-8//IGNORE', $text ) : $text;
	}

	/**
	 * The post status for a CSV row. A file without a status column publishes,
	 * and a status this plugin does not know waits for review.
	 *
	 * @param string $status Cell value.
	 * @return string
	 */
	private static function csv_status( $status ) {
		$status = strtolower( $status );

		if ( in_array( $status, [ '', 'publish', 'published', 'approved', 'active' ], true ) ) {
			return 'publish';
		}

		if ( 'scheduled' === $status ) {
			return 'future';
		}

		return in_array( $status, self::STATUSES, true ) ? $status : 'pending';
	}

	private static function attachment_id_from_url( $url ) {
		$url = esc_url_raw( $url );

		if ( ! $url ) {
			return 0;
		}

		return (int) attachment_url_to_postid( $url );
	}
}
