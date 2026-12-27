<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class BPBTB_Import_Export_Page {
	const PAGE_SLUG = 'bpbtb-import-export';
	const NONCE     = 'bpbtb_import_export';
	const MAX_CSV_BYTES = 5242880; // 5 MB.
	public static function init() {
		add_action( 'admin_menu', [ __CLASS__, 'add_page' ] );
		add_action( 'admin_init', [ __CLASS__, 'handle_export' ] );
		add_action( 'admin_post_bpbtb_run_import', [ __CLASS__, 'handle_import' ] );
		add_action( 'admin_post_bpbtb_import_csv', [ __CLASS__, 'handle_csv_upload' ] );
	}

	/**
	 * Register the submenu page.
	 */
	public static function add_page() {
		add_submenu_page(
			'edit.php?post_type=testimonial',
			__( 'Import / Export', 'b-testimonials-block' ),
			__( 'Import / Export', 'b-testimonials-block' ),
			'manage_options',
			self::PAGE_SLUG,
			[ __CLASS__, 'render' ]
		);
	}

	private static function url( $args = [] ) {
		return add_query_arg(
			array_merge(
				[
					'post_type' => 'testimonial',
					'page'      => self::PAGE_SLUG,
				],
				$args
			),
			admin_url( 'edit.php' )
		);
	}

	/**
	 * Guard shared by every action on this screen.
	 */
	private static function require_permission() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You are not allowed to import or export testimonials.', 'b-testimonials-block' ), '', [ 'response' => 403 ] );
		}

		check_admin_referer( self::NONCE );
	}

	/**
	 * Import from one of the detected plugins.
	 */
	public static function handle_import() {
		self::require_permission();

		// phpcs:ignore WordPress.Security.NonceVerification.Missing -- Checked in require_permission().
		$slug    = isset( $_POST['source'] ) ? sanitize_key( wp_unslash( $_POST['source'] ) ) : '';
		$sources = BPBTB_Import_Sources::all();

		if ( ! isset( $sources[ $slug ] ) ) {
			wp_safe_redirect( self::url( [ 'bpbtb_error' => 'unknown-source' ] ) );
			exit;
		}

		$result = BPBTB_Import_Sources::import( $slug );

		wp_safe_redirect(
			self::url(
				[
					'bpbtb_done'     => 'import',
					'bpbtb_source'   => $slug,
					'bpbtb_imported' => (int) $result['imported'],
					'bpbtb_skipped'  => (int) $result['skipped'],
				]
			)
		);
		exit;
	}

	/**
	 * Import an uploaded CSV.
	 */
	public static function handle_csv_upload() {
		self::require_permission();

		// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized, WordPress.Security.NonceVerification.Missing -- $_FILES, validated below; nonce checked in require_permission().
		$file = isset( $_FILES['bpbtb_csv'] ) ? $_FILES['bpbtb_csv'] : null;

		if ( ! $file || ! is_string( $file['tmp_name'] ?? null ) || ! is_uploaded_file( $file['tmp_name'] ) ) {
			wp_safe_redirect( self::url( [ 'bpbtb_error' => 'no-file' ] ) );
			exit;
		}

		if ( (int) ( $file['size'] ?? 0 ) > self::MAX_CSV_BYTES ) {
			wp_safe_redirect( self::url( [ 'bpbtb_error' => 'too-big' ] ) );
			exit;
		}
		// By name only: PHP takes a CSV with a link in it for HTML. The file is read, never stored.
		$check = wp_check_filetype(
			sanitize_file_name( is_string( $file['name'] ?? null ) ? $file['name'] : '' ),
			[
				'csv' => 'text/csv',
				'txt' => 'text/plain',
			]
		);

		if ( ! $check['ext'] || false !== strpos( (string) file_get_contents( $file['tmp_name'] ), "\0" ) ) {
			wp_safe_redirect( self::url( [ 'bpbtb_error' => 'not-csv' ] ) );
			exit;
		}

		$rows   = [];
		$handle = fopen( $file['tmp_name'], 'r' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- an uploaded temp file, read line by line rather than held in memory.

		if ( ! $handle ) {
			wp_safe_redirect( self::url( [ 'bpbtb_error' => 'unreadable' ] ) );
			exit;
		}

		while ( false !== ( $cells = fgetcsv( $handle, 0, ',', '"', '' ) ) ) {
			if ( [ null ] === $cells ) {
				continue;
			}

			foreach ( $cells as $c => $cell ) {
				if ( is_string( $cell ) && strlen( $cell ) > 1 && "'" === $cell[0] && false !== strpos( "=+-@\t\r", $cell[1] ) ) {
					$cells[ $c ] = substr( $cell, 1 );
				}
			}

			$rows[] = $cells;
		}

		fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose

		$result = BPBTB_Import_Sources::import_csv_rows( $rows );

		if ( ! empty( $result['error'] ) ) {
			wp_safe_redirect(
				self::url(
					[
						'bpbtb_error' => $result['error'],
					]
				)
			);
			exit;
		}

		wp_safe_redirect(
			self::url(
				[
					'bpbtb_done'     => 'csv',
					'bpbtb_imported' => (int) $result['imported'],
					'bpbtb_skipped'  => (int) $result['skipped'],
					'bpbtb_out_of'   => (int) ( $result['out_of'] ?? 5 ),
				]
			)
		);
		exit;
	}

	public static function handle_export() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Checked in require_permission().
		if ( ! isset( $_GET['bpbtb_export'] ) || 'csv' !== sanitize_key( wp_unslash( $_GET['bpbtb_export'] ) ) ) {
			return;
		}

		self::require_permission();

		$rows = BPBTB_Import_Sources::export_rows();

		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename=testimonials-' . gmdate( 'Y-m-d' ) . '.csv' );

		$out = fopen( 'php://output', 'w' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen -- streaming a download.

		echo "\xEF\xBB\xBF";

		foreach ( $rows as $row ) {
			fputcsv( $out, $row, ',', '"', '' );
		}

		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose
		exit;
	}

	/**
	 * Report the outcome of the last action.
	 */
	private static function render_notices() {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only display of our own redirect args.
		$done  = isset( $_GET['bpbtb_done'] ) ? sanitize_key( wp_unslash( $_GET['bpbtb_done'] ) ) : '';
		$error = isset( $_GET['bpbtb_error'] ) ? sanitize_key( wp_unslash( $_GET['bpbtb_error'] ) ) : '';

		if ( 'refreshed' === $done ) {
			printf(
				'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
				esc_html__( 'Fetched again from the platform.', 'b-testimonials-block' )
			);

			return;
		}

		if ( $done ) {
			$imported = isset( $_GET['bpbtb_imported'] ) ? absint( $_GET['bpbtb_imported'] ) : 0;
			$skipped  = isset( $_GET['bpbtb_skipped'] ) ? absint( $_GET['bpbtb_skipped'] ) : 0;

			$message = sprintf(
				/* translators: %s: number of testimonials imported. */
				_n( '%s testimonial imported.', '%s testimonials imported.', $imported, 'b-testimonials-block' ),
				number_format_i18n( $imported )
			);

			if ( $skipped ) {
				$message .= ' ' . sprintf(
					/* translators: %s: number of rows skipped. */
					_n( '%s was left out: it is already here or empty.', '%s were left out: they are already here or empty.', $skipped, 'b-testimonials-block' ),
					number_format_i18n( $skipped )
				);
			}

			$out_of = isset( $_GET['bpbtb_out_of'] ) ? absint( $_GET['bpbtb_out_of'] ) : 5;

			if ( $imported && in_array( $out_of, [ 10, 100 ], true ) ) {
				$message .= ' ' . sprintf(
					/* translators: %s: the highest rating of the scale, 10 or 100. */
					__( 'The ratings in this file were read as out of %s and turned into stars out of 5.', 'b-testimonials-block' ),
					number_format_i18n( $out_of )
				);
			}

			if ( ! $imported && ! $skipped ) {
				$message = __( 'Nothing to import: no usable rows were found.', 'b-testimonials-block' );
			}

			printf(
				'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
				esc_html( $message )
			);
		}

		if ( $error ) {
			$messages = [
				'unknown-source' => __( 'That import source is not available.', 'b-testimonials-block' ),
				'no-file'        => __( 'Choose a CSV file first.', 'b-testimonials-block' ),
				'too-big'        => __( 'That file is larger than 5 MB. Split it and try again.', 'b-testimonials-block' ),
				'not-csv'        => __( 'That does not look like a CSV file.', 'b-testimonials-block' ),
				'unreadable'     => __( 'That file could not be read.', 'b-testimonials-block' ),
				'no-rows'        => __( 'That file has no rows under its header.', 'b-testimonials-block' ),
				'no-columns'     => __( 'No column in that file looks like a name or a review. Expected a header row with columns such as Name, Review and Rating.', 'b-testimonials-block' ),
			];

			$message = $messages[ $error ] ?? __( 'Something went wrong.', 'b-testimonials-block' );

			printf(
				'<div class="notice notice-error is-dismissible"><p>%s</p></div>',
				esc_html( $message )
			);
		}
		// phpcs:enable WordPress.Security.NonceVerification.Recommended
	}

	/**
	 * Render the screen.
	 */
	public static function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$survey = BPBTB_Import_Sources::survey();
		?>
		<div class="bpbtb-admin-page">

			<?php BPBTB_Admin_Menu::render_header(); ?>

			<div class="bpbtb-admin-main">
				<div class="bpbtb-admin-wrap">

					<?php
					self::render_notices();
					?>

					<header class="bpbtb-hero">
						<h1><?php esc_html_e( 'Import / Export Testimonials', 'b-testimonials-block' ); ?></h1>
					</header>

			<h2><?php esc_html_e( 'Import from another plugin', 'b-testimonials-block' ); ?></h2>

			<?php if ( empty( $survey ) ) : ?>
				<p>
					<?php esc_html_e( 'No testimonials from another plugin were found on this site. Strong Testimonials, Real Testimonials, Site Reviews and WooCommerce product reviews are detected automatically, including when the other plugin has been deactivated.', 'b-testimonials-block' ); ?>
				</p>
			<?php else : ?>
				<p>
					<?php esc_html_e( 'Nothing is changed or removed in the other plugin. You can run an import again later to pick up anything added since. Testimonials already imported are left alone rather than duplicated.', 'b-testimonials-block' ); ?>
				</p>

				<table class="widefat striped" style="max-width:820px;">
					<thead>
						<tr>
							<th><?php esc_html_e( 'Source', 'b-testimonials-block' ); ?></th>
							<th><?php esc_html_e( 'Found', 'b-testimonials-block' ); ?></th>
							<th><?php esc_html_e( 'Already imported', 'b-testimonials-block' ); ?></th>
							<th></th>
						</tr>
					</thead>
					<tbody>
					<?php foreach ( $survey as $slug => $row ) : ?>
						<tr>
							<td><strong><?php echo esc_html( $row['label'] ); ?></strong></td>
							<td><?php echo esc_html( number_format_i18n( $row['available'] ) ); ?></td>
							<td><?php echo esc_html( number_format_i18n( $row['imported'] ) ); ?></td>
							<td>
								<?php if ( class_exists( 'BPBTB_Review_Import' ) && isset( BPBTB_Review_Import::platforms()[ $slug ] ) ) : ?>
									<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline;">
										<?php wp_nonce_field( self::NONCE ); ?>
										<input type="hidden" name="action" value="bpbtb_refresh_reviews" />
										<input type="hidden" name="platform" value="<?php echo esc_attr( $slug ); ?>" />
										<button type="submit" class="button" title="<?php esc_attr_e( 'Fetch again from the platform instead of using the cached copy.', 'b-testimonials-block' ); ?>">
											<?php esc_html_e( 'Refresh', 'b-testimonials-block' ); ?>
										</button>
									</form>
								<?php endif; ?>
								<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="display:inline;">
									<?php wp_nonce_field( self::NONCE ); ?>
									<input type="hidden" name="action" value="bpbtb_run_import" />
									<input type="hidden" name="source" value="<?php echo esc_attr( $slug ); ?>" />
									<button type="submit" class="button button-primary">
										<?php
										echo esc_html(
											$row['imported'] >= $row['available']
												? __( 'Check for new', 'b-testimonials-block' )
												: __( 'Import', 'b-testimonials-block' )
										);
										?>
									</button>
								</form>
							</td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
			<?php endif; ?>

			<?php if ( class_exists( 'BPBTB_Review_Import' ) ) : ?>
				<h2><?php esc_html_e( 'Import from Facebook', 'b-testimonials-block' ); ?></h2>
				<table class="widefat striped" style="max-width:820px;">
					<tbody>
					<?php foreach ( BPBTB_Review_Import::platforms() as $bpbtb_slug => $bpbtb_label ) : ?>
						<?php
						$bpbtb_ready = BPBTB_Review_Import::is_connected( $bpbtb_slug );
						$bpbtb_error = BPBTB_Review_Import::remember_error( $bpbtb_slug );
						?>
						<tr>
							<td style="width:220px;"><strong><?php echo esc_html( $bpbtb_label ); ?></strong></td>
							<td>
								<?php if ( ! $bpbtb_ready ) : ?>
									<?php esc_html_e( 'Not connected.', 'b-testimonials-block' ); ?>
									<a href="<?php echo esc_url( admin_url( 'edit.php?post_type=testimonial&page=bpbtb-review-sources' ) ); ?>">
										<?php esc_html_e( 'Add your credentials on the Review Sources screen', 'b-testimonials-block' ); ?>
									</a>
									<?php esc_html_e( 'These are the same ones the rating badges use.', 'b-testimonials-block' ); ?>
								<?php elseif ( $bpbtb_error ) : ?>
									<span style="color:#b32d2e;"><?php echo esc_html( $bpbtb_error ); ?></span>
								<?php else : ?>
									<?php esc_html_e( 'Connected. Reviews appear in the table above when there are any to import.', 'b-testimonials-block' ); ?>
								<?php endif; ?>
							</td>
						</tr>
					<?php endforeach; ?>
					</tbody>
				</table>
				<p class="description" style="max-width:820px;">
					<?php
					esc_html_e(
						'Facebook returns recommendations for a Page you administer; those with no written text are skipped, because a bare thumbs-up is not a testimonial.',
						'b-testimonials-block'
					);
					?>
				</p>

				<hr />
			<?php endif; ?>

			<h2><?php esc_html_e( 'Import a CSV', 'b-testimonials-block' ); ?></h2>
			<p>
				<?php esc_html_e( 'The first row must be a header. Columns are matched by name, so Name, Author, Client or Reviewer all work, as do Review, Text, Testimonial or Feedback, and Rating, Stars or Score. Anything unrecognised is ignored.', 'b-testimonials-block' ); ?>
			</p>
			<p class="description">
				<?php
				printf(
					/* translators: %s: comma-separated list of column names. */
					esc_html__( 'Recognised columns: %s', 'b-testimonials-block' ),
					esc_html( implode( ', ', BPBTB_Import_Sources::csv_columns() ) )
				);
				?>
			</p>
			<form method="post" enctype="multipart/form-data" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<?php wp_nonce_field( self::NONCE ); ?>
				<input type="hidden" name="action" value="bpbtb_import_csv" />
				<input type="file" name="bpbtb_csv" accept=".csv,text/csv,text/plain" required />
				<button type="submit" class="button"><?php esc_html_e( 'Import CSV', 'b-testimonials-block' ); ?></button>
			</form>

			<hr />

			<h2><?php esc_html_e( 'Export', 'b-testimonials-block' ); ?></h2>
			<p><?php esc_html_e( 'Download every testimonial as a CSV: for a backup, for a spreadsheet, or to move to another site.', 'b-testimonials-block' ); ?></p>
			<p>
				<a class="button" href="<?php echo esc_url( wp_nonce_url( self::url( [ 'bpbtb_export' => 'csv' ] ), self::NONCE ) ); ?>">
					<?php esc_html_e( 'Export CSV', 'b-testimonials-block' ); ?>
				</a>
			</p>

				</div><?php // .bpbtb-admin-wrap ?>
			</div><?php // .bpbtb-admin-main ?>
		</div><?php // .bpbtb-admin-page ?>
		<?php
	}
}

BPBTB_Import_Export_Page::init();
