import { __, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import { withSelect } from '@wordpress/data';

import '../../../../bpl-tools/Admin/Welcome/Overview/style.scss';
import Button from '../../../../bpl-tools/Components/Button/Button';
import { plusIcon, questionIcon } from '../../../../bpl-tools/Admin/utils/icons';

// The Welcome hero. Its own copy, not the shared one: the shared Overview shows
// a plan badge and an "Upgrade to Pro" link, and this plugin has no Pro.
const Overview = ({ name, version, description, media, pages, startButton, currentUser }) => {
	const firstName = currentUser?.name ? currentUser.name.split(/\s+/)[0] : '';

	return (
		<div className="bPlDashboardWelcomeOverview bPlDashboardCard">
			<div className="statusRow">
				<span className="activeStatus">
					<span className="statusDot" aria-hidden="true" />
					{__('Plugin active', 'b-testimonials-block')}
				</span>

				{version && <span className="versionBadge">v{version}</span>}
			</div>

			{name && (
				<h2>
					{sprintf(
						/* translators: %s: Plugin name. */
						__('Welcome to %s', 'b-testimonials-block'),
						name
					)}
				</h2>
			)}

			{description && (
				<p className="tagline">
					{firstName ? (
						<>
							{createInterpolateElement(
								sprintf(
									/* translators: %s: Current user's first name. */
									__('Hi <strong>%s</strong>,', 'b-testimonials-block'),
									firstName
								),
								{ strong: <strong /> }
							)}{' '}
							{description}
						</>
					) : (
						description
					)}
				</p>
			)}

			{media?.thumbnail && (
				<div className="banner">
					<img src={media.thumbnail} alt={name} />
				</div>
			)}

			<div className="actionButtons">
				{startButton?.url && startButton?.label && (
					<Button className="primaryBtn" href={startButton.url} target="_blank" rel="noopener noreferrer">
						{plusIcon}
						{startButton.label}
					</Button>
				)}

				{pages?.docs && (
					<Button className="secondaryBtn" href={pages.docs} target="_blank" rel="noopener noreferrer">
						{questionIcon}
						{__('Read Documentation', 'b-testimonials-block')}
					</Button>
				)}
			</div>
		</div>
	);
};

export default withSelect((select) => ({
	currentUser: select('core')?.getCurrentUser?.(),
}))(Overview);
