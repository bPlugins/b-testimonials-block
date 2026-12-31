<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound



if ( function_exists( 'bpbtb_prepare_block_items' ) ) {
	$attributes = bpbtb_prepare_block_items( $attributes );
}

$btb_c_id    = $attributes['cId'] ?? '';
$btb_classes = bpbtb_block_classes( $attributes, 'wp-block-bptmb-testimonials-floating-bubble' );
?>

<div class="<?php echo esc_attr( $btb_classes ); ?>" id="<?php echo esc_attr( bpbtb_block_id( $btb_c_id ) ); ?>" data-attributes="<?php echo esc_attr( bpbtb_block_json( $attributes ) ); ?>"></div>
