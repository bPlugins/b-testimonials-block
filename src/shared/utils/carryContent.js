import { getBlockType } from '@wordpress/blocks';
import { htmlTagsStrip } from './functions';
import { isSampleSection } from './sampleData';

// Set by the author and named the same in every testimonial layout.
const STYLES = [
	'align',
	'className',
	'nameColor',
	'degColor',
	'textColor',
	'starIconColor',
	'background',
	'cardWash',
	'cardWashColor',
	'cardWashStrength',
	'cardHoverBg',
	'cardHoverBorderColor',
	'brandColor',
	'surfaceColor',
	'borderColor',
	'titleColor',
	'bodyColor',
	'mutedColor',
	'ratingColor',
	'trackColor',
];

// Here `sample` is about the block's own figures, not about its items.
const FIGURES = [ 'bptmb/rating-summary', 'bptmb/review-badge-widget', 'bptmb/verified-buyer-badge' ];

const CASE_STUDY = 'bptmb/case-study-card';

const same = ( a, b ) => JSON.stringify( a ) === JSON.stringify( b );
const defaultOf = ( name, key ) => getBlockType( name )?.attributes?.[ key ]?.default;
const holdsReviews = ( name ) => 'reviewText' in ( defaultOf( name, 'items' )?.[ 0 ] || {} );

// The items the author typed: no samples and nothing the block came with.
const ownItems = ( { name, attributes: { items = [], sample } } ) => {
	if ( sample && ! FIGURES.includes( name ) ) {
		return [];
	}
	const defaults = defaultOf( name, 'items' ) || [];

	return items.filter(
		( item ) => ! ( item.sample && ! item.videoUrl ) && ! defaults.some( ( other ) => same( other, item ) )
	);
};

// A case study keeps its text in sections, the other layouts in reviewText.
const fromCaseStudy = ( item ) => {
	const text = ( item.sections || [] )
		.filter( ( section ) => section.content && ! isSampleSection( section ) )
		.map( ( section ) => section.content )
		.join( ' ' );

	return text && text !== htmlTagsStrip( item.reviewText || '' ) ? { ...item, reviewText: text } : item;
};
const toCaseStudy = ( item ) =>
	item.sections?.some( ( { title } ) => title )
		? item
		: { ...item, sections: [ { title: '', content: htmlTagsStrip( item.reviewText || '' ) } ] };

/**
 * What the author made in one layout, as attributes for another one.
 *
 * @param {Object} source Block that is replaced.
 * @param {string} target Name of the new block.
 * @return {Object} Attributes, empty when the two layouts have nothing in common.
 */
export const carriedAttributes = ( source, target ) => {
	if ( ! source || ! holdsReviews( source.name ) || ! holdsReviews( target ) ) {
		return {};
	}

	const { attributes } = source;
	const known = getBlockType( target ).attributes;
	const carried = {};

	STYLES.forEach( ( key ) => {
		const value = attributes[ key ];
		if ( known[ key ] && undefined !== value && ! same( value, defaultOf( source.name, key ) ) ) {
			carried[ key ] = value;
		}
	} );

	if ( 'cpt' === attributes.dataSource && known.dataSource ) {
		carried.dataSource = 'cpt';
		carried.query = attributes.query;
	}

	const items = ownItems( source );
	if ( items.length ) {
		carried.items = items.map( ( item ) => {
			const full = { img: { url: '' }, deg: '', ...( CASE_STUDY === source.name ? fromCaseStudy( item ) : item ) };
			delete full.sample;

			return CASE_STUDY === target ? toCaseStudy( full ) : full;
		} );
		if ( known.sample && ! FIGURES.includes( target ) ) {
			carried.sample = false;
		}
	}

	return carried;
};

/**
 * Whether the author's content has no place in the new layout.
 *
 * @param {Object} source Block that is replaced.
 * @param {string} target Name of the new block.
 * @return {boolean} True when it would be gone.
 */
export const losesContent = ( source, target ) => {
	if ( ! source || ( holdsReviews( source.name ) && holdsReviews( target ) ) ) {
		return false;
	}
	const { logos, beforeImg, afterImg, dataSource } = source.attributes;

	return (
		( 'cpt' !== dataSource && ownItems( source ).length > 0 ) ||
		( !! logos && ! same( logos, defaultOf( source.name, 'logos' ) ) ) ||
		!! beforeImg?.url ||
		!! afterImg?.url
	);
};
