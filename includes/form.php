<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}


function bpbtb_register_form_route() {
	register_rest_route(
		'bptmb/v1',
		'/submit',
		[
			'methods'             => 'POST',
			'callback'            => 'bpbtb_handle_form_submit',
			'permission_callback' => 'bpbtb_form_permission',
		]
	);
}
add_action( 'rest_api_init', 'bpbtb_register_form_route' );


function bpbtb_register_nonce_route() {
	register_rest_route(
		'bptmb/v1',
		'/nonces',
		[
			'methods'             => 'GET',
			'callback'            => 'bpbtb_get_fresh_nonces',
			'permission_callback' => '__return_true',
		]
	);
}
add_action( 'rest_api_init', 'bpbtb_register_nonce_route' );


function bpbtb_get_fresh_nonces( $request ) {
	$response = new WP_REST_Response(
		[
			'form'  => wp_create_nonce( bpbtb_form_nonce_action() ),
			'rest'  => wp_create_nonce( 'wp_rest' ),
			'token' => BPBTB_Form_Security::renew_token( $request->get_param( 'token' ) ),
		]
	);
	$response->header( 'Cache-Control', 'no-store, max-age=0' );

	return $response;
}


function bpbtb_form_nonce_action() {
	return 'bpbtb_testimonial_submit';
}

function bpbtb_request_has_valid_nonce( $request, $actions ) {
	$nonce  = $request->get_param( 'nonce' );
	$nonces = array_filter(
		[
			is_string( $nonce ) ? sanitize_text_field( wp_unslash( $nonce ) ) : '',
			sanitize_text_field( wp_unslash( (string) $request->get_header( 'x_wp_nonce' ) ) ),
		]
	);

	foreach ( $nonces as $nonce ) {
		foreach ( $actions as $action ) {
			if ( wp_verify_nonce( $nonce, $action ) ) {
				return true;
			}
		}
	}

	return false;
}

function bpbtb_form_permission( $request ) {
	if ( bpbtb_request_has_valid_nonce( $request, [ bpbtb_form_nonce_action(), 'wp_rest' ] ) ) {
		return true;
	}

	return new WP_Error(
		'bpbtb_invalid_nonce',
		__( 'Security check failed. Please refresh the page and try again.', 'b-testimonials-block' ),
		[ 'status' => 403 ]
	);
}

function bpbtb_handle_form_submit( $request ) {
	$params     = $request->get_params();
	$has_photo  = false;
	$photo_lost = false;
	$message    = __( 'Thank you! Your testimonial has been submitted and is awaiting review.', 'b-testimonials-block' );
	$raw_name = $params['bpbtb_name'] ?? $params['btb_name'] ?? $params['name'] ?? '';
	$name   = sanitize_text_field( $raw_name );
	$review = isset( $params['review'] ) ? sanitize_textarea_field( $params['review'] ) : '';

	if ( '' === $name || '' === $review ) {
		return new WP_REST_Response(
			[
				'success' => false,
				'message' => __( 'Please provide your name and a review.', 'b-testimonials-block' ),
			],
			400
		);
	}
	if ( class_exists( 'BPBTB_Form_Security' ) ) {
		$files = $request->get_file_params();

		if ( isset( $files['image'] ) && ! BPBTB_Form_Security::is_single_file( $files['image'] ) ) {
			return new WP_REST_Response(
				[
					'success' => false,
					'message' => __( 'Please choose one photo.', 'b-testimonials-block' ),
				],
				400
			);
		}

		// Before check(), which counts the attempt and remembers the text.
		$has_photo   = BPBTB_Form_Security::has_photo( $request );
		$photo_error = $has_photo ? BPBTB_Form_Security::prepare_photo( $files['image'] ) : '';

		if ( $photo_error ) {
			return new WP_REST_Response(
				[
					'success' => false,
					'code'    => 'bpbtb_photo',
					'message' => $photo_error,
				],
				400
			);
		}

		$guard = BPBTB_Form_Security::check( $request );

		if ( is_wp_error( $guard ) ) {
			return new WP_REST_Response(
				[
					'success' => false,
					'code'    => $guard->get_error_code(),
					'message' => $guard->get_error_message(),
				],
				'bpbtb_rate_limited' === $guard->get_error_code() ? 429 : 400
			);
		}

		$limits = BPBTB_Form_Security::limits();
		$name   = BPBTB_Form_Security::cap( $name, $limits['name'] );
		$review = BPBTB_Form_Security::cap( $review, $limits['review'] );
	}
	$post_id = wp_insert_post(
		wp_slash(
			[
				'post_type'    => 'testimonial',
				'post_status'  => 'pending',
				'post_title'   => $name,
				'post_content' => $review,
			]
		),
		true
	);

	if ( is_wp_error( $post_id ) ) {
		return new WP_REST_Response(
			[
				'success' => false,
				'message' => __( 'Could not save your testimonial. Please try again later.', 'b-testimonials-block' ),
			],
			500
		);
	}

	$rating = isset( $params['rating'] ) && is_scalar( $params['rating'] ) ? min( 5, max( 1, absint( $params['rating'] ) ) ) : 0;
	update_post_meta( $post_id, 'bpbtb_rating', $rating );

	$bpbtb_limits = class_exists( 'BPBTB_Form_Security' ) ? BPBTB_Form_Security::limits() : [];
	$bpbtb_cap    = static function ( $value, $key ) use ( $bpbtb_limits ) {
		return isset( $bpbtb_limits[ $key ] ) && class_exists( 'BPBTB_Form_Security' )
			? BPBTB_Form_Security::cap( $value, $bpbtb_limits[ $key ] )
			: $value;
	};

	if ( ! empty( $params['designation'] ) ) {
		update_post_meta( $post_id, 'bpbtb_designation', wp_slash( $bpbtb_cap( sanitize_text_field( $params['designation'] ), 'designation' ) ) );
	}

	if ( ! empty( $params['company'] ) ) {
		update_post_meta( $post_id, 'bpbtb_company', wp_slash( $bpbtb_cap( sanitize_text_field( $params['company'] ), 'company' ) ) );
	}

	if ( ! empty( $params['email'] ) && is_string( $params['email'] ) ) {
		update_post_meta( $post_id, 'bpbtb_email', $bpbtb_cap( sanitize_email( $params['email'] ), 'email' ) );
	}

	if ( $has_photo ) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$overrides = [
			'test_form' => false,
			'mimes'     => BPBTB_Form_Security::IMAGE_TYPES,
		];

		$attach_id = media_handle_upload( 'image', $post_id, [], $overrides );
		if ( is_wp_error( $attach_id ) ) {
			$photo_lost = true;
			$message    = __( 'Thank you! Your testimonial has been submitted, but the photo could not be saved.', 'b-testimonials-block' );
		} else {
			set_post_thumbnail( $post_id, $attach_id );
			update_post_meta( $attach_id, '_bpbtb_form_photo', 1 );
		}
	}
	do_action( 'bpbtb_testimonial_submitted', $post_id );

	return new WP_REST_Response(
		[
			'success'   => true,
			'photoLost' => $photo_lost,
			'message'   => $message,
		],
		200
	);
}

/**
 * Whether an image is used by anything other than the given testimonial.
 *
 * @param int $photo_id Attachment ID.
 * @param int $post_id  Testimonial ID.
 * @return bool
 */
function bpbtb_photo_used_elsewhere( $photo_id, $post_id ) {
	global $wpdb;

	$photo_id = (int) $photo_id;
	$stem     = pathinfo( (string) get_post_meta( $photo_id, '_wp_attached_file', true ), PATHINFO_FILENAME );
	$stem     = preg_replace( '/-scaled$/', '', $stem );

	if ( '' === $stem || in_array( $photo_id, [ (int) get_option( 'site_icon' ), (int) get_option( 'site_logo' ) ], true ) ) {
		return true;
	}

	// The file name finds every size of the image. The ID is saved alone, in a list, or in a serialized array.
	$file    = '%' . $wpdb->esc_like( $stem ) . '%';
	$text    = '%"' . $photo_id . '"%';
	$integer = '%i:' . $photo_id . ';%';
	$list    = '%,' . $photo_id . ',%';

	// phpcs:disable WordPress.DB.DirectDatabaseQuery -- runs once, when a testimonial with a form photo is deleted.
	$used = $wpdb->get_var(
		$wpdb->prepare(
			"SELECT post_id FROM {$wpdb->postmeta} WHERE post_id NOT IN ( %d, %d ) AND meta_key NOT IN ( '_wp_attached_file', '_wp_attachment_metadata' ) AND ( meta_value LIKE %s OR meta_value LIKE %s OR meta_value LIKE %s OR CONCAT( ',', meta_value, ',' ) LIKE %s ) LIMIT 1",
			$photo_id,
			$post_id,
			$file,
			$text,
			$integer,
			$list
		)
	);

	$used = $used ?: $wpdb->get_var(
		$wpdb->prepare(
			"SELECT term_id FROM {$wpdb->termmeta} WHERE meta_value LIKE %s OR meta_value LIKE %s OR meta_value LIKE %s OR CONCAT( ',', meta_value, ',' ) LIKE %s LIMIT 1",
			$file,
			$text,
			$integer,
			$list
		)
	);

	$used = $used ?: $wpdb->get_var(
		$wpdb->prepare(
			"SELECT user_id FROM {$wpdb->usermeta} WHERE meta_value LIKE %s OR meta_value = %s LIMIT 1",
			$file,
			(string) $photo_id
		)
	);

	// Widgets, theme settings (logo, header, background) and other plugins' settings.
	$used = $used ?: $wpdb->get_var(
		$wpdb->prepare(
			"SELECT option_id FROM {$wpdb->options} WHERE option_name NOT LIKE %s AND ( option_value LIKE %s OR ( ( option_name LIKE %s OR option_name LIKE %s ) AND ( option_value LIKE %s OR option_value LIKE %s ) ) ) LIMIT 1",
			'%' . $wpdb->esc_like( '_transient_' ) . '%',
			$file,
			$wpdb->esc_like( 'widget_' ) . '%',
			$wpdb->esc_like( 'theme_mods_' ) . '%',
			$text,
			$integer
		)
	);

	// A gallery shortcode holds only the IDs.
	$used = $used ?: $wpdb->get_var(
		$wpdb->prepare(
			"SELECT ID FROM {$wpdb->posts} WHERE ID NOT IN ( %d, %d ) AND post_parent <> %d AND ( post_content LIKE %s OR post_content LIKE %s ) LIMIT 1",
			$photo_id,
			$post_id,
			$post_id,
			$file,
			'%[gallery%' . $photo_id . '%'
		)
	);
	// phpcs:enable

	return (bool) $used;
}

/**
 * Permanently deleting a testimonial sent through the form also deletes the
 * photo sent with it, unless the site uses that photo somewhere else.
 *
 * @param int $post_id Post ID.
 */
function bpbtb_delete_form_photo( $post_id ) {
	if ( 'testimonial' !== get_post_type( $post_id ) ) {
		return;
	}

	$photo_id = (int) get_post_thumbnail_id( $post_id );

	if ( $photo_id
		&& get_post_meta( $photo_id, '_bpbtb_form_photo', true )
		&& (int) wp_get_post_parent_id( $photo_id ) === (int) $post_id
		&& ! bpbtb_photo_used_elsewhere( $photo_id, $post_id )
	) {
		wp_delete_attachment( $photo_id, true );
	}
}
add_action( 'before_delete_post', 'bpbtb_delete_form_photo' );

function bpbtb_print_form_endpoint() {
	wp_print_inline_script_tag( 'window.bpbtbFormEndpoint = ' . wp_json_encode( rest_url( 'bptmb/v1/submit' ), JSON_HEX_TAG ) . ';' );
}
