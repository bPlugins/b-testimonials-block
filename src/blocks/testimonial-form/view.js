import { __ } from '@wordpress/i18n';
import { fetchFreshNonces, isNonceError } from '../../shared/freshNonces';
import ownEndpoint from '../../shared/utils/ownEndpoint';

const setMessage = ( form, text, type ) => {
	const msg = form.querySelector( '.bpbtb-tform-msg' );
	if ( ! msg ) {
		return;
	}
	msg.textContent = text;
	msg.className = `bpbtb-tform-msg is-${ type }`;
};

// The same limit as in includes/form-security.php. Checked here as well, because
// a server can drop the whole request when the photo is over its own limit.
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const submitForm = async ( form ) => {
	const submitBtn = form.querySelector( '.bpbtb-tform-submit' );
	const endpoint = ownEndpoint( window.bpbtbFormEndpoint, form.dataset.endpoint, 'bptmb/v1/submit' );

	// Nothing to post to: render.php fills this in, so an empty value means
	// stale cached markup rather than a visitor mistake.
	if ( ! endpoint ) {
		setMessage( form, __( 'This form is not available right now. Please reload the page.', 'b-testimonials-block' ), 'error' );
		return;
	}

	const data = new FormData( form );
	if ( data.get( 'image' )?.size > MAX_PHOTO_BYTES ) {
		setMessage( form, __( 'The photo is too large. Please choose one up to 2 MB, or send your review without it.', 'b-testimonials-block' ), 'error' );
		return;
	}

	// WordPress also reads the route from a field with this name.
	Array.from( data.keys() )
		.filter( ( key ) => /^\s*rest.route/i.test( key ) )
		.forEach( ( key ) => data.delete( key ) );
	const formNonce = data.get( 'nonce' ) || form.dataset.nonce || '';

	// Cookie-authenticated REST requests must carry the REST nonce, or
	// WordPress drops the current user to 0 for the duration of the
	// request -- which makes the form's own nonce fail to verify for
	// anyone logged in. Anonymous visitors are unaffected either way.
	const restNonce = form.dataset.restNonce || '';

	const send = async ( nonce, rest, credentials = 'same-origin' ) => {
		data.set( 'nonce', nonce );
		const res = await fetch( endpoint, {
			method: 'POST',
			body: data,
			headers: rest ? { 'X-WP-Nonce': rest } : {},
			credentials,
		} );
		return { res, json: await res.json() };
	};

	if ( submitBtn ) {
		submitBtn.disabled = true;
	}
	setMessage( form, '', '' );

	try {
		let { res, json } = await send( formNonce, restNonce );

		// A cached page can hold expired nonces and an expired form token:
		// get new ones and retry once.
		if ( isNonceError( json.code ) || 'bpbtb_stale' === json.code ) {
			const fresh = await fetchFreshNonces( endpoint, data.get( 'bpbtb_token' ) );
			if ( fresh ) {
				if ( fresh.token ) {
					data.set( 'bpbtb_token', fresh.token );
				}
				( { res, json } = await send( fresh.form, fresh.rest, 'omit' ) );
			}
		}

		if ( res.ok && json.success ) {
			setMessage( form, ( ! json.photoLost && form.dataset.success ) || json.message, 'success' );
			form.reset();
		} else if ( 'rest_cookie_invalid_nonce' === json.code ) {
			// A page cached long enough for the nonce to expire. WordPress's
			// own wording here ("Cookie check failed") means nothing to a
			// visitor, so say what actually helps.
			setMessage( form, __( 'This page has been open too long. Please reload and try again.', 'b-testimonials-block' ), 'error' );
		} else {
			setMessage( form, json.message || __( 'Submission failed.', 'b-testimonials-block' ), 'error' );
		}
	} catch ( err ) {
		setMessage( form, __( 'Submission failed. Please try again.', 'b-testimonials-block' ), 'error' );
	} finally {
		if ( submitBtn ) {
			submitBtn.disabled = false;
		}
	}
};

// One delegated listener rather than one per form.
//
// The form is rendered by React (shared/view), so it is not in the DOM when this
// script runs, and binding per element meant racing that mount -- three attempts
// over half a second, which a page carrying every block in the plugin loses. A
// form that lost the race submitted natively, and because it posts to the page
// URL, WordPress read its `name` field as the post-slug query var and served the
// 404 template. Delegation cannot be early or late: the listener is on the
// document before any form exists and catches every one that ever appears.
//
// Capture phase, so nothing that stops propagation in between can let the native
// submit through.
document.addEventListener(
	'submit',
	( e ) => {
		const form = e.target?.closest?.( '.bpbtb-tform' );
		if ( ! form ) {
			return;
		}

		e.preventDefault();
		submitForm( form );
	},
	true
);
