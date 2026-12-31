import { createBlock, getBlockType, getBlockVariations } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import { carriedAttributes } from './carryContent';

// The editor would set the ID right after and make it an Undo step of its own.
const withId = ( block ) => {
	block.attributes.cId = block.clientId.substring( 0, 10 );

	return block;
};

/**
 * Create the outer Testimonials block.
 *
 * @param {Object}  attributes Its attributes.
 * @param {boolean} isClassic  Classic mode, or the layout choice.
 * @param {Array}   children   The layout inside.
 */
export const createMainBlock = ( attributes, isClassic, children = [] ) =>
	withId( createBlock( 'bptmb/b-testimonials', { ...attributes, useClassicEditor: isClassic, isLegacyBlock: isClassic }, children ) );

/**
 * Create a layout block with its labels in the site's language.
 *
 * block.json defaults cannot be translated, and changing them would change the
 * wording on blocks that are already published, so only new blocks get these.
 *
 * @param {string} name   Block name.
 * @param {Object} source Block it replaces, whose testimonials and colours move along.
 */
export const createLayoutBlock = ( name, source ) => {
	const labels = {
		lowLabel: __( 'Not likely', 'b-testimonials-block' ),
		highLabel: __( 'Very likely', 'b-testimonials-block' ),
		col1Header: __( 'Customer', 'b-testimonials-block' ),
		col2Header: __( 'Rating', 'b-testimonials-block' ),
		col3Header: __( 'Review', 'b-testimonials-block' ),
		beforeLabel: __( 'Before', 'b-testimonials-block' ),
		afterLabel: __( 'After', 'b-testimonials-block' ),
		formTitle: __( 'Share your experience', 'b-testimonials-block' ),
		buttonText: __( 'Submit testimonial', 'b-testimonials-block' ),
		successMessage: __( 'Thank you! Your testimonial has been submitted and is awaiting review.', 'b-testimonials-block' ),
		/* translators: keep {count} as it is, it is replaced with the number of reviews. */
		countText: __( 'Based on {count} reviews', 'b-testimonials-block' ),
	};
	// Headings differ from block to block, so they are matched by their English text.
	const headings = {
		'Customer Comparison': __( 'Customer Comparison', 'b-testimonials-block' ),
		'Rating Summary': __( 'Rating Summary', 'b-testimonials-block' ),
		'Rating Breakdown': __( 'Rating Breakdown', 'b-testimonials-block' ),
	};

	const defaults = getBlockType( name )?.attributes || {};
	const attributes = {};

	Object.entries( labels ).forEach( ( [ key, text ] ) => {
		if ( defaults[ key ]?.default ) {
			attributes[ key ] = text;
		}
	} );

	const heading = headings[ defaults.badgeTitle?.default ];
	if ( heading ) {
		attributes.badgeTitle = heading;
	}

	// Ready labels of Stats and Trust Badges, also matched by their English text.
	const itemTexts = {
		'Happy clients': __( 'Happy clients', 'b-testimonials-block' ),
		'Average rating': __( 'Average rating', 'b-testimonials-block' ),
		'Would recommend': __( 'Would recommend', 'b-testimonials-block' ),
		'Verified reviews': __( 'Verified reviews', 'b-testimonials-block' ),
		'100% authentic': __( '100% authentic', 'b-testimonials-block' ),
		'Money-back': __( 'Money-back', 'b-testimonials-block' ),
		'30-day guarantee': __( '30-day guarantee', 'b-testimonials-block' ),
		Secure: __( 'Secure', 'b-testimonials-block' ),
		'SSL protected': __( 'SSL protected', 'b-testimonials-block' ),
	};
	const items = defaults.items?.default;
	if ( [ 'bptmb/testimonial-stats', 'bptmb/trust-badges' ].includes( name ) && Array.isArray( items ) ) {
		attributes.items = items.map( ( item ) =>
			Object.fromEntries( Object.entries( item ).map( ( [ key, value ] ) => [ key, itemTexts[ value ] || value ] ) )
		);
	}

	const variation = getBlockVariations( name )?.find( ( { attributes: own } ) => undefined !== own?.sample );
	if ( variation ) {
		attributes.sample = variation.attributes.sample;
	}

	const elements = defaults.elements?.default;
	if ( elements?.expandText ) {
		attributes.elements = {
			...elements,
			expandText: __( 'Expand', 'b-testimonials-block' ),
			collapseText: __( 'Less', 'b-testimonials-block' ),
		};
	}

	return withId( createBlock( name, { ...attributes, ...carriedAttributes( source, name ) } ) );
};
