
import { reducedMotion } from '../../shared/utils/reducedMotion';

const format = ( num, decimals ) =>
	decimals > 0 ? num.toFixed( decimals ) : Math.round( num ).toLocaleString();

const animateEl = ( el ) => {
	const target = parseFloat( el.dataset.number ) || 0;
	const decimals = parseInt( el.dataset.decimals, 10 ) || 0;
	const duration = 1500;
	const start = performance.now();

	const tick = ( now ) => {
		const p = Math.min( 1, ( now - start ) / duration );
		const eased = 0.5 - Math.cos( Math.PI * p ) / 2; // easeInOut
		el.textContent = format( target * eased, decimals );
		if ( p < 1 ) {
			requestAnimationFrame( tick );
		} else {
			el.textContent = format( target, decimals );
		}
	};

	requestAnimationFrame( tick );
};

const initStats = () => {
	// Less movement asked for: the final numbers are on the page already.
	if ( reducedMotion() ) {
		return;
	}

	const numbers = [ ...document.querySelectorAll( '.bpbtb-testimonial-stats[data-animate="1"] .bpbtb-ts-number' ) ]
		.filter( ( el ) => ! el.dataset.bound );

	if ( ! numbers.length ) {
		return;
	}

	numbers.forEach( ( el ) => {
		el.dataset.bound = '1';
	} );

	if ( ! ( 'IntersectionObserver' in window ) ) {
		numbers.forEach( animateEl );
		return;
	}

	const io = new IntersectionObserver( ( entries ) => {
		entries.forEach( ( entry ) => {
			if ( entry.isIntersecting ) {
				animateEl( entry.target );
				io.unobserve( entry.target );
			}
		} );
	}, { threshold: 0.4 } );

	numbers.forEach( ( el ) => io.observe( el ) );
};

// The stats grid is rendered by React (shared/view) at its own pace, so wait for
// each block's numbers instead of guessing how long a slow device needs.
const bindStats = () => {
	initStats();

	document.querySelectorAll( '.wp-block-bptmb-testimonial-stats' ).forEach( ( block ) => {
		if ( block.querySelector( '.bpbtb-ts-number' ) ) {
			return;
		}

		new MutationObserver( ( changes, observer ) => {
			if ( block.querySelector( '.bpbtb-ts-number' ) ) {
				observer.disconnect();
				initStats();
			}
		} ).observe( block, { childList: true, subtree: true } );
	} );
};

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', bindStats );
} else {
	bindStats();
}
