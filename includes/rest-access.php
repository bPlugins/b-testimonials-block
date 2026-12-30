<?php
/**
 * REST access for the testimonial types.
 *
 * The types are not public, but the block editor needs them in REST. These
 * controllers keep the core behaviour and only add one rule: reading a list
 * or a single item needs a user who can edit posts. Visitors who are not
 * logged in get a 401.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_REST_Posts_Controller extends WP_REST_Posts_Controller {
	public function get_items_permissions_check( $request ) {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return bpbtb_rest_login_error();
		}

		return parent::get_items_permissions_check( $request );
	}

	public function get_item_permissions_check( $request ) {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return bpbtb_rest_login_error();
		}

		return parent::get_item_permissions_check( $request );
	}
}

class BPBTB_REST_Terms_Controller extends WP_REST_Terms_Controller {
	public function get_items_permissions_check( $request ) {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return bpbtb_rest_login_error();
		}

		return parent::get_items_permissions_check( $request );
	}

	public function get_item_permissions_check( $request ) {
		if ( ! current_user_can( 'edit_posts' ) ) {
			return bpbtb_rest_login_error();
		}

		return parent::get_item_permissions_check( $request );
	}
}

function bpbtb_rest_login_error() {
	return new WP_Error(
		'rest_forbidden',
		__( 'Sorry, you are not allowed to view this.', 'b-testimonials-block' ),
		[ 'status' => rest_authorization_required_code() ]
	);
}
