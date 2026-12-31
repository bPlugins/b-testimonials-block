
import { star } from './icons';

/**
 * Render a 0-5 star rating, supporting fractions.
 *
 * Each star is a grey base with the coloured star layered on top and clipped to
 * the portion that should be filled, so any fraction works -- 4.5, 4.3, 3.75 --
 * not just halves. Previously this compared `i <= value`, which snapped every
 * rating down to a whole star and made fractional values invisible.
 *
 * @param {number} value Rating from 0 to 5.
 * @param {string} color Fill colour for the earned portion.
 * @return {Array} Star elements.
 */
export const getStar = (value, color) => {
    const score = Math.max(0, Math.min(5, parseFloat(value) || 0));
    const rating = [];

    for (let i = 1; i <= 5; i++) {
        // How much of this particular star is earned, as a percentage.
        const filled = Math.max(0, Math.min(1, score - (i - 1))) * 100;

        rating.push(
            <span key={i} className="bpbtbStar">
                {star('#ccc')}

                {filled > 0 && (
                    <span className="bpbtbStarFill" style={{ width: `${filled}%` }}>
                        {star(color)}
                    </span>
                )}
            </span>
        );
    }

    return rating;
}

const defaultTheme = {
    padding: { top: "10px", right: "15px", bottom: "10px", left: "15px" },
    image: { width: "70", height: "70" },
    imgBorder: { width: "1px", style: "solid", color: "#C6C6C652", radius: '50%' },

}

export const checkTheme = (val, border) => {

    if (val === 'default') {
        return defaultTheme;
    }

    if (val === 'theme_1') {
        return {
            ...defaultTheme,
            image: { width: "70", height: "70" },
            imgBorder: { width: border?.width, style: border?.style, color: border?.color, side: "all", radius: "50%" }
        }
    }

    if (val === 'theme_2') {
        return {
            ...defaultTheme,
            expandedColors: { bg: "#fbfbfb00" }
        }
    }

    if (val === 'theme_3') {
        return defaultTheme;
    }

    if (val === 'theme_4') {
        return {
            ...defaultTheme,
            padding: { top: "0px", right: "0px", bottom: "0px", left: "0px" },
            image: { width: "70", height: "70" },
            quoteIcon: { size: 23 }
        }
    }

    if (val === 'theme_5') {
        return {
            ...defaultTheme,
            imgBorder: { width: "4px", style: "solid", color: "#C6C6C652", radius: '1px' },
            quoteIcon: { size: 15 },

        }
    }
}

export const htmlTagsStrip = (str) => {
    if (!str || typeof str !== 'string') return '';
    return str.replace(/(<([^>]+)>)/ig, '');
}

export const getVideoEmbed = ( url, options = {} ) => {
	if ( ! url ) return '';

	// Embed is only ever injected after the poster is clicked (see VideoCard),
	// so `autoplay` here means "start as soon as the click swaps it in", not
	// "play on page load" -- that click is the user gesture browsers require
	// before they'll allow audible autoplay at all.
	const {
		autoplay = true,
		loop = false,
		muted = false,
		controls = true,
	} = options;

	const ytMatch = url.match( /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/ );
	if ( ytMatch && ytMatch[ 1 ] ) {
		const videoId = ytMatch[ 1 ];
		const params = new URLSearchParams( {
			autoplay: autoplay ? '1' : '0',
			controls: controls ? '1' : '0',
			mute: muted ? '1' : '0',
		} );
		if ( loop ) {
			// YouTube only loops a single video when `playlist` repeats its own id.
			params.set( 'loop', '1' );
			params.set( 'playlist', videoId );
		}
		return `<iframe src="https://www.youtube.com/embed/${ videoId }?${ params.toString() }" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
	}

	const vimeoMatch = url.match( /vimeo\.com\/(?:video\/)?(\d+)/ );
	if ( vimeoMatch && vimeoMatch[ 1 ] ) {
		const params = new URLSearchParams( {
			autoplay: autoplay ? '1' : '0',
			controls: controls ? '1' : '0',
			muted: muted ? '1' : '0',
			loop: loop ? '1' : '0',
		} );
		return `<iframe src="https://player.vimeo.com/video/${ vimeoMatch[ 1 ] }?${ params.toString() }" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
	}

	// This string becomes live HTML, and kses does not touch text inside an
	// attribute value, so a URL like `x" onerror="...` would add an event
	// handler. Only a real http(s) address is used, and it is escaped anyway.
	const src = safeHttpUrl( url );
	if ( ! src ) return '';

	const videoAttrs = [
		controls && 'controls',
		autoplay && 'autoplay',
		loop && 'loop',
		muted && 'muted',
	].filter( Boolean ).join( ' ' );

	return `<video src="${ escapeAttr( src ) }" ${ videoAttrs }></video>`;
};

/**
 * Escape a value for use inside a double quoted HTML attribute.
 *
 * @param {string} value
 * @return {string}
 */
export const escapeAttr = ( value ) =>
	String( value )
		.replace( /&/g, '&amp;' )
		.replace( /"/g, '&quot;' )
		.replace( /'/g, '&#39;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );

/**
 * The URL if it is http or https, resolved against the page, else "".
 * Blocks javascript:, data: and anything else that is not a web address.
 *
 * @param {string} url
 * @param {Array}  extra Other allowed protocols, e.g. [ 'mailto:' ].
 * @return {string}
 */
export const safeHttpUrl = ( url, extra = [] ) => {
	if ( ! url || 'string' !== typeof url ) return '';

	try {
		const base =
			'undefined' !== typeof window ? window.location.href : 'https://example.com/';
		const parsed = new URL( url.trim(), base );

		return [ 'http:', 'https:', ...extra ].includes( parsed.protocol )
			? parsed.href
			: '';
	} catch ( e ) {
		return '';
	}
};