<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Admin_Menu {
	const NONCE_ACTION = 'bpbtb_activation_nonce';
	const UNINSTALL_OPTION = 'bpbtb_delete_data_on_uninstall';
	const GOOGLE_FONTS_OPTION = 'bpbtb_google_fonts';
	const DISABLED_BLOCKS_OPTION = 'bpbtb_disabled_blocks';
	const PARENT_BLOCK = 'bptmb/b-testimonials';

	public static function disabled_blocks() {
		$stored = get_option( self::DISABLED_BLOCKS_OPTION, [] );

		if ( ! is_array( $stored ) ) {
			return [];
		}
		return array_values(
			array_filter(
				array_map( 'strval', $stored ),
				static function ( $name ) {
					return self::PARENT_BLOCK !== $name;
				}
			)
		);
	}

	const PAGE_SCREENS = [ 'bpbtb-submissions', 'bpbtb-nps-poll', 'bpbtb-review-sources', 'bpbtb-import-export' ];
	const TAXONOMY = 'testimonial_category';

	public function __construct() {
		add_action( 'admin_enqueue_scripts', [ $this, 'admin_enqueue_scripts' ] );
		add_action( 'admin_menu', [ $this, 'admin_menu' ] );
		add_filter( 'admin_body_class', [ $this, 'admin_body_class' ] );
		add_action( 'in_admin_header', [ $this, 'render_taxonomy_header' ] );
		add_action( 'wp_ajax_bpbtbSaveUninstallOption', [ $this, 'save_uninstall_option' ] );
		add_action( 'wp_ajax_bpbtbSaveGoogleFonts', [ $this, 'save_google_fonts' ] );
		add_action( 'wp_ajax_bpbtbSaveReviewSchema', [ $this, 'save_review_schema' ] );
		add_action( 'wp_head', [ $this, 'google_fonts_flag' ], 1 );
		add_action( 'admin_head', [ $this, 'google_fonts_flag' ], 1 );
		add_action( 'wp_ajax_bpbtbSaveDisabledBlocks', [ $this, 'save_disabled_blocks' ] );
		add_action( 'enqueue_block_editor_assets', [ $this, 'editor_disabled_blocks' ], 20 );
	}

	public function editor_disabled_blocks() {
		wp_add_inline_script(
			'bpbtb-blocks-editor',
			'window.bpbtbDisabledBlocks = ' . wp_json_encode( self::disabled_blocks() ) . ';',
			'before'
		);
	}

	public static function render_header() {
		$dashboard = admin_url( 'edit.php?post_type=testimonial&page=bpbtb-dashboard' );

		$nav = [
			'#/welcome'    => __( 'Welcome', 'b-testimonials-block' ),
			'#/all-blocks' => __( 'All Blocks', 'b-testimonials-block' ),
			'#/demos'      => __( 'Demos', 'b-testimonials-block' ),
			'#/settings'   => __( 'Settings', 'b-testimonials-block' ),
		];
		?>
		<div class="bpbtb-bPlDashboardHeader">
			<div class="bpbtb-pluginInfo">
				<img
					src="<?php echo esc_url( BPBTB_DIR . 'assets/icon.svg' ); ?>"
					alt="<?php esc_attr_e( 'Testimonials', 'b-testimonials-block' ); ?>"
				/>
				<h1><?php esc_html_e( 'Testimonials', 'b-testimonials-block' ); ?></h1>
				<div class="bpbtb-pluginVersion">v<?php echo esc_html( BPBTB_PLUGIN_VERSION ); ?></div>
			</div>

			<button
				class="bpbtb-bplHamburger"
				type="button"
				aria-label="<?php esc_attr_e( 'Toggle navigation', 'b-testimonials-block' ); ?>"
				aria-expanded="false"
			>
				<span></span>
				<span></span>
				<span></span>
			</button>

			<nav class="bpbtb-bPlDashboardNav">
				<?php foreach ( $nav as $route => $label ) : ?>
					<a class="bpbtb-navLink" href="<?php echo esc_url( $dashboard . $route ); ?>">
						<?php echo esc_html( $label ); ?>
					</a>
				<?php endforeach; ?>
			</nav>
		</div>
		<?php
	}

	private function is_styled_page( $hook ) {
		foreach ( self::PAGE_SCREENS as $slug ) {
			if ( false !== strpos( $hook, $slug ) ) {
				return true;
			}
		}

		return false;
	}

	private function is_styled_taxonomy_screen() {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

		return $screen
			&& 'edit-tags' === $screen->base
			&& self::TAXONOMY === $screen->taxonomy;
	}

	public function render_taxonomy_header() {
		if ( ! $this->is_styled_taxonomy_screen() ) {
			return;
		}

		self::render_header();
	}

	public function admin_body_class( $classes ) {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;

		if ( $screen && $this->is_styled_page( $screen->id ) ) {
			$classes .= ' bpbtb-admin-page-host';
		}

		if ( $this->is_styled_taxonomy_screen() ) {
			$classes .= ' bpbtb-admin-page-host bpbtb-taxonomy-page';
		}

		return $classes;
	}

	public function admin_enqueue_scripts( $hook ) {
		// Roboto and Lato, bundled. Only loaded as a dependency of the styles below.
		wp_register_style( 'bpbtb-admin-fonts', plugin_dir_url( __DIR__ ) . 'assets/admin-fonts.css', [], BPBTB_PLUGIN_VERSION );

		if ( false !== strpos( $hook, 'bpbtb-dashboard' ) ) {
			$asset_file = plugin_dir_path( __DIR__ ) . 'build/admin-dashboard.asset.php';
			$asset      = file_exists( $asset_file ) ? require $asset_file : [
				'dependencies' => [ 'react', 'react-dom', 'wp-data', 'wp-api', 'wp-util', 'wp-i18n' ],
				'version'      => BPBTB_PLUGIN_VERSION,
			];

			// Main admin-dashboard styles
			wp_enqueue_style( 'bpbtb-admin-dashboard', plugin_dir_url( __DIR__ ) . 'build/admin-dashboard.css', [ 'bpbtb-admin-fonts' ], $asset['version'] );
			$dependencies = array_unique( array_merge( $asset['dependencies'], [ 'wp-util' ] ) );

			wp_enqueue_script(
				'bpbtb-admin-dashboard',
				plugin_dir_url( __DIR__ ) . 'build/admin-dashboard.js',
				$dependencies,
				$asset['version'],
				true
			);

			wp_set_script_translations( 'bpbtb-admin-dashboard', 'b-testimonials-block', plugin_dir_path( __DIR__ ) . 'languages' );
		}

		if ( $this->is_styled_page( $hook ) || $this->is_styled_taxonomy_screen() ) {
			wp_enqueue_style(
				'bpbtb-admin-dashboard',
				plugin_dir_url( __DIR__ ) . 'build/admin-dashboard.css',
				[ 'bpbtb-admin-fonts' ],
				BPBTB_PLUGIN_VERSION
			);

			wp_enqueue_style(
				'bpbtb-admin-pages',
				plugin_dir_url( __DIR__ ) . 'assets/admin-pages.css',
				[ 'bpbtb-admin-fonts', 'bpbtb-admin-dashboard' ],
				BPBTB_PLUGIN_VERSION
			);
			wp_register_script( 'bpbtb-admin-header-nav', false, [], BPBTB_PLUGIN_VERSION, true );
			wp_enqueue_script( 'bpbtb-admin-header-nav' );
			wp_add_inline_script(
				'bpbtb-admin-header-nav',
				"document.addEventListener( 'click', function ( e ) {
	var header = document.querySelector( '.bpbtb-bPlDashboardHeader' );
	if ( ! header || ! e.target || ! e.target.closest ) { return; }

	var btn = header.querySelector( '.bpbtb-bplHamburger' );
	var nav = header.querySelector( '.bpbtb-bPlDashboardNav' );
	if ( ! btn || ! nav ) { return; }

	var setOpen = function ( open ) {
		btn.classList.toggle( 'open', open );
		nav.classList.toggle( 'open', open );
		btn.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
	};

	if ( e.target.closest( '.bpbtb-bPlDashboardHeader .bpbtb-bplHamburger' ) ) {
		setOpen( ! nav.classList.contains( 'open' ) );
		return;
	}

	// Anywhere outside the menu puts it away again.
	if ( nav.classList.contains( 'open' ) && ! e.target.closest( '.bpbtb-bPlDashboardNav' ) ) {
		setOpen( false );
	}
} );"
			);
		}
	}

	public function admin_menu() {
		add_submenu_page(
			'edit.php?post_type=testimonial',
			__( 'Demo & Help', 'b-testimonials-block' ),
			__( 'Demo & Help', 'b-testimonials-block' ),
			'manage_options',
			'bpbtb-dashboard',
			[ $this, 'render_dashboard_page' ]
		);
	}

	public function render_dashboard_page() {
		?>
		<div
			id="bpbtbDashboard"
			data-info="<?php echo esc_attr( wp_json_encode( [
				'version'               => BPBTB_PLUGIN_VERSION,
				'logo'                  => BPBTB_DIR . 'assets/icon.svg',
				'adminUrl'              => admin_url(),
				'demoUrls'              => function_exists( 'bpbtb_demo_urls' ) ? bpbtb_demo_urls() : [],
				'demoIndex'             => function_exists( 'bpbtb_demo_index_url' ) ? bpbtb_demo_index_url() : '',
				'deleteDataOnUninstall' => (bool) get_option( self::UNINSTALL_OPTION, false ),
				'uninstallNonce'        => wp_create_nonce( self::NONCE_ACTION ),
				'googleFonts'           => self::google_fonts_on(),
				'googleFontsNonce'      => wp_create_nonce( 'bpbtb_google_fonts' ),
				'reviewSchema'          => bpbtb_schema_setting(),
				'reviewSchemaNonce'     => wp_create_nonce( 'bpbtb_review_schema' ),
				'disabledBlocks'        => self::disabled_blocks(),
			] ) ); ?>"
		>
		</div>
		<?php
	}

	public function save_google_fonts() {
		$this->save_toggle( self::GOOGLE_FONTS_OPTION, 'bpbtb_google_fonts' );
	}
	public function save_review_schema() {
		$this->save_toggle( BPBTB_SCHEMA_OPTION, 'bpbtb_review_schema' );
	}
	private function save_toggle( $option, $nonce_action ) {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';

		if ( ! wp_verify_nonce( $nonce, $nonce_action ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'b-testimonials-block' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'b-testimonials-block' ) ], 403 );
		}

		$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );
		update_option( $option, $enabled ? '1' : '0' );

		wp_send_json_success( [ 'enabled' => $enabled ] );
	}
	public static function google_fonts_on() {
		return (bool) get_option( self::GOOGLE_FONTS_OPTION );
	}
	public function google_fonts_flag() {
		if ( is_admin() ) {
			$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
			if ( ! $screen || ! $screen->is_block_editor() ) {
				return;
			}
		}

		if ( self::google_fonts_on() ) {
			wp_print_inline_script_tag( 'window.bpbtbGoogleFonts=true;' );
		} elseif ( is_admin() && current_user_can( 'manage_options' ) ) {
			wp_print_inline_script_tag( 'window.bpbtbGoogleFontsUrl=' . wp_json_encode( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-dashboard#/settings' ) ) . ';' );
		}
	}
	public function save_uninstall_option() {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';

		if ( ! wp_verify_nonce( $nonce, self::NONCE_ACTION ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'b-testimonials-block' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'b-testimonials-block' ) ], 403 );
		}

		$raw     = isset( $_POST['enabled'] ) ? sanitize_text_field( wp_unslash( $_POST['enabled'] ) ) : '';
		$enabled = in_array( $raw, [ '1', 'true', 'on', 'yes' ], true );

		update_option( self::UNINSTALL_OPTION, $enabled );

		wp_send_json_success(
			[
				'enabled' => $enabled,
				'message' => $enabled
					? __( 'Plugin data will be deleted when the plugin is uninstalled.', 'b-testimonials-block' )
					: __( 'Plugin data will be kept when the plugin is uninstalled.', 'b-testimonials-block' ),
			]
		);
	}

	public function save_disabled_blocks() {
		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';

		if ( ! wp_verify_nonce( $nonce, self::NONCE_ACTION ) ) {
			wp_send_json_error( [ 'message' => __( 'Invalid security token.', 'b-testimonials-block' ) ], 403 );
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You do not have permission to perform this action.', 'b-testimonials-block' ) ], 403 );
		}

		$raw = isset( $_POST['disabled'] ) && is_array( $_POST['disabled'] )
			? array_map( 'sanitize_text_field', wp_unslash( $_POST['disabled'] ) )
			: [];

		$known = array_merge( $this->registered_block_names(), self::disabled_blocks() );

		$disabled = array_values(
			array_unique(
				array_filter(
					$raw,
					static function ( $name ) use ( $known ) {
						return self::PARENT_BLOCK !== $name && in_array( $name, $known, true );
					}
				)
			)
		);

		update_option( self::DISABLED_BLOCKS_OPTION, $disabled );

		wp_send_json_success(
			[
				'disabled' => $disabled,
				'message'  => $disabled
					/* translators: %d is how many blocks are switched off. */
					? sprintf( _n( '%d block switched off.', '%d blocks switched off.', count( $disabled ), 'b-testimonials-block' ), count( $disabled ) )
					: __( 'Every block is switched on.', 'b-testimonials-block' ),
			]
		);
	}

	private function registered_block_names() {
		$names = [];

		foreach ( WP_Block_Type_Registry::get_instance()->get_all_registered() as $name => $type ) {
			if ( 0 === strpos( $name, 'bptmb/' ) ) {
				$names[] = $name;
			}
		}

		return $names;
	}
}

new BPBTB_Admin_Menu();
