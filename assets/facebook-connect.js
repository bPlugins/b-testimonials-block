/**
 * "Connect with Facebook" on the Review Sources screen.
 *
 * The state is asked for from the server, so the value the popup carries is
 * one the server minted and will recognise. Settings come from
 * bpbtbFacebookConnect, printed by BPBTB_Facebook_Connect::assets().
 */
( function () {
	var cfg = window.bpbtbFacebookConnect;
	var btn = document.getElementById( 'bpbtb-fb-connect' );
	var out = document.getElementById( 'bpbtb-fb-status' );

	if ( ! cfg || ! btn ) {
		return;
	}

	function say( text ) {
		if ( out ) {
			out.textContent = text;
		}
	}

	function post( action, body ) {
		body = body || {};
		body.action = action;
		body.nonce = cfg.nonce;

		return window.fetch( cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams( body ).toString()
		} ).then( function ( r ) {
			return r.json();
		} );
	}

	btn.addEventListener( 'click', function () {
		btn.disabled = true;
		say( cfg.i18n.opening );

		post( 'bpbtb_facebook_state' ).then( function ( res ) {
			if ( ! res || ! res.success ) {
				throw new Error( ( res && res.data && res.data.message ) || cfg.i18n.failed );
			}

			var width = 670;
			var height = 560;
			var left = Math.max( 0, ( window.screen.width - width ) / 2 );
			var top = Math.max( 0, ( window.screen.height - height ) / 2 );

			var win = window.open(
				res.data.url,
				'bpbtb_facebook_login',
				'width=' + width + ',height=' + height + ',top=' + top + ',left=' + left + ',resizable=yes,scrollbars=yes'
			);

			if ( ! win ) {
				throw new Error( cfg.i18n.blocked );
			}

			say( cfg.i18n.waiting );

			// Polling for the popup to close is the only signal available:
			// the bridge is on another origin, so it cannot postMessage back
			// and its document cannot be read from here.
			var poll = window.setInterval( function () {
				if ( ! win.closed ) {
					return;
				}

				window.clearInterval( poll );
				say( cfg.i18n.finishing );

				post( 'bpbtb_facebook_token', { state: res.data.state } ).then( function ( done ) {
					if ( done && done.success ) {
						say( cfg.i18n.done );
						window.location.reload();
						return;
					}

					btn.disabled = false;
					say( ( done && done.data && done.data.message ) || cfg.i18n.failed );
				} ).catch( function () {
					btn.disabled = false;
					say( cfg.i18n.failed );
				} );
			}, 500 );
		} ).catch( function ( e ) {
			btn.disabled = false;
			say( e.message || cfg.i18n.failed );
		} );
	} );
}() );
