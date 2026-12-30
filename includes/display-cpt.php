<?php


if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function bpbtb_register_display_cpt() {
	$labels = [
		'name'               => __( 'Testimonials Block', 'b-testimonials-block' ),
		'singular_name'      => __( 'Testimonials Block', 'b-testimonials-block' ),
		'add_new'            => __( 'Add New', 'b-testimonials-block' ),
		'add_new_item'       => __( 'Add New Testimonials Block', 'b-testimonials-block' ),
		'edit_item'          => __( 'Edit Testimonials Block', 'b-testimonials-block' ),
		'new_item'           => __( 'New Testimonials Block', 'b-testimonials-block' ),
		'view_item'          => __( 'View Testimonials Block', 'b-testimonials-block' ),
		'view_items'         => __( 'View Testimonials Block', 'b-testimonials-block' ),
		'search_items'       => __( 'Search Testimonials Block', 'b-testimonials-block' ),
		'not_found'          => __( 'No Testimonials Block found.', 'b-testimonials-block' ),
		'not_found_in_trash' => __( 'No Testimonials Block found in Trash.', 'b-testimonials-block' ),
		'all_items'          => __( 'Shortcode', 'b-testimonials-block' ),
		'menu_name'          => __( 'Shortcode', 'b-testimonials-block' ),
	];

	// Old name without the prefix. Saved layouts use it, so it cannot be renamed.
	register_post_type(
		'testimonials-block',
		[
			'label'                 => __( 'Testimonials Block', 'b-testimonials-block' ),
			'labels'                => $labels,
			'show_in_rest'          => true,
			'rest_controller_class' => 'BPBTB_REST_Posts_Controller',
			'public'                => false,
			'show_ui'               => true,
			'show_in_menu'          => 'edit.php?post_type=testimonial',
			'publicly_queryable'    => false,
			'exclude_from_search'   => true,
			'show_in_nav_menus'     => false,
			'has_archive'           => false,
			'rewrite'               => false,
			'query_var'             => false,
			'supports'              => [ 'title', 'editor' ],
			'template'              => [ [ 'bptmb/b-testimonials' ] ],
		]
	);
}
add_action( 'init', 'bpbtb_register_display_cpt' );

require_once __DIR__ . '/display-block-editor.php';

function bpbtb_display_shortcode( $atts ) {
	$atts = shortcode_atts( [ 'id' => 0 ], $atts, 'testimonials_block' );

	$post_id = absint( $atts['id'] );
	if ( ! $post_id ) {
		return '';
	}

	$post = get_post( $post_id );
	if ( ! $post || 'testimonials-block' !== $post->post_type ) {
		return '';
	}

	if ( post_password_required( $post ) ) {
		return get_the_password_form( $post );
	}

	switch ( $post->post_status ) {
		case 'publish':
			return bpbtb_display_content( $post );

		case 'private':
			return current_user_can( 'read_private_posts' ) ? bpbtb_display_content( $post ) : '';

		case 'draft':
		case 'pending':
		case 'future':
			return current_user_can( 'edit_post', $post_id ) ? bpbtb_display_content( $post ) : '';

		default:
			return '';
	}
}
add_shortcode( 'bpbtb_testimonials_block', 'bpbtb_display_shortcode' );
// Kept for posts made before 1.0.7. New content uses [bpbtb_testimonials_block].
// Skipped when another plugin has already taken the tag.
if ( ! shortcode_exists( 'testimonials_block' ) ) {
	add_shortcode( 'testimonials_block', 'bpbtb_display_shortcode' );
}

function bpbtb_display_content( $post ) {
	$blocks = parse_blocks( $post->post_content );

	if ( empty( $blocks[0]['blockName'] ) || 'bptmb/b-testimonials' !== $blocks[0]['blockName'] ) {
		return '';
	}

	return render_block( $blocks[0] );
}

function bpbtb_display_columns( $cols ) {
	$new = [];
	foreach ( $cols as $key => $label ) {
		if ( 'date' === $key ) {
			$new['bpbtb_shortcode'] = __( 'Block Shortcode', 'b-testimonials-block' );
		}
		$new[ $key ] = $label;
	}
	return $new;
}
add_filter( 'manage_testimonials-block_posts_columns', 'bpbtb_display_columns' );

function bpbtb_display_column_content( $col, $post_id ) {
	if ( 'bpbtb_shortcode' !== $col ) {
		return;
	}

	$shortcode = '[bpbtb_testimonials_block id=' . absint( $post_id ) . ']';
	?>
	<div class="bpbtb-admin-shortcode" id="bpbtb-admin-shortcode-<?php echo esc_attr( $post_id ); ?>">
		<input
			type="text"
			readonly="readonly"
			value="<?php echo esc_attr( $shortcode ); ?>"
			onclick="bpbtbCopyShortcode(<?php echo (int) $post_id; ?>)"
		/>
		<span class="bpbtb-tooltip"><?php esc_html_e( 'Copy To Clipboard', 'b-testimonials-block' ); ?></span>
	</div>
	<?php
}
add_action( 'manage_testimonials-block_posts_custom_column', 'bpbtb_display_column_content', 10, 2 );

function bpbtb_display_admin_enqueue( $hook ) {
	global $typenow;

	if ( 'testimonials-block' !== $typenow ) {
		return;
	}

	$asset_file = plugin_dir_path( __DIR__ ) . 'build/admin/post.asset.php';
	$asset      = file_exists( $asset_file ) ? require $asset_file : [ 'dependencies' => [ 'wp-i18n' ], 'version' => BPBTB_PLUGIN_VERSION ];

	wp_enqueue_script(
		'bpbtb-admin-post',
		plugin_dir_url( __DIR__ ) . 'build/admin/post.js',
		$asset['dependencies'],
		$asset['version'],
		true
	);
	wp_set_script_translations( 'bpbtb-admin-post', 'b-testimonials-block', plugin_dir_path( __DIR__ ) . 'languages' );

	wp_enqueue_style(
		'bpbtb-admin-post',
		plugin_dir_url( __DIR__ ) . 'build/admin/post.css',
		[],
		$asset['version']
	);
}
add_action( 'admin_enqueue_scripts', 'bpbtb_display_admin_enqueue' );
