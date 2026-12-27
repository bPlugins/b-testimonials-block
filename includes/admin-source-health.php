<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Source_Health {
	const DISMISSED = 'bpbtb_dismissed_source_errors';
	public static function init() {
		add_action( 'admin_notices', [ __CLASS__, 'notice' ] );
		add_action( 'admin_post_bpbtb_dismiss_source_health', [ __CLASS__, 'dismiss' ] );
		add_filter( 'site_status_tests', [ __CLASS__, 'register_test' ] );
	}
	public static function problems() {
		if ( ! class_exists( 'BPBTB_Review_Sources' ) ) {
			return [];
		}

		$cache = get_option( BPBTB_Review_Sources::CACHE, [] );
		$cache = is_array( $cache ) ? $cache : [];
		$settings = BPBTB_Review_Sources::get_settings();

		$out = [];

		foreach ( BPBTB_Review_Sources::platforms() as $slug => $platform ) {
			if ( ! BPBTB_Review_Sources::is_connected( $slug ) ) {
				continue;
			}

			if ( ! BPBTB_Review_Sources::is_live_source( $slug ) ) {
				continue;
			}

			$stored = isset( $cache[ $slug ] ) && is_array( $cache[ $slug ] ) ? $cache[ $slug ] : [];
			$error  = isset( $stored['error'] ) ? trim( (string) $stored['error'] ) : '';

			if ( '' === $error ) {
				continue;
			}

			$typed = '' !== trim( (string) ( $settings[ $slug ]['score'] ?? '' ) );

			if ( isset( $stored['score'] ) && null !== $stored['score'] ) {
				$fallback = 'stale';
			} elseif ( $typed ) {
				$fallback = 'typed';
			} else {
				$fallback = 'local';
			}

			$out[] = [
				'platform' => $slug,
				'label'    => (string) $platform['label'],
				'error'    => self::trim_label( $error, (string) $platform['label'] ),
				'checked'  => isset( $stored['fetched'] ) ? (int) $stored['fetched'] : 0,
				'fallback' => $fallback,
				// Kept for readers of this array: true when a real, if old,
				// figure is still on the badge.
				'stale'    => 'stale' === $fallback,
			];
		}

		return $out;
	}

	private static function trim_label( $error, $label ) {
		$prefix = $label . ': ';

		if ( 0 === stripos( $error, $prefix ) ) {
			return trim( substr( $error, strlen( $prefix ) ) );
		}

		return $error;
	}

	private static function signature( $problems ) {
		$parts = [];

		foreach ( $problems as $problem ) {
			$parts[] = $problem['platform'] . '|' . $problem['error'];
		}

		sort( $parts );

		return md5( implode( "\n", $parts ) );
	}

	private static function on_our_screen() {
		if ( ! function_exists( 'get_current_screen' ) ) {
			return false;
		}

		$screen = get_current_screen();

		if ( ! $screen ) {
			return false;
		}

		if ( false !== strpos( (string) $screen->id, 'bpbtb-review-sources' ) ) {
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

	/**
	 * The notice itself.
	 */
	public static function notice() {
		if ( ! current_user_can( 'manage_options' ) || ! self::on_our_screen() ) {
			return;
		}

		$problems = self::problems();

		if ( ! $problems ) {
			return;
		}

		$signature = self::signature( $problems );
		$dismissed = (array) get_user_meta( get_current_user_id(), self::DISMISSED, true );

		if ( in_array( $signature, $dismissed, true ) ) {
			return;
		}

		$settings = admin_url( 'edit.php?post_type=testimonial&page=bpbtb-review-sources' );
		$inventing = false;
		foreach ( $problems as $problem ) {
			if ( 'local' === $problem['fallback'] ) {
				$inventing = true;
				break;
			}
		}
		?>
		<div class="notice notice-warning">
			<p>
				<strong><?php esc_html_e( 'Testimonials Block: a review platform stopped answering.', 'b-testimonials-block' ); ?></strong>
			</p>
			<p>
				<?php
				echo esc_html(
					$inventing
						? __( 'A badge has no figure from its platform. A platform badge stays hidden on your pages until the platform answers or you type a score.', 'b-testimonials-block' )
						: __( 'Nothing on your pages is broken: the badge is showing the last figure it managed to fetch, or the one you entered by hand. It is just no longer current.', 'b-testimonials-block' )
				);
				?>
			</p>
			<ul style="list-style:disc;margin-left:2em;">
				<?php foreach ( $problems as $problem ) : ?>
					<li>
						<strong><?php echo esc_html( $problem['label'] ); ?>:</strong>
						<?php echo esc_html( $problem['error'] ); ?>
						<?php if ( 'stale' === $problem['fallback'] ) : ?>
							<em><?php esc_html_e( '(the badge is still showing the last figure that did arrive from this platform)', 'b-testimonials-block' ); ?></em>
						<?php elseif ( 'typed' === $problem['fallback'] ) : ?>
							<em><?php esc_html_e( '(the badge is showing the rating you entered by hand, which is the intended fallback)', 'b-testimonials-block' ); ?></em>
						<?php else : ?>
							<em><?php esc_html_e( '(this platform has never answered, so its badge stays hidden until you type a score)', 'b-testimonials-block' ); ?></em>
						<?php endif; ?>
					</li>
				<?php endforeach; ?>
			</ul>
			<p>
				<a href="<?php echo esc_url( $settings ); ?>" class="button button-primary">
					<?php esc_html_e( 'Check Review Sources', 'b-testimonials-block' ); ?>
				</a>
				<a href="<?php echo esc_url( self::dismiss_url( $signature ) ); ?>" class="button">
					<?php esc_html_e( 'Dismiss', 'b-testimonials-block' ); ?>
				</a>
			</p>
		</div>
		<?php
	}

	private static function dismiss_url( $signature ) {
		return wp_nonce_url(
			add_query_arg(
				[
					'action'    => 'bpbtb_dismiss_source_health',
					'signature' => $signature,
					'redirect'  => rawurlencode( self::current_url() ),
				],
				admin_url( 'admin-post.php' )
			),
			'bpbtb_dismiss_source_health_' . $signature
		);
	}

	private static function current_url() {
		$uri = isset( $_SERVER['REQUEST_URI'] ) ? esc_url_raw( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';

		return $uri ? admin_url( ltrim( str_replace( (string) wp_parse_url( admin_url(), PHP_URL_PATH ), '', $uri ), '/' ) ) : admin_url();
	}

	public static function dismiss() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You are not allowed to do that.', 'b-testimonials-block' ), '', [ 'response' => 403 ] );
		}

		$signature = isset( $_GET['signature'] ) ? sanitize_key( wp_unslash( $_GET['signature'] ) ) : '';

		check_admin_referer( 'bpbtb_dismiss_source_health_' . $signature );

		if ( $signature ) {
			$dismissed = (array) get_user_meta( get_current_user_id(), self::DISMISSED, true );
			$dismissed = array_values( array_filter( $dismissed, 'is_string' ) );
			$dismissed[] = $signature;
			update_user_meta( get_current_user_id(), self::DISMISSED, array_slice( array_unique( $dismissed ), -10 ) );
		}

		$redirect = isset( $_GET['redirect'] ) && is_string( $_GET['redirect'] ) ? sanitize_url( wp_unslash( $_GET['redirect'] ) ) : '';

		wp_safe_redirect( $redirect ? $redirect : admin_url() );
		exit;
	}
	public static function register_test( $tests ) {
		$tests['direct']['bpbtb_review_sources'] = [
			'label' => __( 'Testimonials Block review platforms', 'b-testimonials-block' ),
			'test'  => [ __CLASS__, 'site_status_test' ],
		];

		return $tests;
	}
	public static function site_status_test() {
		$result = [
			'label'       => __( 'Your review platforms are answering', 'b-testimonials-block' ),
			'status'      => 'good',
			'badge'       => [
				'label' => __( 'Testimonials', 'b-testimonials-block' ),
				'color' => 'blue',
			],
			'description' => '<p>' . esc_html__( 'Every review platform you have connected returned its rating on the last check.', 'b-testimonials-block' ) . '</p>',
			'actions'     => '',
			'test'        => 'bpbtb_review_sources',
		];

		$problems = self::problems();

		if ( ! $problems ) {
			if ( ! class_exists( 'BPBTB_Review_Sources' ) ) {
				return $result;
			}

			$any = false;
			foreach ( array_keys( BPBTB_Review_Sources::platforms() ) as $slug ) {
				if ( BPBTB_Review_Sources::is_connected( $slug ) && BPBTB_Review_Sources::is_live_source( $slug ) ) {
					$any = true;
					break;
				}
			}

			if ( ! $any ) {
				$result['label']       = __( 'No review platforms are connected', 'b-testimonials-block' );
				$result['description'] = '<p>' . esc_html__( 'Nothing to check. Platform badges show the score you typed, and stay hidden without one. This is not a problem: it is only worth knowing if you expected a live score.', 'b-testimonials-block' ) . '</p>';
			}

			return $result;
		}

		$items    = '';
		$inventing = false;

		foreach ( $problems as $problem ) {
			if ( 'local' === $problem['fallback'] ) {
				$inventing = true;
			}

			$items .= '<li><strong>' . esc_html( $problem['label'] ) . ':</strong> ' . esc_html( $problem['error'] ) . '</li>';
		}

		$result['status']      = 'recommended';
		$result['label']       = __( 'A review platform is not answering', 'b-testimonials-block' );
		$result['description'] = '<p>' . esc_html(
			$inventing
				? __( 'A rating badge could not read its platform. A platform badge stays hidden on your pages until the platform answers or you type a score.', 'b-testimonials-block' )
				: __( 'A rating badge could not read its platform and is falling back to the last figure it had, or to the one you entered by hand. Nothing on the page is broken; the number is just not current.', 'b-testimonials-block' )
		) . '</p><ul>' . $items . '</ul>';
		$result['actions']     = sprintf(
			'<p><a href="%s" class="button button-primary">%s</a></p>',
			esc_url( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-review-sources' ) ),
			esc_html__( 'Check Review Sources', 'b-testimonials-block' )
		);

		return $result;
	}
}

BPBTB_Source_Health::init();
