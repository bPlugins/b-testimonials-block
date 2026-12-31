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

/*
 * Starts after every plugin file is read. Another copy in a second folder may be
 * read later, and copies up to 1.0.8 stop the site when their names exist already.
 * So nothing is named here before it is known that no other copy runs.
 */
$bpbtb_start = static function () {
	// A second copy in another folder stays quiet while the first one runs.
	if ( defined( 'BPBTB_PLUGIN_VERSION' ) ) {
		return;
	}

	// Asset version stays fixed between loads, so browsers can cache the files.
	define( 'BPBTB_PLUGIN_VERSION', '1.0.8' );
	define( 'BPBTB_PLUGIN_FILE', __FILE__ );

	require_once __DIR__ . '/includes/class-plugin.php';
	BPBTB_Testimonials_Block::get_instance();
};

// WordPress reads a plugin that is being activated after this hook.
if ( did_action( 'plugins_loaded' ) ) {
	$bpbtb_start();
} else {
	add_action( 'plugins_loaded', $bpbtb_start, 0 );
}
unset( $bpbtb_start );
