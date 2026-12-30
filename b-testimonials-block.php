<?php
/**
 * Plugin Name: Testimonials Block – Customer Reviews, Ratings, Badges & Video Testimonials
 * Description: Boost your website's credibility with Testimonials Block, effortlessly showcasing customer ratings and reviews.
 * Version: 1.0.8
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Author: bPlugins
 * Author URI: https://bplugins.com/
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Text Domain: b-testimonials-block
 */

// ABS PATH
if ( ! defined('ABSPATH') ) { exit; }

// A second copy in another folder stays quiet while the first one runs.
if ( ! class_exists( 'BPBTB_Testimonials_Block', false ) ) {

class BPBTB_Testimonials_Block{
    private static $instance;
    private function __construct()
    {
        $this->define_constants();
        $this->load_classes();

        add_action('init', [$this, 'onInit']);
        add_filter('block_categories_all', [$this, 'register_block_category']);
        add_filter('block_type_metadata', [$this, 'set_block_asset_version']);
        add_action( 'enqueue_block_editor_assets', [ $this, 'enqueue_editor_bundle' ] );

        // Redirect to Demo & Help page on first activation.
        register_activation_hook( __FILE__, [ $this, 'on_activation' ] );
        // The hourly review refresh is booked again on init after reactivation.
        register_deactivation_hook( __FILE__, [ $this, 'on_deactivation' ] );
        add_action( 'admin_init', [ $this, 'maybe_redirect_after_activation' ] );
    }

    /**
     * Set a flag so we know a redirect is needed on the next admin page load.
     */
    public function on_activation( $network_wide = false ) {
        // First activation only. WP-CLI has no screen to redirect, and a network admin stays in Network Admin.
        if ( ! $network_wide && ! get_option( BPBTB_Review_Request::INSTALLED_OPTION ) && ( ! defined( 'WP_CLI' ) || ! WP_CLI ) ) {
            update_option( 'bpbtb_activation_redirect', true );
        }
        if ( $network_wide && is_multisite() ) {
            bpbtb_network_install_defaults();
        } else {
            bpbtb_new_install_defaults();
        }
    }

    public function on_deactivation() {
        wp_clear_scheduled_hook( 'bpbtb_refresh_review_sources' );
    }

    public function maybe_redirect_after_activation() {
        if ( wp_doing_ajax() || ! get_option( 'bpbtb_activation_redirect', false ) || ! current_user_can( 'manage_options' ) ) {
            return;
        }

        delete_option( 'bpbtb_activation_redirect' );

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Core flag for bulk activation, only read.
        $activate_multi = isset( $_GET['activate-multi'] ) ? sanitize_text_field( wp_unslash( $_GET['activate-multi'] ) ) : '';
        if ( ! empty( $activate_multi ) ) {
            return;
        }

        wp_safe_redirect( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-dashboard' ) );
        exit;
    }

    public static function get_instance() {
        if( self::$instance ) {
            return self::$instance;
        }
        self::$instance = new self();
        return self::$instance;
    }

    private function define_constants() {
        // Asset version stays fixed between loads, so browsers can cache the files.
        if ( ! defined( 'BPBTB_PLUGIN_VERSION' ) ) {
            define( 'BPBTB_PLUGIN_VERSION', '1.0.8' );
        }
        if ( ! defined( 'BPBTB_ASSETS_DIR' ) ) {
            define( 'BPBTB_ASSETS_DIR', plugin_dir_url( __FILE__ ) . 'assets/' );
        }
        if ( ! defined( 'BPBTB_DIR' ) ) {
            define( 'BPBTB_DIR', plugin_dir_url( __FILE__ ) );
        }
    }

    private function load_classes() {
        require_once __DIR__ . '/includes/samples.php';
        require_once __DIR__ . '/includes/plugin-links.php';
        require_once __DIR__ . '/includes/cpt.php';
        require_once __DIR__ . '/includes/display-cpt.php';
        require_once __DIR__ . '/includes/schema.php';
        require_once __DIR__ . '/includes/patterns.php';
        require_once __DIR__ . '/includes/form-security.php';
        require_once __DIR__ . '/includes/form.php';
        require_once __DIR__ . '/includes/privacy.php';
        require_once __DIR__ . '/includes/admin-submissions.php';
        require_once __DIR__ . '/includes/admin-nps-poll.php';
        require_once __DIR__ . '/includes/admin-menu.php';
        require_once __DIR__ . '/includes/admin-review-request.php';
        require_once __DIR__ . '/includes/import-sources.php';
        require_once __DIR__ . '/includes/admin-import-export.php';
        require_once __DIR__ . '/includes/review-sources.php';
        require_once __DIR__ . '/includes/admin-review-sources.php';
        require_once __DIR__ . '/includes/admin-source-health.php';
        require_once __DIR__ . '/includes/admin-facebook-connect.php';
        require_once __DIR__ . '/includes/review-import.php';
        require_once __DIR__ . '/includes/demo-links.php';
    }

    public function onInit(){
		$blocks_dir = __DIR__ . '/build/blocks';
		$disabled = class_exists( 'BPBTB_Admin_Menu' )
			? BPBTB_Admin_Menu::disabled_blocks()
			: [];

		// Shared by every block. One handle each, so a page loads each file once.
		// The first is for the editor only.
		wp_register_style( 'bpbtb-blocks', plugins_url( 'build/blocks/index.css', __FILE__ ), [], BPBTB_PLUGIN_VERSION );
		wp_register_style( 'bpbtb-blocks-view', plugins_url( 'build/blocks/view.css', __FILE__ ), [], BPBTB_PLUGIN_VERSION );

		$view_asset = __DIR__ . '/build/blocks/view.asset.php';
		if ( file_exists( $view_asset ) ) {
			$view_asset = require $view_asset;
			wp_register_script( 'bpbtb-blocks-view', plugins_url( 'build/blocks/view.js', __FILE__ ), $view_asset['dependencies'], $view_asset['version'], [ 'strategy' => 'defer' ] );
			wp_set_script_translations( 'bpbtb-blocks-view', 'b-testimonials-block', __DIR__ . '/languages' );
		}

		if ( is_dir( $blocks_dir ) ) {
			foreach ( glob( $blocks_dir . '/*', GLOB_ONLYDIR ) as $block ) {
				if ( file_exists( $block . '/block.json' ) ) {
					if ( $disabled && in_array( $this->block_name( $block ), $disabled, true ) ) {
						continue;
					}

					register_block_type( $block );
				}
			}
		} elseif ( file_exists( __DIR__ . '/build/block.json' ) ) {
			// Fallback for the legacy single-block build layout.
			register_block_type( __DIR__ . '/build' );
		}
	}

	
	public function enqueue_editor_bundle() {
		$asset_file = __DIR__ . '/build/blocks/index.asset.php';

		if ( ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			'bpbtb-blocks-editor',
			plugin_dir_url( __FILE__ ) . 'build/blocks/index.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_set_script_translations( 'bpbtb-blocks-editor', 'b-testimonials-block', __DIR__ . '/languages' );
	}

	private function block_name( $dir ) {
		$metadata = wp_json_file_decode( $dir . '/block.json', [ 'associative' => true ] );

		return isset( $metadata['name'] ) ? (string) $metadata['name'] : '';
	}

	public function set_block_asset_version( $metadata ) {
		if ( isset( $metadata['name'] ) && 0 === strpos( $metadata['name'], 'bptmb/' ) && empty( $metadata['version'] ) ) {
			$metadata['version'] = (string) BPBTB_PLUGIN_VERSION;
		}

		return $metadata;
	}

	// Group all bPlugins testimonial blocks under one category in the inserter.
	public function register_block_category( $categories ) {
		foreach ( $categories as $category ) {
			if ( isset( $category['slug'] ) && 'bplugins' === $category['slug'] ) {
				return $categories;
			}
		}

		$categories[] = [
			'slug'  => 'bplugins',
			'title' => __( 'Testimonials', 'b-testimonials-block' ),
			'icon'  => 'categories-icon dashicons dashicons-format-quote',
		];

		return $categories;
	}
     
}
BPBTB_Testimonials_Block::get_instance();

}
