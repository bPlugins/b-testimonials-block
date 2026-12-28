<?php


if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Form_Security {

	const HONEYPOT = 'bpbtb_url';
	const MIN_AGE = 3;
	const MAX_AGE = 43200; // 12 hours.
	const RATE_LIMIT = 5;
	const MAX_LINKS = 2;
	const MAX_IMAGE_BYTES = 2097152; // 2 MB.
	const MAX_IMAGE_SIDE = 5000;
	const IMAGE_TYPES = [
		'jpg|jpeg' => 'image/jpeg',
		'png'      => 'image/png',
		'gif'      => 'image/gif',
		'webp'     => 'image/webp',
	];
	public static function limits() {
		return (array) apply_filters(
			'bpbtb_form_field_limits',
			[
				'name'        => 100,
				'review'      => 5000,
				'designation' => 100,
				'company'     => 100,
				'email'       => 254, // The longest a valid address can be.
			]
		);
	}

	public static function mint_token( $allow_image = false, $age = 0 ) {
		$payload = wp_json_encode(
			[
				't'   => time() - $age,
				'img' => $allow_image ? 1 : 0,
			]
		);

		// URL-safe base64, so the token survives a form post untouched.
		$body = rtrim( strtr( base64_encode( $payload ), '+/', '-_' ), '=' );

		return $body . '.' . wp_hash( $body );
	}

	private static function read_token( $token ) {
		$token = is_scalar( $token ) ? (string) $token : '';

		if ( ! $token || false === strpos( $token, '.' ) ) {
			return false;
		}

		list( $body, $signature ) = explode( '.', $token, 2 );

		// hash_equals, not ===, so a wrong signature takes the same time to
		// reject as a right one and cannot be guessed a byte at a time.
		if ( ! hash_equals( wp_hash( $body ), $signature ) ) {
			return false;
		}

		$json = base64_decode( strtr( $body, '-_', '+/' ), true );

		if ( ! $json ) {
			return false;
		}

		$data = json_decode( $json, true );

		return is_array( $data ) && isset( $data['t'] ) ? $data : false;
	}


	/**
	 * A new token for a form on a page that was cached too long. The old one
	 * must be ours, and the new one keeps its photo setting.
	 *
	 * @param mixed $token Token the page was served with.
	 * @return string Empty when there is nothing to renew.
	 */
	public static function renew_token( $token ) {
		$old = self::read_token( $token );

		if ( ! $old || time() - (int) $old['t'] <= self::MAX_AGE ) {
			return '';
		}

		return self::mint_token( ! empty( $old['img'] ), self::MIN_AGE );
	}


	private static function client_ip() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';

		return (string) apply_filters( 'bpbtb_form_client_ip', $ip );
	}


	private static function bucket( $suffix, $user_id = 0 ) {
		$who = $user_id ? 'user_' . $user_id : self::client_network();

		return 'bpbtb_fs_' . $suffix . '_' . substr( md5( $who . wp_salt() ), 0, 16 );
	}


	private static function client_network() {
		$ip = self::client_ip();

		if ( false !== strpos( $ip, ':' ) ) {
			$packed = @inet_pton( $ip ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- invalid input just falls back.
			if ( false !== $packed && 16 === strlen( $packed ) ) {
				return bin2hex( substr( $packed, 0, 8 ) ) . '::/64';
			}
		}

		return $ip;
	}


	private static function site_limit() {
		return max( 1, (int) apply_filters( 'bpbtb_form_site_hourly_limit', 30 ) );
	}

	private static function count_links( $text ) {
		$patterns = [
			'#https?://#i',
			'#\[url[\s=\]]#i',
			'#<a\s#i',
			'#\bwww\.[a-z0-9-]+\.[a-z]{2,}#i',
		];

		$total = 0;

		foreach ( $patterns as $pattern ) {
			$total += preg_match_all( $pattern, $text );
		}

		return $total;
	}


	public static function cap( $value, $limit ) {
		$value = (string) $value;

		if ( function_exists( 'mb_substr' ) ) {
			return mb_substr( $value, 0, $limit );
		}

		return substr( $value, 0, $limit );
	}

	/**
	 * Count one use, by user when an ID is given and by network otherwise.
	 *
	 * @param string $name    What is counted.
	 * @param int    $max     Uses allowed in the window.
	 * @param int    $window  Seconds.
	 * @param int    $user_id User ID, 0 for a visitor.
	 * @return bool False when the limit is reached.
	 */
	public static function throttle( $name, $max, $window = HOUR_IN_SECONDS, $user_id = 0 ) {
		$key   = self::bucket( sanitize_key( $name ), $user_id );
		$count = (int) get_transient( $key );

		if ( $count >= (int) $max ) {
			return false;
		}

		set_transient( $key, $count + 1, (int) $window );

		return true;
	}

	public static function check( $request ) {
		$params = $request->get_params();

		if ( apply_filters( 'bpbtb_form_skip_security', false, $request ) ) {
			return true;
		}

		// 1. Honeypot. A person cannot fill a field they cannot see.
		// A form cached before 1.0.8 sends the old name.
		if ( ! empty( $params[ self::HONEYPOT ] ) || ! empty( $params['btb_url'] ) ) {
			return new WP_Error(
				'bpbtb_spam',
				__( 'Your submission looked automated. Please try again.', 'b-testimonials-block' )
			);
		}

		// 2. The signed token, and how long the form was on screen.
		$token = self::read_token( $params['bpbtb_token'] ?? '' );

		if ( ! $token ) {
			return new WP_Error(
				'bpbtb_bad_token',
				__( 'This form has expired. Please refresh the page and try again.', 'b-testimonials-block' )
			);
		}

		$age = time() - (int) $token['t'];

		if ( $age < self::MIN_AGE ) {
			return new WP_Error(
				'bpbtb_too_fast',
				__( 'That was submitted too quickly. Please try again.', 'b-testimonials-block' )
			);
		}

		if ( $age > self::MAX_AGE ) {
			return new WP_Error(
				'bpbtb_stale',
				__( 'This form has expired. Please refresh the page and try again.', 'b-testimonials-block' )
			);
		}

		// 3. Link spam.
		$review = isset( $params['review'] ) ? (string) $params['review'] : '';
		$text   = $review;

		foreach ( array( 'bpbtb_name', 'btb_name', 'name', 'designation', 'company' ) as $field ) {
			if ( isset( $params[ $field ] ) && is_string( $params[ $field ] ) ) {
				$text .= ' ' . $params[ $field ];
			}
		}

		if ( self::count_links( $text ) > self::MAX_LINKS ) {
			return new WP_Error(
				'bpbtb_links',
				__( 'Please remove the links from your review.', 'b-testimonials-block' )
			);
		}
		$rate_key = self::bucket( 'rate' );
		$count    = (int) get_transient( $rate_key );

		if ( $count >= self::RATE_LIMIT ) {
			return new WP_Error(
				'bpbtb_rate_limited',
				__( 'You have already submitted several reviews. Please try again later.', 'b-testimonials-block' )
			);
		}

		// 5. Everyone together. A bot on many addresses passes the check above.
		$site_key   = 'bpbtb_fs_site_rate';
		$site_count = (int) get_transient( $site_key );

		if ( $site_count >= self::site_limit() ) {
			return new WP_Error(
				'bpbtb_rate_limited',
				__( 'We are getting a lot of reviews right now. Please try again in a little while.', 'b-testimonials-block' )
			);
		}

		// 6. The same text twice from the same place.
		$dupe_key = self::bucket( 'dupe' );
		$digest   = md5( strtolower( trim( wp_strip_all_tags( $review ) ) ) );

		if ( $digest === get_transient( $dupe_key ) ) {
			return new WP_Error(
				'bpbtb_duplicate',
				__( 'That review has already been submitted. Thank you.', 'b-testimonials-block' )
			);
		}

		set_transient( $rate_key, $count + 1, HOUR_IN_SECONDS );
		set_transient( $dupe_key, $digest, HOUR_IN_SECONDS );
		set_transient( $site_key, $site_count + 1, HOUR_IN_SECONDS );

		return true;
	}


	/**
	 * Whether an uploaded field holds one file. A field sent as `image[]` holds
	 * arrays instead of strings.
	 *
	 * @param array $file One entry of the uploaded files.
	 * @return bool
	 */
	public static function is_single_file( $file ) {
		return is_string( $file['name'] ?? null ) && is_string( $file['tmp_name'] ?? null );
	}

	/**
	 * Whether the visitor sent a photo through a form that asks for one.
	 */
	public static function has_photo( $request ) {
		$token = self::read_token( $request->get_param( 'bpbtb_token' ) );
		$files = $request->get_file_params();

		return $token && ! empty( $token['img'] ) && ! empty( $files['image']['name'] );
	}

	/**
	 * Whether a PNG has all its parts, up to the closing one.
	 *
	 * @param string $path Path of the PNG.
	 * @return bool
	 */
	private static function is_whole_png( $path ) {
		$data   = (string) file_get_contents( $path );
		$length = strlen( $data );
		$pos    = 8; // After the PNG signature.

		// Each part: 4 bytes length, 4 bytes name, the data, 4 bytes checksum.
		while ( $pos + 12 <= $length ) {
			if ( 'IEND' === substr( $data, $pos + 4, 4 ) ) {
				return true;
			}

			$pos += 12 + max( 0, unpack( 'N', substr( $data, $pos, 4 ) )[1] );
		}

		return false;
	}

	/**
	 * Whether a WebP is as long as its own header says.
	 *
	 * @param string $path Path of the WebP.
	 * @return bool
	 */
	private static function is_whole_webp( $path ) {
		$head = (string) file_get_contents( $path, false, null, 0, 8 );

		return 8 === strlen( $head ) && filesize( $path ) >= 8 + unpack( 'V', substr( $head, 4 ) )[1];
	}

	/**
	 * Whether a JPG has its end mark after the picture data. The small preview
	 * inside a photo has an end mark too, so the parts before it are skipped.
	 *
	 * @param string $path Path of the JPG.
	 * @return bool
	 */
	private static function is_whole_jpeg( $path ) {
		$data   = (string) file_get_contents( $path );
		$length = strlen( $data );
		$pos    = 2; // After the start mark.

		// Each part: 0xFF, 1 byte name, 2 bytes length, the data. 0xDA is the picture.
		while ( $pos + 4 <= $length && "\xFF" === $data[ $pos ] ) {
			if ( "\xDA" === $data[ $pos + 1 ] ) {
				return false !== strpos( $data, "\xFF\xD9", $pos );
			}

			$pos += "\xFF" === $data[ $pos + 1 ] ? 1 : 2 + unpack( 'n', substr( $data, $pos + 2, 2 ) )[1];
		}

		return false;
	}

	/**
	 * Whether a GIF has its end mark after the last picture. Bytes behind the
	 * mark do no harm, so the parts are walked instead of reading the last byte.
	 *
	 * @param string $path Path of the GIF.
	 * @return bool
	 */
	private static function is_whole_gif( $path ) {
		$data   = (string) file_get_contents( $path );
		$length = strlen( $data );

		// The bytes a color table takes, from the flags in front of it.
		$colors = static function ( $flags ) {
			return $flags & 0x80 ? 3 * ( 2 << ( $flags & 7 ) ) : 0;
		};

		if ( $length < 13 ) {
			return false;
		}

		$pos = 13 + $colors( ord( $data[10] ) );

		while ( $pos < $length ) {
			$mark = $data[ $pos ];

			if ( ';' === $mark ) {
				return true;
			}

			if ( '!' === $mark ) {
				$pos += 2; // An extension: mark and label.
			} elseif ( ',' === $mark && $pos + 9 < $length ) {
				$pos += 11 + $colors( ord( $data[ $pos + 9 ] ) ); // A picture: its head, colors and code size.
			} elseif ( "\0" === $mark ) {
				$pos++;
				continue;
			} else {
				return false;
			}

			// The data follows in pieces, each after its own length, up to an empty one.
			while ( $pos < $length && "\0" !== $data[ $pos ] ) {
				$pos += 1 + ord( $data[ $pos ] );
			}

			$pos++;
		}

		return false;
	}

	/**
	 * Whether a photo is complete. A file cut off during the upload still has
	 * a valid size at its start.
	 *
	 * @param string $path Path of the photo.
	 * @param int    $type One of the IMAGETYPE constants.
	 * @return bool
	 */
	private static function is_whole_photo( $path, $type ) {
		switch ( $type ) {
			case IMAGETYPE_PNG:
				return self::is_whole_png( $path );
			case IMAGETYPE_WEBP:
				return self::is_whole_webp( $path );
			case IMAGETYPE_JPEG:
				return self::is_whole_jpeg( $path );
			case IMAGETYPE_GIF:
				return self::is_whole_gif( $path );
		}

		return true;
	}

	/**
	 * What is wrong with a sent photo, in words for the visitor.
	 *
	 * @param array $file One uploaded file.
	 * @return string Empty when the photo can be saved.
	 */
	public static function photo_error( $file ) {
		$error = (int) ( $file['error'] ?? UPLOAD_ERR_OK );

		if ( in_array( $error, [ UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE ], true ) || (int) ( $file['size'] ?? 0 ) > self::MAX_IMAGE_BYTES ) {
			return __( 'The photo is too large. Please choose one up to 2 MB, or send your review without it.', 'b-testimonials-block' );
		}

		if ( UPLOAD_ERR_OK !== $error || empty( $file['tmp_name'] ) ) {
			return __( 'The photo could not be uploaded. Please try again, or send your review without it.', 'b-testimonials-block' );
		}

		$check = wp_check_filetype_and_ext( $file['tmp_name'], (string) $file['name'], self::IMAGE_TYPES );
		$size  = @getimagesize( $file['tmp_name'] ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- an unreadable file is simply refused.

		if ( empty( $check['ext'] ) || empty( $check['type'] ) || ! is_array( $size ) || $size[0] < 1 || $size[1] < 1 ) {
			return __( 'This photo type is not supported. Please choose a JPG, PNG, GIF or WebP image.', 'b-testimonials-block' );
		}

		if ( $size[0] > self::MAX_IMAGE_SIDE || $size[1] > self::MAX_IMAGE_SIDE ) {
			return sprintf(
				/* translators: %d: number of pixels. */
				__( 'The photo is too large. Its width and height can be up to %d pixels.', 'b-testimonials-block' ),
				self::MAX_IMAGE_SIDE
			);
		}

		if ( ! self::is_whole_photo( $file['tmp_name'], $size[2] ) ) {
			return __( 'The photo file is damaged or incomplete. Please choose another one, or send your review without it.', 'b-testimonials-block' );
		}

		return '';
	}
}
