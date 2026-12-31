<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/rest-access.php';

function bpbtb_sanitize_rating( $value ) {
	if ( ! is_numeric( $value ) ) {
		return 0.0;
	}

	return round( min( 5, max( 0, (float) $value ) ), 1 );
}

/**
 * The rating of a testimonial. A saved 0 means the review came without one.
 * Testimonials with nothing saved keep the 5 they always had.
 *
 * @param int $post_id Testimonial ID.
 * @return float
 */
function bpbtb_get_rating( $post_id ) {
	$rating = get_post_meta( $post_id, 'bpbtb_rating', true );

	return is_numeric( $rating ) ? bpbtb_sanitize_rating( $rating ) : 5.0;
}

function bpbtb_register_testimonial_cpt() {
	$labels = [
		'name'               => __( 'Testimonials', 'b-testimonials-block' ),
		'singular_name'      => __( 'Testimonial', 'b-testimonials-block' ),
		'add_new'            => __( 'Add New', 'b-testimonials-block' ),
		'add_new_item'       => __( 'Add New Testimonial', 'b-testimonials-block' ),
		'edit_item'          => __( 'Edit Testimonial', 'b-testimonials-block' ),
		'new_item'           => __( 'New Testimonial', 'b-testimonials-block' ),
		'view_item'          => __( 'View Testimonial', 'b-testimonials-block' ),
		'search_items'       => __( 'Search Testimonials', 'b-testimonials-block' ),
		'not_found'          => __( 'No testimonials found', 'b-testimonials-block' ),
		'not_found_in_trash' => __( 'No testimonials found in Trash', 'b-testimonials-block' ),
		'all_items'          => __( 'All Testimonials', 'b-testimonials-block' ),
		'menu_name'          => __( 'Testimonials', 'b-testimonials-block' ),
	];

	// Old names without the prefix. Saved testimonials and categories use them, so they cannot be renamed.
	register_post_type(
		'testimonial',
		[
			'labels'                => $labels,
			'public'                => false,
			'show_ui'               => true,
			'show_in_rest'          => true,
			'rest_controller_class' => 'BPBTB_REST_Posts_Controller',
			'menu_icon'             => 'dashicons-format-quote',
			'has_archive'           => false,
			'rewrite'               => false,
			'supports'              => [ 'title', 'editor', 'thumbnail', 'custom-fields' ],
			'taxonomies'            => [ 'testimonial_category' ],
		]
	);

	register_taxonomy(
		'testimonial_category',
		'testimonial',
		[
			'labels'            => [
				'name'          => __( 'Testimonial Categories', 'b-testimonials-block' ),
				'singular_name' => __( 'Testimonial Category', 'b-testimonials-block' ),
				'menu_name'     => __( 'Categories', 'b-testimonials-block' ),
				'all_items'     => __( 'All Categories', 'b-testimonials-block' ),
				'edit_item'     => __( 'Edit Category', 'b-testimonials-block' ),
				'add_new_item'  => __( 'Add New Category', 'b-testimonials-block' ),
				'search_items'  => __( 'Search Categories', 'b-testimonials-block' ),
				'not_found'     => __( 'No categories found', 'b-testimonials-block' ),
			],
			'public'                => false,
			'show_ui'               => true,
			'show_admin_column'     => true,
			'show_in_rest'          => true,
			'rest_controller_class' => 'BPBTB_REST_Terms_Controller',
			'hierarchical'          => false,
			'rewrite'               => false,
		]
	);

	$auth = function () {
		return current_user_can( 'edit_posts' );
	};

	register_post_meta(
		'testimonial',
		'bpbtb_rating',
		[
			'type'              => 'number',
			'single'            => true,
			'show_in_rest'      => true,
			'default'           => 5,
			'sanitize_callback' => 'bpbtb_sanitize_rating',
			'auth_callback'     => $auth,
		]
	);

	register_post_meta(
		'testimonial',
		'bpbtb_designation',
		[
			'type'              => 'string',
			'single'            => true,
			'show_in_rest'      => true,
			'default'           => '',
			'sanitize_callback' => 'sanitize_text_field',
			'auth_callback'     => $auth,
		]
	);

	register_post_meta(
		'testimonial',
		'bpbtb_company',
		[
			'type'              => 'string',
			'single'            => true,
			'show_in_rest'      => true,
			'default'           => '',
			'sanitize_callback' => 'sanitize_text_field',
			'auth_callback'     => $auth,
		]
	);
}
add_action( 'init', 'bpbtb_register_testimonial_cpt' );

function bpbtb_testimonial_classic_editor( $use, $type ) {
	return 'testimonial' === $type ? false : $use;
}
add_filter( 'use_block_editor_for_post_type', 'bpbtb_testimonial_classic_editor', 10, 2 );

function bpbtb_testimonial_meta_box() {
	add_meta_box(
		'bpbtb_testimonial_details',
		__( 'Testimonial Details', 'b-testimonials-block' ),
		'bpbtb_testimonial_meta_box_cb',
		'testimonial',
		'side',
		'high'
	);
}
add_action( 'add_meta_boxes', 'bpbtb_testimonial_meta_box' );

function bpbtb_testimonial_remove_slug_box() {
	remove_meta_box( 'slugdiv', 'testimonial', 'normal' );
	remove_meta_box( 'postcustom', 'testimonial', 'normal' );
}
add_action( 'add_meta_boxes_testimonial', 'bpbtb_testimonial_remove_slug_box' );

function bpbtb_testimonial_meta_box_cb( $post ) {
	wp_nonce_field( 'bpbtb_save_testimonial', 'bpbtb_testimonial_nonce' );

	$rating      = bpbtb_get_rating( $post->ID );
	$designation = (string) get_post_meta( $post->ID, 'bpbtb_designation', true );
	$company     = (string) get_post_meta( $post->ID, 'bpbtb_company', true );
	?>
	<p>
		<label for="bpbtb_rating"><strong><?php esc_html_e( 'Rating (0 to 5, 0 for no rating)', 'b-testimonials-block' ); ?></strong></label>
		<input type="number" min="0" max="5" step="0.1" id="bpbtb_rating" name="bpbtb_rating" value="<?php echo esc_attr( $rating ); ?>" style="width:100%;" />
	</p>
	<p>
		<label for="bpbtb_designation"><strong><?php esc_html_e( 'Designation', 'b-testimonials-block' ); ?></strong></label>
		<input type="text" id="bpbtb_designation" name="bpbtb_designation" value="<?php echo esc_attr( $designation ); ?>" style="width:100%;" />
	</p>
	<p>
		<label for="bpbtb_company"><strong><?php esc_html_e( 'Company', 'b-testimonials-block' ); ?></strong></label>
		<input type="text" id="bpbtb_company" name="bpbtb_company" value="<?php echo esc_attr( $company ); ?>" style="width:100%;" />
	</p>
	<p class="description"><?php esc_html_e( 'Use the title for the person\'s name, the content for the review, and the featured image for their photo.', 'b-testimonials-block' ); ?></p>
	<?php
}

function bpbtb_save_testimonial_meta( $post_id ) {
	if ( ! isset( $_POST['bpbtb_testimonial_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['bpbtb_testimonial_nonce'] ) ), 'bpbtb_save_testimonial' ) ) {
		return;
	}

	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}

	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	if ( isset( $_POST['bpbtb_rating'] ) ) {
		update_post_meta( $post_id, 'bpbtb_rating', bpbtb_sanitize_rating( sanitize_text_field( wp_unslash( $_POST['bpbtb_rating'] ) ) ) );
	}

	if ( isset( $_POST['bpbtb_designation'] ) ) {
		update_post_meta( $post_id, 'bpbtb_designation', wp_slash( sanitize_text_field( wp_unslash( $_POST['bpbtb_designation'] ) ) ) );
	}

	if ( isset( $_POST['bpbtb_company'] ) ) {
		update_post_meta( $post_id, 'bpbtb_company', wp_slash( sanitize_text_field( wp_unslash( $_POST['bpbtb_company'] ) ) ) );
	}
}
add_action( 'save_post_testimonial', 'bpbtb_save_testimonial_meta' );

function bpbtb_testimonial_columns( $cols ) {
	$new = [];
	foreach ( $cols as $key => $label ) {
		if ( 'date' === $key ) {
			$new['bpbtb_shortcode'] = __( 'Classic Shortcode', 'b-testimonials-block' );
		}

		$new[ $key ] = $label;
		if ( 'title' === $key ) {
			$new['bpbtb_designation'] = __( 'Designation', 'b-testimonials-block' );
			$new['bpbtb_rating']      = __( 'Rating', 'b-testimonials-block' );
		}
	}
	return $new;
}
add_filter( 'manage_testimonial_posts_columns', 'bpbtb_testimonial_columns' );

function bpbtb_testimonial_column_content( $col, $post_id ) {
	if ( 'bpbtb_rating' === $col ) {
		echo esc_html( str_repeat( '★', (int) bpbtb_get_rating( $post_id ) ) );
	} elseif ( 'bpbtb_designation' === $col ) {
		echo esc_html( (string) get_post_meta( $post_id, 'bpbtb_designation', true ) );
	} elseif ( 'bpbtb_shortcode' === $col ) {
		$shortcode = '[bpbtb_testimonial id=' . absint( $post_id ) . ']';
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
}
add_action( 'manage_testimonial_posts_custom_column', 'bpbtb_testimonial_column_content', 10, 2 );

function bpbtb_testimonial_admin_enqueue( $hook ) {
	global $typenow;

	if ( 'testimonial' !== $typenow || 'edit.php' !== $hook ) {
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
add_action( 'admin_enqueue_scripts', 'bpbtb_testimonial_admin_enqueue' );

function bpbtb_trusted_testimonial_ids( $add = null, $remove = null ) {
	static $ids = [];

	if ( $add ) {
		$ids[] = absint( $add );
	}

	if ( $remove ) {
		$index = array_search( absint( $remove ), $ids, true );

		if ( false !== $index ) {
			array_splice( $ids, $index, 1 );
		}
	}

	return $ids;
}

function bpbtb_clean_item_urls( $attributes ) {
	if ( empty( $attributes['items'] ) || ! is_array( $attributes['items'] ) ) {
		return $attributes;
	}

	foreach ( $attributes['items'] as $i => $item ) {
		if ( ! is_array( $item ) ) {
			continue;
		}

		foreach ( [ 'link', 'videoUrl' ] as $key ) {
			if ( isset( $item[ $key ] ) && is_string( $item[ $key ] ) && '' !== $item[ $key ] ) {
				$attributes['items'][ $i ][ $key ] = esc_url_raw( $item[ $key ], [ 'http', 'https', 'mailto' ] );
			}
		}
	}

	return $attributes;
}

function bpbtb_get_testimonial_items( $q = [] ) {
	$number   = isset( $q['number'] ) && is_scalar( $q['number'] ) ? min( absint( $q['number'] ), 100 ) : 6;
	$order_by = isset( $q['orderBy'] ) && is_string( $q['orderBy'] ) ? sanitize_key( $q['orderBy'] ) : 'date';
	$order    = isset( $q['order'] ) && is_string( $q['order'] ) && 'asc' === strtolower( $q['order'] ) ? 'ASC' : 'DESC';

	$allowed_orderby = [ 'date', 'title', 'rand', 'menu_order', 'modified' ];
	if ( ! in_array( $order_by, $allowed_orderby, true ) ) {
		$order_by = 'date';
	}

	$args = [
		'post_type'        => 'testimonial',
		'post_status'      => 'publish',
		'posts_per_page'   => $number ? $number : 6,
		'orderby'          => $order_by,
		'order'            => $order,
		'has_password'     => false,
		'suppress_filters' => false,
	];

	if ( ! empty( $q['include'] ) && is_array( $q['include'] ) ) {
		$ids = array_slice( array_values( array_filter( array_map( 'absint', $q['include'] ) ) ), 0, 100 );
		$args['post__in'] = $ids ? $ids : [ 0 ];
		$args['orderby']  = 'post__in';
		if ( $ids && ! array_diff( $ids, bpbtb_trusted_testimonial_ids() ) ) {
			$args['post_status'] = 'any';
			unset( $args['has_password'] );
		}
	}

	$category = isset( $q['category'] ) && is_scalar( $q['category'] ) ? sanitize_title( (string) $q['category'] ) : '';

	if ( '' !== $category ) {
		$args['tax_query'] = [
			[
				'taxonomy' => 'testimonial_category',
				'field'    => 'slug',
				'terms'    => $category,
			],
		];
	}

	$posts = get_posts( $args );

	$items = [];
	foreach ( $posts as $post ) {
		$terms = get_the_terms( $post->ID, 'testimonial_category' );

		$items[] = [
			'img'        => [ 'url' => (string) get_the_post_thumbnail_url( $post->ID, 'medium' ) ],
			'name'       => get_the_title( $post ),
			'deg'        => (string) get_post_meta( $post->ID, 'bpbtb_designation', true ),
			'company'    => (string) get_post_meta( $post->ID, 'bpbtb_company', true ),
			'reviewText' => wp_kses_post( $post->post_content ),
			'rating'     => bpbtb_get_rating( $post->ID ) ?: null,
			'categories' => is_array( $terms ) ? array_map(
				static function ( $term ) {
					return [
						'slug' => $term->slug,
						'name' => $term->name,
					];
				},
				$terms
			) : [],
		];
	}

	return $items;
}

function bpbtb_testimonial_shortcode( $atts ) {
	$atts = shortcode_atts( [ 'id' => 0 ], $atts, 'testimonial' );

	$post_id = absint( $atts['id'] );
	if ( ! $post_id ) {
		return '';
	}

	$post = get_post( $post_id );
	if ( ! $post || 'testimonial' !== $post->post_type ) {
		return '';
	}

	if ( post_password_required( $post ) ) {
		return get_the_password_form( $post );
	}

	switch ( $post->post_status ) {
		case 'publish':
			break;

		case 'private':
			if ( ! current_user_can( 'read_private_posts' ) ) {
				return '';
			}
			break;

		case 'draft':
		case 'pending':
		case 'future':
			if ( ! current_user_can( 'edit_post', $post_id ) ) {
				return '';
			}
			break;

		default:
			return '';
	}

	$block = [
		'blockName'    => 'bptmb/b-testimonials',
		'attrs'        => [
			'cId'        => 'shortcode-' . $post_id,
			'dataSource' => 'cpt',
			'query'      => [ 'include' => [ $post_id ] ],
		],
		'innerBlocks'  => [],
		'innerHTML'    => '',
		'innerContent' => [],
	];

	
	bpbtb_trusted_testimonial_ids( $post_id );
	$html = render_block( $block );
	bpbtb_trusted_testimonial_ids( null, $post_id );

	return $html;
}
add_shortcode( 'bpbtb_testimonial', 'bpbtb_testimonial_shortcode' );
// Kept for posts made before 1.0.7. New content uses [bpbtb_testimonial].
// Skipped when another plugin has already taken the tag.
if ( ! shortcode_exists( 'testimonial' ) ) {
	add_shortcode( 'testimonial', 'bpbtb_testimonial_shortcode' );
}

function bpbtb_decode_entities( $value ) {
	if ( is_array( $value ) ) {
		return array_map( 'bpbtb_decode_entities', $value );
	}
	if ( ! is_string( $value ) || false === strpos( $value, '&' ) ) {
		return $value;
	}

	$parts = preg_split( '/(<[A-Za-z!\/?](?:[^<>"\']|"[^"]*"|\'[^\']*\')*>)/', $value, -1, PREG_SPLIT_DELIM_CAPTURE );
	if ( false === $parts ) {
		return $value;
	}

	for ( $i = 0, $count = count( $parts ); $i < $count; $i += 2 ) {
		$text      = str_replace( '<', "\0", str_replace( "\0", '', $parts[ $i ] ) );
		$text      = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		$parts[ $i ] = str_replace( "\0", '<', preg_replace( '/<(?=[A-Za-z!\/?])/', '&lt;', $text ) );
	}

	return implode( '', $parts );
}


/**
 * The alignment of a block, for its class name.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function bpbtb_block_align( $attributes ) {
	$align = $attributes['align'] ?? 'wide';

	return in_array( $align, [ '', 'left', 'center', 'right', 'wide', 'full' ], true ) ? $align : 'wide';
}

/**
 * Class names of a block's root element.
 *
 * @param array  $attributes Block attributes.
 * @param string $names      The block's own class names.
 * @return string
 */
function bpbtb_block_classes( $attributes, $names ) {
	$old   = bpbtb_keeps_old_names() ? 'bTestimonials ' : '';
	$align = bpbtb_block_align( $attributes );

	return trim( 'bpbtb-testimonials ' . $old . $names . ' ' . ( $attributes['className'] ?? '' ) . ( $align ? ' align' . $align : '' ) );
}

function bpbtb_block_id( $id ) {
	$prefix = bpbtb_keeps_old_names() ? 'btbTestimonialsDir-' : 'bpbtbTestimonialsDir-';

	return $id ? $prefix . $id : wp_unique_id( $prefix );
}

function bpbtb_block_json( $attributes ) {
	return (string) preg_replace_callback(
		'/"[^"\\\\]*+(?:\\\\.[^"\\\\]*+)*+"/',
		static function ( $text ) {
			return str_replace( array( '[', ']' ), array( '\u005b', '\u005d' ), $text[0] );
		},
		(string) wp_json_encode( bpbtb_decode_entities( $attributes ), JSON_HEX_TAG | JSON_HEX_AMP )
	);
}

/**
 * The manual items of a block without the sample ones its author has not
 * edited. A block that is all sample has none. Blocks saved before the `sample` attribute existed keep all items.
 *
 * @param array $attributes Block attributes.
 * @return array
 */
function bpbtb_own_items( $attributes ) {
	$items = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : [];

	if ( ! isset( $attributes['sample'] ) ) {
		return $items;
	}

	if ( $attributes['sample'] ) {
		return [];
	}

	return array_values(
		array_filter(
			$items,
			static function ( $item ) {
				return empty( $item['sample'] );
			}
		)
	);
}

function bpbtb_prepare_block_items( $attributes ) {
	$source = isset( $attributes['dataSource'] ) ? $attributes['dataSource'] : 'manual';

	if ( 'cpt' === $source ) {
		$query               = isset( $attributes['query'] ) && is_array( $attributes['query'] ) ? $attributes['query'] : [];
		$attributes['items'] = bpbtb_get_testimonial_items( $query );
	} else {
		$attributes = bpbtb_clean_item_urls( $attributes );

		if ( isset( $attributes['items'] ) ) {
			$attributes['items'] = bpbtb_own_items( $attributes );
		}
	}

	if ( function_exists( 'bpbtb_apply_live_review_data' ) ) {
		$attributes = bpbtb_apply_live_review_data( $attributes );
	}

	return $attributes;
}
