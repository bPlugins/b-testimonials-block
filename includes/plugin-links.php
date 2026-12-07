<?php
/**
 * Plugins screen links, the same as the Video Player Block row.
 * Action links: a bold orange "Dashboard!" last.
 * Row meta: Support, Rate. Only links that point to a live page are added.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_filter( 'plugin_action_links_' . plugin_basename( dirname( __DIR__ ) . '/b-testimonials-block.php' ), function ( $links ) {
	if ( ! current_user_can( 'manage_options' ) ) {
		return $links;
	}

	$links['bpbtb-dashboard'] = sprintf(
		'<a href="%s" target="_blank" rel="noopener" style="font-weight:700;color:#f18500;">%s</a>',
		esc_url( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-dashboard' ) ),
		esc_html__( 'Dashboard!', 'b-testimonials-block' )
	);

	return $links;
}, 30 );

add_filter( 'plugin_row_meta', function ( $meta, $file ) {
	if ( plugin_basename( dirname( __DIR__ ) . '/b-testimonials-block.php' ) !== $file ) {
		return $meta;
	}

	$link = function ( $url, $label ) {
		return sprintf( '<a href="%s" target="_blank" rel="noopener noreferrer">%s</a>', esc_url( $url ), esc_html( $label ) );
	};

	$meta[] = $link( 'https://wordpress.org/support/plugin/b-testimonials-block/', __( 'Support', 'b-testimonials-block' ) );
	$meta[] = $link( 'https://wordpress.org/support/plugin/b-testimonials-block/reviews/#new-post', __( 'Rate this plugin', 'b-testimonials-block' ) );

	return $meta;
}, 10, 2 );
