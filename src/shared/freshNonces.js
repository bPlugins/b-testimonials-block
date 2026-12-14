// A page served from a cache can outlive the nonces printed in it. When the
// server rejects one, the view scripts ask for new ones here and retry once.
export const isNonceError = ( code ) =>
	'rest_cookie_invalid_nonce' === code || 'bpbtb_invalid_nonce' === code;

export const fetchFreshNonces = async ( submitUrl ) => {
	try {
		const res = await fetch( submitUrl.replace( /submit(-nps)?$/, 'nonces' ), {
			credentials: 'omit',
			cache: 'no-store',
		} );
		const json = res.ok ? await res.json() : null;
		return json && json.rest ? json : null;
	} catch ( err ) {
		return null;
	}
};
