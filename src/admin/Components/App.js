import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { __ } from '@wordpress/i18n';

import Welcome from '../../../../bpl-tools/Admin/Welcome';
import Demos from './DemosNewTab';
import OurPlugins from '../../../../bpl-tools/Admin/OurPlugins';
import Settings from '../../../../bpl-tools/Admin/Settings';

import GoogleFontsSetting from './GoogleFontsSetting';
import Layout from './Layout';
import AllBlocks from './AllBlocks';
import { allBlocksInfo, demoInfo, welcomeInfo } from '../utils/data';

const App = (props) => {
	const { adminUrl, demoBase, demoUrls } = props;

	return (
		<Router>
			<Routes>
				<Route path="/" element={<Layout {...props} />}>
					<Route index element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
					<Route path="welcome" element={<Welcome {...props} {...welcomeInfo(adminUrl)} />} />
					{/* The previews are served by this install, so the demo
					    cards need the site's own address. */}
					<Route path="demos" element={<Demos {...props} demoInfo={demoInfo(demoBase, demoUrls)} />} />
					{/* Every block with a switch, the plugin's own page rather
					    than a bpl-tools one -- no other plugin here has forty
					    blocks to thin out. Same `demoBase`, so a card's Live
					    Demo opens the preview this install serves. */}
					<Route
						path="all-blocks"
						element={<AllBlocks {...props} allBlocks={allBlocksInfo(demoBase, demoUrls)} />}
					/>
					{/* Reached from the Header's top-right button, which links to
					    `#our-plugins`. Intentionally not in Layout's nav. */}
					<Route path="our-plugins" element={<OurPlugins {...props} />} />
					{/* Same shared page the other free blocks route to, so the
					    uninstall toggle behaves identically across plugins. The
					    action name matches the wp_ajax_ hook in admin-menu.php. */}
					<Route
						path="settings"
						element={
							<>
							<GoogleFontsSetting {...props} ajaxAction="bpbtbSaveGoogleFonts" />
							<Settings
								{...props}
								ajaxAction="bpbtbSaveUninstallOption"
								cleanupItems={[
									__('All testimonials, including pending submissions', 'b-testimonials-block'),
									__('Submitted photos attached to those testimonials', 'b-testimonials-block'),
									__('Feedback & NPS Poll responses and category settings', 'b-testimonials-block'),
								]}
							/>
							</>
						}
					/>
					<Route path="*" element={<Navigate to="/welcome" replace />} />
				</Route>
			</Routes>
		</Router>
	);
};

export default App;
