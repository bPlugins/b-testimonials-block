<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Takes the hidden data out of a photo, such as the place, the time and the
 * camera. Works on the parts of the file, so the picture itself keeps its
 * quality. Only the parts that draw the picture are copied.
 */
class BPBTB_Photo_Cleaner {

	const PNG_PARTS  = [ 'IHDR', 'PLTE', 'IDAT', 'IEND', 'tRNS', 'cHRM', 'gAMA', 'iCCP', 'sBIT', 'sRGB', 'cICP', 'mDCV', 'cLLI', 'bKGD', 'hIST', 'pHYs', 'sPLT', 'acTL', 'fcTL', 'fdAT' ];
	const WEBP_PARTS = [ 'VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP' ];
	const GIF_LOOPS  = [ 'NETSCAPE2.0', 'ANIMEXTS1.0' ];

	/**
	 * The photo without its hidden data.
	 *
	 * @param string $data The file.
	 * @param int    $type One of the IMAGETYPE constants.
	 * @return string Empty when the photo is cut off or damaged.
	 */
	public static function clean( $data, $type ) {
		switch ( $type ) {
			case IMAGETYPE_JPEG:
				return self::clean_jpeg( $data );
			case IMAGETYPE_PNG:
				return self::clean_png( $data );
			case IMAGETYPE_WEBP:
				return self::clean_webp( $data );
			case IMAGETYPE_GIF:
				return self::clean_gif( $data );
		}

		return '';
	}

	/**
	 * Exif data that says only which side of the photo is up. Without it a
	 * photo from a phone would lie on its side.
	 *
	 * @param string $exif The Exif data of the photo.
	 * @return string Empty when the photo is upright already.
	 */
	private static function orientation( $exif ) {
		$exif = 0 === strpos( $exif, "Exif\0\0" ) ? substr( $exif, 6 ) : $exif;
		$big  = 0 === strpos( $exif, 'MM' );

		if ( strlen( $exif ) < 14 || ( ! $big && 0 !== strpos( $exif, 'II' ) ) ) {
			return '';
		}

		$short = $big ? 'n' : 'v';
		$pos   = unpack( $big ? 'N' : 'V', $exif, 4 )[1];

		if ( $pos < 8 || $pos + 2 > strlen( $exif ) ) {
			return '';
		}

		$count = unpack( $short, $exif, $pos )[1];

		// Each entry takes 12 bytes: name, type, count and value.
		for ( $pos += 2; $count > 0 && $pos + 12 <= strlen( $exif ); $count--, $pos += 12 ) {
			if ( 0x0112 === unpack( $short, $exif, $pos )[1] ) {
				$side = unpack( $short, $exif, $pos + 8 )[1];

				return $side > 1 && $side < 9
					? "MM\0\x2A" . pack( 'NnnnNnnN', 8, 1, 0x0112, 3, 1, $side, 0, 0 )
					: '';
			}
		}

		return '';
	}

	/**
	 * The parts before the picture are walked by their length. The small
	 * preview inside a photo has an end mark too, and must not be taken for the
	 * end of the photo. Bytes behind the end can hold more photos, and are left out.
	 *
	 * @param string $data The JPG.
	 * @return string
	 */
	private static function clean_jpeg( $data ) {
		$length  = strlen( $data );
		$clean   = "\xFF\xD8";
		$pos     = 2;
		$turned  = false;
		$picture = false;

		while ( $pos + 2 <= $length && "\xFF" === $data[ $pos ] ) {
			$mark = $data[ $pos + 1 ];

			if ( "\xFF" === $mark ) {
				$pos++;
				continue;
			}

			if ( "\xD9" === $mark ) {
				return $picture ? $clean . "\xFF\xD9" : '';
			}

			$size = $pos + 4 <= $length ? unpack( 'n', $data, $pos + 2 )[1] : 0;

			if ( $size < 2 || $pos + 2 + $size > $length ) {
				return '';
			}

			$part = substr( $data, $pos, 2 + $size );
			$body = substr( $part, 4 );
			$pos += 2 + $size;

			if ( "\xE1" === $mark && ! $turned && 0 === strpos( $body, "Exif\0\0" ) ) {
				$exif   = self::orientation( $body );
				$turned = '' !== $exif;
				$clean .= $turned ? "\xFF\xE1" . pack( 'n', 8 + strlen( $exif ) ) . "Exif\0\0" . $exif : '';
			} elseif ( self::keeps_jpeg_part( $mark, $body ) ) {
				$clean .= $part;
			}

			if ( "\xDA" === $mark ) {
				$picture = true;

				// The picture data runs up to the next mark. 0xFF00 and 0xFFD0 to 0xFFD7 belong to it.
				if ( ! preg_match( '/\xFF[^\x00\xD0-\xD7\xFF]/', $data, $next, PREG_OFFSET_CAPTURE, $pos ) ) {
					return '';
				}

				$clean .= substr( $data, $pos, $next[0][1] - $pos );
				$pos    = $next[0][1];
			}
		}

		return '';
	}

	/**
	 * Notes and the data of cameras and programs go. Of those, only what the
	 * colors need stays.
	 *
	 * @param string $mark Name of the part.
	 * @param string $body Its data.
	 * @return bool
	 */
	private static function keeps_jpeg_part( $mark, $body ) {
		switch ( $mark ) {
			case "\xE0":
				return 0 === strpos( $body, "JFIF\0" );
			case "\xE2":
				return 0 === strpos( $body, "ICC_PROFILE\0" );
			case "\xEE":
				return 0 === strpos( $body, 'Adobe' );
		}

		return "\xFE" !== $mark && ( $mark < "\xE0" || $mark > "\xEF" );
	}

	/**
	 * Each part: 4 bytes length, 4 bytes name, the data, 4 bytes checksum.
	 *
	 * @param string $data The PNG.
	 * @return string
	 */
	private static function clean_png( $data ) {
		$length = strlen( $data );
		$clean  = substr( $data, 0, 8 );
		$pos    = 8;

		while ( $pos + 12 <= $length ) {
			$size = unpack( 'N', $data, $pos )[1];
			$name = substr( $data, $pos + 4, 4 );

			if ( $pos + 12 + $size > $length ) {
				return '';
			}

			if ( 'eXIf' === $name ) {
				$exif   = self::orientation( substr( $data, $pos + 8, $size ) );
				$clean .= '' !== $exif ? pack( 'N', strlen( $exif ) ) . $name . $exif . pack( 'N', crc32( $name . $exif ) ) : '';
			} elseif ( in_array( $name, self::PNG_PARTS, true ) ) {
				$clean .= substr( $data, $pos, 12 + $size );
			}

			if ( 'IEND' === $name ) {
				return $clean;
			}

			$pos += 12 + $size;
		}

		return '';
	}

	/**
	 * Each part: 4 bytes name, 4 bytes length, the data, filled up to an even length.
	 *
	 * @param string $data The WebP.
	 * @return string
	 */
	private static function clean_webp( $data ) {
		$end   = strlen( $data ) < 12 ? 0 : 8 + unpack( 'V', $data, 4 )[1];
		$parts = '';
		$flags = null; // Where the flags are in $parts.
		$pos   = 12;

		if ( $end < 20 || $end > strlen( $data ) ) {
			return '';
		}

		while ( $pos + 8 <= $end ) {
			$name = substr( $data, $pos, 4 );
			$size = unpack( 'V', $data, $pos + 4 )[1];
			$body = substr( $data, $pos + 8, $size );

			if ( $pos + 8 + $size > $end ) {
				return '';
			}

			$pos += 8 + $size + $size % 2;

			if ( 'EXIF' === $name ) {
				$body = self::orientation( $body );
			}

			if ( 'EXIF' === $name ? '' === $body : ! in_array( $name, self::WEBP_PARTS, true ) ) {
				continue;
			}

			if ( 'VP8X' === $name && '' !== $body ) {
				$flags   = strlen( $parts ) + 8;
				$body[0] = chr( ord( $body[0] ) & ~0x0C ); // No Exif, no XMP.
			} elseif ( 'EXIF' === $name && null !== $flags ) {
				$parts[ $flags ] = chr( ord( $parts[ $flags ] ) | 0x08 );
			}

			$parts .= $name . pack( 'V', strlen( $body ) ) . $body . ( strlen( $body ) % 2 ? "\0" : '' );
		}

		return 'RIFF' . pack( 'V', 4 + strlen( $parts ) ) . 'WEBP' . $parts;
	}

	/**
	 * Notes and the data of programs go, the timing and the loop of an
	 * animation stay.
	 *
	 * @param string $data The GIF.
	 * @return string
	 */
	private static function clean_gif( $data ) {
		$length = strlen( $data );

		// The bytes a color table takes, from the flags in front of it.
		$colors = static function ( $flags ) {
			return $flags & 0x80 ? 3 * ( 2 << ( $flags & 7 ) ) : 0;
		};

		if ( $length < 13 ) {
			return '';
		}

		$pos   = 13 + $colors( ord( $data[10] ) );
		$clean = substr( $data, 0, $pos );

		while ( $pos < $length ) {
			$start = $pos;
			$mark  = $data[ $pos ];
			$keep  = true;

			if ( ';' === $mark ) {
				return $clean . ';';
			}

			if ( '!' === $mark ) {
				$label = substr( $data, $pos + 1, 1 );
				$keep  = "\xF9" === $label || ( "\xFF" === $label && in_array( substr( $data, $pos + 3, 11 ), self::GIF_LOOPS, true ) );
				$pos  += 2; // An extension: mark and label.
			} elseif ( ',' === $mark && $pos + 9 < $length ) {
				$pos += 11 + $colors( ord( $data[ $pos + 9 ] ) ); // A picture: its head, colors and code size.
			} elseif ( "\0" === $mark ) {
				$pos++;
				continue;
			} else {
				return '';
			}

			// The data follows in pieces, each after its own length, up to an empty one.
			while ( $pos < $length && "\0" !== $data[ $pos ] ) {
				$pos += 1 + ord( $data[ $pos ] );
			}

			$pos++;
			$clean .= $keep ? substr( $data, $start, $pos - $start ) : '';
		}

		return '';
	}
}
