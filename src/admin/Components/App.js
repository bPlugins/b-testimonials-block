import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { __ } from '@wordpress/i18n';

import Welcome from './Welcome';
import Demos from '../../../../bpl-tools/Admin/Demos';
import Settings from '../../../../bpl-tools/Admin/Settings';

import SettingToggle from './SettingToggle';
import Layout from './Layout';
import AllBlocks from './AllBlocks';
import { allBlocksInfo, demoInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
	const { adminUrl, demoUrls } = props;

	return (
		<Router>
			<Routes>
				<Route path="/" element={<Layout {...props} />}>
					<Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
					<Route path="welcome" element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
					<Route path="demos" element={<Demos {...props} demoInfo={demoInfo(demoUrls)} />} />
					{/* Every block with a switch, the plugin's own page rather
					    than a bpl-tools one -- no other plugin here has forty
					    blocks to thin out. */}
					<Route
						path="all-blocks"
						element={<AllBlocks {...props} allBlocks={allBlocksInfo(demoUrls)} />}
					/>
					{/* Same shared page the other free blocks route to, so the
					    uninstall toggle behaves identically across plugins. The
					    action name matches the wp_ajax_ hook in admin-menu.php. */}
					<Route
						path="settings"
						element={
							<Settings
								{...props}
								ajaxAction="bpbtbSaveUninstallOption"
								cleanupItems={[
									__('All testimonials, including pending submissions', 'b-testimonials-block'),
									__('Photos sent through the form with those testimonials, unless the site uses them elsewhere', 'b-testimonials-block'),
									__('Categories used only by those testimonials', 'b-testimonials-block'),
									__('Feedback & NPS Poll responses and category settings', 'b-testimonials-block'),
									__('Plugin settings, saved review ratings, API keys and access tokens', 'b-testimonials-block'),
								]}
							>
								<SettingToggle
									value={props.googleFonts}
									nonce={props.googleFontsNonce}
									ajaxAction="bpbtbSaveGoogleFonts"
									title={__('Google Fonts', 'b-testimonials-block')}
									description={__("Loads a Google font you pick in the block's typography settings. Visitors' browsers then connect to Google, which sees their IP address. When off, the block uses the visitor's system fonts.", 'b-testimonials-block')}
									label={__('Load Google Fonts', 'b-testimonials-block')}
									onText={[__('Google Fonts are ON', 'b-testimonials-block'), __('Fonts load from Google', 'b-testimonials-block')]}
									offText={[__('Google Fonts are OFF', 'b-testimonials-block'), __('System fonts are used', 'b-testimonials-block')]}
								/>
								<SettingToggle
									value={props.reviewSchema}
									nonce={props.reviewSchemaNonce}
									ajaxAction="bpbtbSaveReviewSchema"
									title={__('Review schema', 'b-testimonials-block')}
									description={__('Adds Review and AggregateRating structured data (JSON-LD) for the testimonials on a page, which search engines can show as star ratings. Turn it off if an SEO plugin already adds review markup.', 'b-testimonials-block')}
									label={__('Add review schema', 'b-testimonials-block')}
									onText={[__('Review schema is ON', 'b-testimonials-block'), __('Pages with testimonials get JSON-LD', 'b-testimonials-block')]}
									offText={[__('Review schema is OFF', 'b-testimonials-block'), __('No structured data is added', 'b-testimonials-block')]}
								/>
							</Settings>
						}
					/>
					<Route path="*" element={<Navigate to="/welcome" replace />} />
				</Route>
			</Routes>
		</Router>
	);
};

export default App;
