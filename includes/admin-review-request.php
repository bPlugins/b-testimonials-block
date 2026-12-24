<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Review request notice.
 */
class BPBTB_Review_Request {

	const INSTALLED_OPTION = 'bpbtb_first_seen';
	const STATE_OPTION     = 'bpbtb_review_state';
	const NONCE            = 'bpbtb_review_notice';
	const REVIEW_URL       = 'https://wordpress.org/support/plugin/b-testimonials-block/reviews/#new-post';
	const SUPPORT_URL      = 'https://bplugins.com/support/';
	const DAYS_BEFORE_ASKING = 7;
	const SNOOZE_DAYS = 14;
	public static function init() {
		add_action( 'admin_init', [ __CLASS__, 'remember_first_seen' ] );
		add_action( 'admin_notices', [ __CLASS__, 'maybe_render' ] );
		add_action( 'wp_ajax_bpbtb_review_respond', [ __CLASS__, 'handle_response' ] );
	}
	public static function remember_first_seen() {
		if ( ! get_option( self::INSTALLED_OPTION ) ) {
			update_option( self::INSTALLED_OPTION, time(), false );
		}
	}
	public static function on_our_screen() {
		if ( ! function_exists( 'get_current_screen' ) ) {
			return false;
		}

		$screen = get_current_screen();

		if ( ! $screen ) {
			return false;
		}

		if ( 'plugins' === $screen->base ) {
			return true;
		}

		if ( isset( $screen->post_type ) && 'testimonial' === $screen->post_type ) {
			return true;
		}

		return false !== strpos( (string) $screen->id, 'b-testimonials-block' )
			|| false !== strpos( (string) $screen->id, 'bpbtb' );
	}

	private static function has_been_used() {
		$cached = get_transient( 'bpbtb_usage_signal' );

		if ( false !== $cached ) {
			return (bool) $cached;
		}

		$used = (bool) wp_count_posts( 'testimonial' )->publish;

		if ( ! $used ) {
			global $wpdb;

			$like = '%' . $wpdb->esc_like( 'wp:bptmb/' ) . '%';

			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- cached in the transient below.
			$used = (bool) $wpdb->get_var(
				$wpdb->prepare(
					"SELECT ID FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_content LIKE %s LIMIT 1",
					$like
				)
			);
		}

		set_transient( 'bpbtb_usage_signal', $used ? 1 : 0, DAY_IN_SECONDS );

		return $used;
	}

	private static function should_ask() {
		if ( ! current_user_can( 'manage_options' ) || ! self::on_our_screen() ) {
			return false;
		}

		$state = get_option( self::STATE_OPTION, '' );

		if ( 'done' === $state ) {
			return false;
		}

		if ( is_numeric( $state ) && time() < (int) $state ) {
			return false;
		}

		$first_seen = (int) get_option( self::INSTALLED_OPTION, 0 );

		if ( ! $first_seen || time() - $first_seen < self::DAYS_BEFORE_ASKING * DAY_IN_SECONDS ) {
			return false;
		}

		return self::has_been_used();
	}

	public static function maybe_render() {
		if ( ! self::should_ask() ) {
			return;
		}

		$nonce = wp_create_nonce( self::NONCE );
		wp_enqueue_script( 'bpbtb-admin-notices', BPBTB_DIR . 'assets/admin-notices.js', [], BPBTB_PLUGIN_VERSION, true );
		?>
		<div class="notice notice-info is-dismissible bpbtb-review-notice" data-nonce="<?php echo esc_attr( $nonce ); ?>">
			<p>
				<strong><?php esc_html_e( 'Enjoying Testimonials Block?', 'b-testimonials-block' ); ?></strong>
			</p>
			<p>
				<?php esc_html_e( 'It is built and supported by a small team, and a rating on WordPress.org is the single most useful thing you can do for it. It takes about a minute.', 'b-testimonials-block' ); ?>
			</p>
			<p>
				<a href="<?php echo esc_url( self::REVIEW_URL ); ?>" class="button button-primary" target="_blank" rel="noopener noreferrer" data-bpbtb-review="done">
					<?php esc_html_e( 'Sure, leave a review', 'b-testimonials-block' ); ?>
				</a>
				<a href="#" class="button" data-bpbtb-review="later">
					<?php esc_html_e( 'Maybe later', 'b-testimonials-block' ); ?>
				</a>
				<a href="<?php echo esc_url( self::SUPPORT_URL ); ?>" class="button" target="_blank" rel="noopener noreferrer" data-bpbtb-review="done">
					<?php esc_html_e( 'I need help first', 'b-testimonials-block' ); ?>
				</a>
				<a href="#" class="button-link" data-bpbtb-review="done" style="margin-left:8px;">
					<?php esc_html_e( 'No thanks', 'b-testimonials-block' ); ?>
				</a>
			</p>
		</div>
		<?php
	}

	/**
	 * Record the answer.
	 */
	public static function handle_response() {
		check_ajax_referer( self::NONCE, 'nonce' );

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( null, 403 );
		}

		$answer = isset( $_POST['answer'] ) ? sanitize_key( wp_unslash( $_POST['answer'] ) ) : '';

		if ( 'later' === $answer ) {
			update_option( self::STATE_OPTION, time() + self::SNOOZE_DAYS * DAY_IN_SECONDS, false );
		} else {
			update_option( self::STATE_OPTION, 'done', false );
		}

		wp_send_json_success();
	}
}

BPBTB_Review_Request::init();
