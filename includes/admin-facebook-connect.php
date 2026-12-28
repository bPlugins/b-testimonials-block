<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Facebook_Connect {
	const BRIDGE_AUTH = 'https://api.bplugins.com/facebook-auth/';
	const BRIDGE_TOKEN = 'https://api.bplugins.com/wp-json/facebook/v1/get-token';
	const STATE_PREFIX = 'bpbtb_fb_state_';
	const STATE_TTL = 900;

	public static function init() {
		add_action( 'bpbtb_review_source_actions', [ __CLASS__, 'button' ], 10, 2 );
		add_action( 'admin_enqueue_scripts', [ __CLASS__, 'assets' ] );
		add_action( 'wp_ajax_bpbtb_facebook_state', [ __CLASS__, 'issue_state' ] );
		add_action( 'wp_ajax_bpbtb_facebook_token', [ __CLASS__, 'collect' ] );
		add_action( 'admin_post_bpbtb_facebook_disconnect', [ __CLASS__, 'disconnect' ] );
	}

	private static function connected() {
		return class_exists( 'BPBTB_Review_Sources' )
			&& BPBTB_Review_Sources::is_connected( 'facebook' );
	}

	private static function failing() {
		if ( ! class_exists( 'BPBTB_Review_Sources' ) || ! self::connected() ) {
			return false;
		}

		$cache = get_option( BPBTB_Review_Sources::CACHE, [] );
		$cache = is_array( $cache ) ? $cache : [];

		return ! empty( $cache['facebook']['error'] );
	}

	public static function button( $slug, $platform ) {
		if ( 'facebook' !== $slug || ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$connected = self::connected();
		if ( $connected && ! self::failing() ) {
			?>
			<a class="bpbtb-btn is-ghost" href="<?php echo esc_url( self::disconnect_url() ); ?>">
				<?php esc_html_e( 'Disconnect Facebook', 'b-testimonials-block' ); ?>
			</a>
			<?php
			return;
		}
		?>
		<button type="button" class="bpbtb-btn is-ghost" id="bpbtb-fb-connect">
			<?php
			echo esc_html(
				$connected
					? __( 'Reconnect with Facebook', 'b-testimonials-block' )
					: __( 'Connect with Facebook', 'b-testimonials-block' )
			);
			?>
		</button>
		<?php if ( $connected ) : ?>
			<a class="bpbtb-cat-note" href="<?php echo esc_url( self::disconnect_url() ); ?>">
				<?php esc_html_e( 'or disconnect', 'b-testimonials-block' ); ?>
			</a>
		<?php endif; ?>
		<p class="bpbtb-cat-note"><?php esc_html_e( 'Sign-in goes through api.bplugins.com.', 'b-testimonials-block' ); ?></p>
		<span class="bpbtb-cat-note" id="bpbtb-fb-status" role="status" aria-live="polite"></span>
		<?php
	}

	private static function disconnect_url() {
		return wp_nonce_url(
			add_query_arg( 'action', 'bpbtb_facebook_disconnect', admin_url( 'admin-post.php' ) ),
			'bpbtb_facebook_disconnect'
		);
	}


	public static function assets( $hook ) {
		if ( false === strpos( (string) $hook, 'bpbtb-review-sources' ) ) {
			return;
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		if ( self::connected() && ! self::failing() ) {
			return;
		}

		wp_enqueue_script( 'bpbtb-facebook-connect', BPBTB_DIR . 'assets/facebook-connect.js', [], BPBTB_PLUGIN_VERSION, true );

		wp_localize_script(
			'bpbtb-facebook-connect',
			'bpbtbFacebookConnect',
			[
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'bpbtb_facebook_connect' ),
				'i18n'    => [
					'opening'   => __( 'Opening Facebook...', 'b-testimonials-block' ),
					'waiting'   => __( 'Waiting for Facebook...', 'b-testimonials-block' ),
					'finishing' => __( 'Finishing up...', 'b-testimonials-block' ),
					'blocked'   => __( 'The popup was blocked. Allow popups for this site and try again.', 'b-testimonials-block' ),
					'failed'    => __( 'Could not connect.', 'b-testimonials-block' ),
					'done'      => __( 'Connected. Reloading...', 'b-testimonials-block' ),
				],
			]
		);
	}

	/**
	 * Mint a state, remember whose it is, and hand back the popup URL.
	 */
	public static function issue_state() {
		self::guard();
		$state = wp_generate_password( 32, false, false );
		set_transient( self::STATE_PREFIX . $state, get_current_user_id(), self::STATE_TTL );

		wp_send_json_success(
			[
				'state' => $state,
				'url'   => add_query_arg( 'state', $state, self::BRIDGE_AUTH ),
			]
		);
	}

	/**
	 * Collect the token from the bridge and store it.
	 */
	public static function collect() {
		self::guard();

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Checked in guard().
		$state = isset( $_POST['state'] ) ? sanitize_text_field( wp_unslash( $_POST['state'] ) ) : '';
		$state = preg_match( '/^[A-Za-z0-9]{32}$/', $state ) ? $state : '';
		$key   = self::STATE_PREFIX . $state;
		$owner = $state ? get_transient( $key ) : false;

		if ( ! $owner || (int) $owner !== get_current_user_id() ) {
			wp_send_json_error(
				[ 'message' => __( 'That login attempt has expired. Press Connect and try again.', 'b-testimonials-block' ) ],
				400
			);
		}
		delete_transient( $key );
		$response = wp_remote_get(
			add_query_arg( 'state', $state, self::BRIDGE_TOKEN ),
			[ 'timeout' => 20 ]
		);

		if ( is_wp_error( $response ) ) {
			wp_send_json_error(
				[
					'message' => sprintf(
						/* translators: %s: transport error */
						__( 'Could not reach the authorisation service: %s', 'b-testimonials-block' ),
						$response->get_error_message()
					),
				],
				502
			);
		}

		$body = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( ! is_array( $body ) ) {
			wp_send_json_error(
				[ 'message' => __( 'The authorisation service returned something unreadable.', 'b-testimonials-block' ) ],
				502
			);
		}

		$text = static function ( $value ) {
			return is_scalar( $value ) ? sanitize_text_field( (string) $value ) : '';
		};

		if ( isset( $body['error'] ) ) {
			$message = is_array( $body['error'] ) && '' !== $text( $body['error']['message'] ?? '' )
				? $text( $body['error']['message'] )
				: __( 'Facebook rejected the request.', 'b-testimonials-block' );

			wp_send_json_error( [ 'message' => $message ], 400 );
		}

		$token = $text( $body['page_access_token'] ?? '' );
		$page  = $text( $body['page_id'] ?? '' );

		if ( '' === $token || '' === $page ) {
			wp_send_json_error(
				[
					'message' => __( 'Facebook did not return a Page. The account you logged in with needs to administer at least one Page, and the Page needs recommendations switched on.', 'b-testimonials-block' ),
				],
				400
			);
		}

		self::store( $page, $token );

		wp_send_json_success(
			[ 'page' => $text( $body['page_name'] ?? '' ) ]
		);
	}

	private static function store( $page_id, $token ) {
		if ( ! class_exists( 'BPBTB_Review_Sources' ) ) {
			return;
		}

		$stored = get_option( BPBTB_Review_Sources::OPTION, [] );
		$stored = is_array( $stored ) ? $stored : [];

		$facebook = isset( $stored['facebook'] ) && is_array( $stored['facebook'] ) ? $stored['facebook'] : [];

		$facebook['page_id']      = BPBTB_Review_Sources::clean_value( 'page_id', $page_id );
		$facebook['access_token'] = BPBTB_Review_Sources::clean_value( 'access_token', $token );
		$stored['facebook'] = $facebook;
		update_option( BPBTB_Review_Sources::OPTION, $stored, false );
		BPBTB_Review_Sources::flush_cache();
		delete_transient( 'bpbtb_imported_reviews_facebook' );

		if ( class_exists( 'BPBTB_Review_Import' ) ) {
			BPBTB_Review_Import::remember_error( 'facebook', '' );
		}
	}

	/**
	 * Clear Facebook's credentials.
	 */
	public static function disconnect() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You are not allowed to do that.', 'b-testimonials-block' ), '', [ 'response' => 403 ] );
		}

		check_admin_referer( 'bpbtb_facebook_disconnect' );

		if ( class_exists( 'BPBTB_Review_Sources' ) ) {
			$stored = get_option( BPBTB_Review_Sources::OPTION, [] );
			$stored = is_array( $stored ) ? $stored : [];

			$stored['facebook'] = [ 'page_id' => '', 'access_token' => '' ];

			update_option( BPBTB_Review_Sources::OPTION, $stored, false );
			BPBTB_Review_Sources::flush_cache();
		}

		delete_transient( 'bpbtb_imported_reviews_facebook' );

		if ( class_exists( 'BPBTB_Review_Import' ) ) {
			BPBTB_Review_Import::remember_error( 'facebook', '' );
		}

		wp_safe_redirect( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-review-sources&msg=saved' ) );
		exit;
	}

	private static function guard() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( [ 'message' => __( 'You are not allowed to do that.', 'b-testimonials-block' ) ], 403 );
		}

		$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';

		if ( ! wp_verify_nonce( $nonce, 'bpbtb_facebook_connect' ) ) {
			wp_send_json_error( [ 'message' => __( 'This page has been open too long. Reload it and try again.', 'b-testimonials-block' ) ], 403 );
		}
	}
}

BPBTB_Facebook_Connect::init();
