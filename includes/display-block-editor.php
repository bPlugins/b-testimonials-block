<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Display_Block_Editor {
	const POST_TYPE = 'testimonials-block';
	const PRIORITY = 9999;

	public function __construct() {
		add_filter( 'use_block_editor_for_post_type', [ $this, 'forPostType' ], self::PRIORITY, 2 );
		add_filter( 'use_block_editor_for_post', [ $this, 'forPost' ], self::PRIORITY, 2 );
		add_filter( 'gutenberg_can_edit_post_type', [ $this, 'forPostType' ], self::PRIORITY, 2 );
		add_filter( 'classic_editor_enabled_editors_for_post_type', [ $this, 'classicEditorChoice' ], self::PRIORITY, 2 );

		add_action( 'admin_notices', [ $this, 'strandedNotice' ] );
	}

	private function enabled() {
		return (bool) apply_filters( 'bpbtb_display_force_block_editor', true );
	}

	public function forPostType( $use, $post_type ) {
		if ( self::POST_TYPE !== $post_type || ! $this->enabled() ) {
			return $use;
		}

		return true;
	}

	public function forPost( $use, $post ) {
		if ( empty( $post->post_type ) || self::POST_TYPE !== $post->post_type || ! $this->enabled() ) {
			return $use;
		}

		return true;
	}

	public function classicEditorChoice( $editors, $post_type ) {
		if ( self::POST_TYPE !== $post_type || ! $this->enabled() ) {
			return $editors;
		}

		return [
			'classic_editor' => false,
			'block_editor'   => true,
		];
	}

	public function strandedNotice() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

		if ( ! $screen || 'post' !== $screen->base || self::POST_TYPE !== $screen->post_type ) {
			return;
		}

		if ( ! empty( $screen->is_block_editor ) ) {
			return;
		}

		printf(
			'<div class="notice notice-error"><p><strong>%s</strong></p><p>%s</p></div>',
			esc_html__( 'The Testimonials Block builder cannot load.', 'b-testimonials-block' ),
			esc_html__( 'Testimonials Block needs the WordPress block editor, and something on this site has switched it off for this screen: usually the Classic Editor plugin, a "Disable Gutenberg" plugin, or a theme option. The empty box below is the classic editor; the layout picker cannot load into it. Switch the block editor back on for this site, or ask your developer to, and this screen will work.', 'b-testimonials-block' )
		);
	}
}

new BPBTB_Display_Block_Editor();
