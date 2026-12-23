// Visitors' data only goes to this site, or to the address PHP printed.
const isOwnUrl = ( url, printed ) =>
	url === printed || new URL( url, window.location.href ).origin === window.location.origin;

export default isOwnUrl;
