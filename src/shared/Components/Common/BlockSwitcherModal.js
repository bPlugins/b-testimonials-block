import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { __, sprintf } from '@wordpress/i18n';
import { dispatch, useSelect } from '@wordpress/data';
import { getBlockType } from '@wordpress/blocks';
import { getLayoutSvgIcon } from '../../utils/icons';
import { clickable } from '../../utils/a11y';
import DemoLink from './DemoLink';
import { createLayoutBlock } from '../../utils/createLayoutBlock';
import { losesContent } from '../../utils/carryContent';

// Moved to utils/childBlocks so it can be shared with the inserter icons.
import { CHILD_BLOCKS_LIST, CHILD_BLOCK_CATEGORIES } from '../../utils/childBlocks';

export { CHILD_BLOCKS_LIST };

export const ALLOWED_CHILD_BLOCKS = CHILD_BLOCKS_LIST.map((b) => b.name);

/**
 * The child blocks this editor actually has.
 *
 * `CHILD_BLOCKS_LIST` is a hand-kept list of every block the plugin ships, which
 * is the right source for icons and labels but the wrong one for a picker: the
 * All Blocks screen can switch a block off, and a block switched off is never
 * registered, so offering it here handed the author a card that inserted
 * nothing.
 *
 * Asked of the registry rather than of the option that drives it. The editor
 * already knows what it has, the answer cannot drift from what the inserter
 * shows, and nothing has to be passed from PHP into the editor to find out.
 *
 * @return {Array} Entries from CHILD_BLOCKS_LIST whose block is registered.
 */
export const registeredChildBlocks = () =>
	CHILD_BLOCKS_LIST.filter((block) => !! getBlockType(block.name));

const BlockSwitcherModal = ({ isOpen, onRequestClose, clientId, currentBlockName }) => {
	const [activeCategory, setActiveCategory] = useState('all');
	const [searchQuery, setSearchQuery] = useState('');

	const { currentBlock, parentBlock, innerBlocks } = useSelect(
		(select) => {
			if (!clientId) return { currentBlock: null, parentBlock: null, innerBlocks: [] };
			const block = select('core/block-editor').getBlock(clientId);
			const parents = select('core/block-editor').getBlockParents(clientId);
			const parent = parents && parents.length > 0
				? select('core/block-editor').getBlock(parents[parents.length - 1])
				: null;
			return {
				currentBlock: block,
				parentBlock: parent,
				innerBlocks: block ? block.innerBlocks : [],
			};
		},
		[clientId]
	);

	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.key === 'Escape') {
				onRequestClose();
			}
		};
		if (isOpen) {
			window.addEventListener('keydown', handleKeyDown);
		}
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isOpen, onRequestClose]);

	if (!isOpen) return null;

	const handleSelectChildBlock = (targetBlockName) => {
		onRequestClose();
		if (!clientId || targetBlockName === activeChildName) return;

		const source = innerBlocks?.[0] || currentBlock;
		if (
			losesContent(source, targetBlockName) &&
			// eslint-disable-next-line no-alert
			!window.confirm(__('This layout cannot show the content you added here, so it will be removed from the block. Switch anyway?', 'b-testimonials-block'))
		) {
			return;
		}

		// Only a block in classic mode needs this. It would be one more Undo step.
		const leaveClassic = (block) => {
			if (block.attributes.useClassicEditor || block.attributes.isLegacyBlock) {
				dispatch('core/block-editor').updateBlockAttributes(block.clientId, {
					useClassicEditor: false,
					isLegacyBlock: false,
				});
			}
		};

		try {
			const newChildBlock = createLayoutBlock(targetBlockName, source);

			if (currentBlock && currentBlock.name === 'bptmb/b-testimonials') {
				leaveClassic(currentBlock);
				if (innerBlocks && innerBlocks.length > 0) {
					dispatch('core/block-editor').replaceBlock(innerBlocks[0].clientId, newChildBlock);
				} else {
					dispatch('core/block-editor').insertBlock(newChildBlock, 0, clientId);
				}
			} else if (parentBlock && parentBlock.name === 'bptmb/b-testimonials') {
				leaveClassic(parentBlock);
				dispatch('core/block-editor').replaceBlock(clientId, newChildBlock);
			} else {
				dispatch('core/block-editor').replaceBlock(clientId, newChildBlock);
			}
		} catch (err) {
			console.error('Failed to insert/switch child block:', err);
		}
	};

	const availableBlocks = registeredChildBlocks();

	const filteredBlocks = availableBlocks.filter((item) => {
		const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
		const matchesSearch =
			!searchQuery ||
			item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			item.desc.toLowerCase().includes(searchQuery.toLowerCase());
		return matchesCategory && matchesSearch;
	});

	// The category labels are shared with the canvas placeholder's card chips; only
	// the "all" filter is local, since no block carries it.
	// Counted rather than written out: with blocks switchable off, "All 40
	// Blocks" over a grid of thirty-six is the chip contradicting the page.
	// The category chips drop out entirely once nothing in them is left.
	const categories = [
		{
			id: 'all',
			/* translators: %d is how many blocks are available. */
			label: sprintf(__('All %d Blocks', 'b-testimonials-block'), availableBlocks.length),
		},
		...CHILD_BLOCK_CATEGORIES.filter((cat) =>
			availableBlocks.some((block) => block.category === cat.id),
		),
	];

	let activeChildName = '';
	if (currentBlock) {
		if (currentBlock.name === 'bptmb/b-testimonials') {
			activeChildName = innerBlocks?.[0]?.name || '';
		} else {
			activeChildName = currentBlock.name;
		}
	}
	if (!activeChildName && currentBlockName) {
		activeChildName = currentBlockName.startsWith('bptmb/') ? currentBlockName : `bptmb/${currentBlockName}`;
	}

	/*
	 * Rendered into the editor's own document rather than where the block sits.
	 *
	 * The canvas is an iframe, and nothing inside an iframe can paint over
	 * anything outside it -- a stacking context ends at the frame, so no z-index
	 * reaches past it. On a narrow window the editor turns its settings sidebar
	 * into an overlay across the canvas, and it landed on top of this dialog's
	 * category chips.
	 *
	 * This component runs in the editor's outer React tree already -- the editor
	 * portals the block's markup into the iframe, not the tree -- so the global
	 * `document` here is the editor's, and one portal puts the dialog beside the
	 * sidebar instead of under it. The styles follow: block.json's `editorStyle`
	 * registers index.css in the admin document as well as in the canvas.
	 */
	return createPortal(
		// Backdrop dismissal is a mouse convenience only; Escape is handled above.
		<div
			className="bpbtb-custom-modal-backdrop"
			role="presentation"
			onClick={(e) => e.target === e.currentTarget && onRequestClose()}
		>
			<div
				className="bpbtb-custom-modal-dialog"
				role="dialog"
				aria-modal="true"
				aria-label={__('Testimonial Block Switcher', 'b-testimonials-block')}
			>
				{/* Custom Modern Header */}
				<div className="bpbtb-custom-modal-header">
					<div className="bpbtb-modal-title-wrap">
						<div className="bpbtb-modal-header-icon">
							{getLayoutSvgIcon('grid-view', 24, '#ffffff')}
						</div>
						<div>
							<h3 className="bpbtb-modal-title">{__('Testimonial Block Switcher', 'b-testimonials-block')}</h3>
							<p className="bpbtb-modal-desc">
								{__('Select from 39 modern layouts & social proof widgets', 'b-testimonials-block')}
							</p>
						</div>
					</div>
					<button
						type="button"
						className="bpbtb-modal-close-btn"
						onClick={onRequestClose}
						aria-label={__('Close modal', 'b-testimonials-block')}
					>
						{getLayoutSvgIcon('close', 18)}
					</button>
				</div>

				{/* Custom Modern Toolbar */}
				<div className="bpbtb-custom-modal-toolbar">
					<div className="bpbtb-modal-cats">
						{categories.map((cat) => (
							<button
								key={cat.id}
								type="button"
								// `is-<id>` carries the category's accent to the chip's dot,
								// from the one accent map in editor.scss.
								className={`bpbtb-cat-chip is-${cat.id} ${activeCategory === cat.id ? 'is-active' : ''}`}
								onClick={() => setActiveCategory(cat.id)}
							>
								{cat.label}
							</button>
						))}
					</div>
					<div className="bpbtb-modal-search-box">
						<span className="bpbtb-search-icon">
							{getLayoutSvgIcon('search', 16)}
						</span>
						<input
							type="text"
							placeholder={__('Search layouts...', 'b-testimonials-block')}
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
						/>
						{searchQuery && (
							<button
								type="button"
								className="bpbtb-clear-search-btn"
								onClick={() => setSearchQuery('')}
							>
								{getLayoutSvgIcon('close', 14)}
							</button>
						)}
					</div>
				</div>

				{/* Custom Modern Cards Grid Container with Single Scrollbar */}
				<div className="bpbtb-custom-modal-grid">
					{/* An empty grid is now reachable without a search term: every
					    layout in a category can be switched off on the All Blocks
					    screen, and all of them can. Saying so beats an empty box
					    that reads as a broken modal. */}
					{! filteredBlocks.length && (
						<p className="bpbtb-modal-empty">
							{searchQuery
								? __('No layout matches that search.', 'b-testimonials-block')
								: __(
									'No layouts are switched on. Turn some back on under Testimonials > Demo & Help > All Blocks.',
									'b-testimonials-block',
								)}
						</p>
					)}

					{filteredBlocks.map((item) => {
						const isCurrent = item.name === activeChildName;
						return (
							<div
								key={item.name}
								// `<category>-item` tints the card with its category's accent,
								// the same class the canvas placeholder's cards carry.
								className={`bpbtb-modern-card bpbtb-${item.category}-item ${isCurrent ? 'is-active' : ''}`}
								{...clickable(() => handleSelectChildBlock(item.name), item.title)}
							>
								<div className="bpbtb-modern-card-header">
									<div className="bpbtb-modern-icon">
										{getLayoutSvgIcon(item.icon, 24)}
									</div>
									{item.badge && <span className="bpbtb-modern-badge">{item.badge}</span>}
								</div>

								<div className="bpbtb-modern-card-body">
									<h4 className="bpbtb-modern-card-title">
										{item.title}
										{isCurrent && <span className="bpbtb-active-pill">{__('Active', 'b-testimonials-block')}</span>}
									</h4>
									<p className="bpbtb-modern-card-desc">{item.desc}</p>
								</div>

								{/* The demo sits beside the choice rather than
								    replacing it: the card's job is still to
								    switch the layout, and looking first is the
								    lighter of the two actions. */}
								<div className="bpbtb-modern-card-footer">
									<button
										type="button"
										className={`bpbtb-modern-select-btn ${isCurrent ? 'is-selected' : ''}`}
										onClick={(e) => {
											e.stopPropagation();
											handleSelectChildBlock(item.name);
										}}
									>
										{isCurrent ? __('Currently Selected', 'b-testimonials-block') : __('Use This Layout', 'b-testimonials-block')}
									</button>
									<DemoLink
										blockName={item.name}
										title={item.title}
										className="bpbtb-modern-demo-btn"
										label=""
										iconSize={15}
									/>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>,
		document.body
	);
};

export default BlockSwitcherModal;
