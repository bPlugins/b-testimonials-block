/**
 * Buttons of the plugin's two admin notices: the review request and the
 * pending submissions count. Enqueued only on a screen that shows one of them.
 */
( function () {
	function post( body, keepalive ) {
		window.fetch( window.ajaxurl, {
			method: 'POST',
			credentials: 'same-origin',
			keepalive: !! keepalive,
			body: body,
		} );
	}

	var review = document.querySelector( '.bpbtb-review-notice' );

	if ( review ) {
		var respond = function ( answer ) {
			var body = new FormData();
			body.append( 'action', 'bpbtb_review_respond' );
			body.append( 'answer', answer );
			body.append( 'nonce', review.dataset.nonce );

			// keepalive, so the answer still arrives when the click opens a link.
			post( body, true );
		};

		review.addEventListener( 'click', function ( e ) {
			// The core dismiss cross counts as "maybe later", not as a refusal.
			if ( e.target.closest( '.notice-dismiss' ) ) {
				respond( 'later' );
				return;
			}

			var target = e.target.closest( '[data-bpbtb-review]' );

			if ( ! target ) {
				return;
			}

			respond( target.dataset.bpbtbReview );

			// The review and support buttons are real links and must still open.
			if ( ! target.getAttribute( 'href' ) || '#' === target.getAttribute( 'href' ) ) {
				e.preventDefault();
			}

			review.parentNode.removeChild( review );
		} );
	}

	var pending = document.getElementById( 'bpbtb-pending-submissions-notice' );

	if ( pending ) {
		pending.addEventListener( 'click', function ( e ) {
			if ( ! e.target.closest( '.notice-dismiss' ) ) {
				return;
			}

			var body = new URLSearchParams();
			body.set( 'action', 'bpbtb_dismiss_submissions_notice' );
			body.set( 'nonce', pending.getAttribute( 'data-nonce' ) );
			body.set( 'count', pending.getAttribute( 'data-count' ) );
			post( body );
		} );
	}
}() );
