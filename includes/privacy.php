<?php
/**
 * Privacy tools for testimonials sent through the Testimonial Form block.
 *
 * Plugs the form's stored details into Tools > Export Personal Data and
 * Tools > Erase Personal Data, matched by the email the visitor gave, and
 * adds suggested text to the privacy policy guide.
 *
 * @package b-testimonials-block
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Privacy {

	const PER_PAGE = 50;

	public static function init() {
		add_action( 'admin_init', [ __CLASS__, 'policy_text' ] );
		add_filter( 'wp_privacy_personal_data_exporters', [ __CLASS__, 'register_exporter' ] );
		add_filter( 'wp_privacy_personal_data_erasers', [ __CLASS__, 'register_eraser' ] );
	}

	public static function policy_text() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}

		$text = '<p>' . esc_html__( 'When you send a testimonial through our form, we store the name, email address, job title, company, rating, review text and photo you enter. Your email address is never shown on the site. The testimonial is published only after we approve it.', 'b-testimonials-block' ) . '</p>'
			. '<p>' . esc_html__( 'You can ask us for a copy of this data or ask us to erase it. Erasing removes your name, email address, job title, company and photo; the review text stays without your name.', 'b-testimonials-block' ) . '</p>';

		wp_add_privacy_policy_content( __( 'Testimonials Block', 'b-testimonials-block' ), wp_kses_post( $text ) );
	}

	public static function register_exporter( $exporters ) {
		$exporters['b-testimonials-block'] = [
			'exporter_friendly_name' => __( 'Testimonials', 'b-testimonials-block' ),
			'callback'               => [ __CLASS__, 'export' ],
		];
		return $exporters;
	}

	public static function register_eraser( $erasers ) {
		$erasers['b-testimonials-block'] = [
			'eraser_friendly_name' => __( 'Testimonials', 'b-testimonials-block' ),
			'callback'             => [ __CLASS__, 'erase' ],
		];
		return $erasers;
	}

	/**
	 * Testimonials sent with this email, in any status.
	 *
	 * @param string $email Email address.
	 * @param int    $page  Page number, from 1.
	 * @return int[]
	 */
	private static function find( $email, $page ) {
		$email = sanitize_email( $email );
		if ( '' === $email ) {
			return [];
		}

		return get_posts(
			[
				'post_type'        => 'testimonial',
				'post_status'      => [ 'publish', 'pending', 'draft', 'private', 'future', 'trash' ],
				'meta_key'         => 'bpbtb_email', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_query_meta_key
				'meta_value'       => $email, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_query_meta_value
				'posts_per_page'   => self::PER_PAGE,
				'paged'            => max( 1, (int) $page ),
				'orderby'          => 'ID',
				'order'            => 'ASC',
				'fields'           => 'ids',
			]
		);
	}

	public static function export( $email, $page = 1 ) {
		$ids  = self::find( $email, $page );
		$data = [];

		foreach ( $ids as $id ) {
			$fields = [
				__( 'Name', 'b-testimonials-block' )      => get_the_title( $id ),
				__( 'Email', 'b-testimonials-block' )     => get_post_meta( $id, 'bpbtb_email', true ),
				__( 'Job title', 'b-testimonials-block' ) => get_post_meta( $id, 'bpbtb_designation', true ),
				__( 'Company', 'b-testimonials-block' )   => get_post_meta( $id, 'bpbtb_company', true ),
				__( 'Rating', 'b-testimonials-block' )    => get_post_meta( $id, 'bpbtb_rating', true ),
				__( 'Review', 'b-testimonials-block' )    => get_post_field( 'post_content', $id ),
				__( 'Photo', 'b-testimonials-block' )     => (string) get_the_post_thumbnail_url( $id, 'full' ),
				__( 'Sent on', 'b-testimonials-block' )   => get_the_date( 'Y-m-d H:i', $id ),
				__( 'Status', 'b-testimonials-block' )    => get_post_status( $id ),
			];

			$item = [];
			foreach ( $fields as $name => $value ) {
				if ( '' !== (string) $value ) {
					$item[] = [
						'name'  => $name,
						'value' => (string) $value,
					];
				}
			}

			$data[] = [
				'group_id'    => 'bpbtb-testimonials',
				'group_label' => __( 'Testimonials', 'b-testimonials-block' ),
				'item_id'     => 'bpbtb-testimonial-' . $id,
				'data'        => $item,
			];
		}

		return [
			'data' => $data,
			'done' => count( $ids ) < self::PER_PAGE,
		];
	}

	/**
	 * Removes what identifies the sender and keeps the review text, the same
	 * way WordPress erases comments. Matched posts lose their email, so the
	 * next batch is always page 1.
	 */
	public static function erase( $email, $page = 1 ) {
		$ids     = self::find( $email, 1 );
		$removed = false;

		foreach ( $ids as $id ) {
			$photo = (int) get_post_thumbnail_id( $id );
			if ( $photo && (int) wp_get_post_parent_id( $photo ) === (int) $id ) {
				wp_delete_attachment( $photo, true );
			}
			delete_post_thumbnail( $id );

			delete_post_meta( $id, 'bpbtb_email' );
			delete_post_meta( $id, 'bpbtb_designation' );
			delete_post_meta( $id, 'bpbtb_company' );

			wp_update_post(
				wp_slash(
					[
						'ID'         => $id,
						'post_title' => __( 'Anonymous', 'b-testimonials-block' ),
						'post_name'  => 'testimonial-' . $id,
					]
				)
			);
			// WordPress keeps the old slug for redirects.
			delete_post_meta( $id, '_wp_old_slug' );

			$removed = true;
		}

		return [
			'items_removed'  => $removed,
			'items_retained' => false,
			'messages'       => $removed ? [ __( 'Testimonials: the review text was kept without the sender\'s name.', 'b-testimonials-block' ) ] : [],
			'done'           => count( $ids ) < self::PER_PAGE,
		];
	}
}
BPBTB_Privacy::init();
