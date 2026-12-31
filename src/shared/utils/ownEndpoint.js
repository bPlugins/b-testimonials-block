// Whether an address is one REST route of this site and nothing else. Any query
// argument besides these two could send the request to another route.
const isOwnRoute = ( address, route ) => {
	try {
		const url = new URL( address, window.location.href );
		const args = Array.from( url.searchParams.keys() );
		const plain = url.searchParams.get( 'rest_route' );

		return (
			url.origin === window.location.origin &&
			args.every( ( arg ) => 'rest_route' === arg || 'lang' === arg ) &&
			new Set( args ).size === args.length &&
			( null === plain ? url.pathname.endsWith( `/${ route }` ) : `/${ route }` === plain )
		);
	} catch ( err ) {
		return false;
	}
};

/**
 * Where a visitor's data is sent: the address PHP printed. A page cached before
 * 1.0.8 has none, so there the address in the markup is used, if it is this
 * plugin's own route.
 *
 * @param {string} printed Address from PHP. An element with that id is not one.
 * @param {string} typed   Address from the block markup.
 * @param {string} route   The plugin's REST route.
 * @return {string} The address, or an empty string.
 */
const ownEndpoint = ( printed, typed, route ) => {
	if ( 'string' === typeof printed ) {
		return printed;
	}

	return typed && isOwnRoute( typed, route ) ? typed : '';
};

export default ownEndpoint;
