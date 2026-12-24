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


function bpbtb_get_fresh_nonces() {
	$response = new WP_REST_Response(
		[
			'form' => wp_create_nonce( bpbtb_form_nonce_action() ),
			'rest' => wp_create_nonce( 'wp_rest' ),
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
	$params = $request->get_params();
	$raw_name = $params['btb_name'] ?? $params['name'] ?? '';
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

		$guard = BPBTB_Form_Security::check( $request );

		if ( is_wp_error( $guard ) ) {
			return new WP_REST_Response(
				[
					'success' => false,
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

	$rating = isset( $params['rating'] ) ? min( 5, max( 1, absint( $params['rating'] ) ) ) : 5;
	update_post_meta( $post_id, 'bpbtb_rating', $rating );

	$bpbtb_limits = class_exists( 'BPBTB_Form_Security' ) ? BPBTB_Form_Security::limits() : [];
	$bpbtb_cap    = static function ( $value, $key ) use ( $bpbtb_limits ) {
		return isset( $bpbtb_limits[ $key ] ) && class_exists( 'BPBTB_Form_Security' )
			? BPBTB_Form_Security::cap( $value, $bpbtb_limits[ $key ] )
			: $value;
	};

	if ( ! empty( $params['designation'] ) ) {
		update_post_meta( $post_id, 'bpbtb_designation', $bpbtb_cap( sanitize_text_field( $params['designation'] ), 'designation' ) );
	}

	if ( ! empty( $params['company'] ) ) {
		update_post_meta( $post_id, 'bpbtb_company', $bpbtb_cap( sanitize_text_field( $params['company'] ), 'company' ) );
	}

	if ( ! empty( $params['email'] ) && is_string( $params['email'] ) ) {
		update_post_meta( $post_id, 'bpbtb_email', $bpbtb_cap( sanitize_email( $params['email'] ), 'email' ) );
	}

	if ( class_exists( 'BPBTB_Form_Security' ) && BPBTB_Form_Security::may_upload( $request ) ) {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$overrides = [
			'test_form' => false,
			'mimes'     => [
				'jpg|jpeg' => 'image/jpeg',
				'png'      => 'image/png',
				'gif'      => 'image/gif',
				'webp'     => 'image/webp',
			],
		];

		$attach_id = media_handle_upload( 'image', $post_id, [], $overrides );
		if ( ! is_wp_error( $attach_id ) ) {
			set_post_thumbnail( $post_id, $attach_id );
		}
	}
	do_action( 'bpbtb_testimonial_submitted', $post_id );

	return new WP_REST_Response(
		[
			'success' => true,
			'message' => __( 'Thank you! Your testimonial has been submitted and is awaiting review.', 'b-testimonials-block' ),
		],
		200
	);
}

function bpbtb_print_form_endpoint() {
	wp_print_inline_script_tag( 'window.bpbtbFormEndpoint = ' . wp_json_encode( rest_url( 'bptmb/v1/submit' ), JSON_HEX_TAG ) . ';' );
}
