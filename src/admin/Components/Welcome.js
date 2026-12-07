import '../../../../bpl-tools/Admin/Welcome/style.scss';

import Overview from '../../../../bpl-tools/Admin/Welcome/Overview';
import GettingStarted from '../../../../bpl-tools/Admin/Welcome/GettingStarted';
import Changelog from '../../../../bpl-tools/Admin/Welcome/Changelog';
import Info from '../../../../bpl-tools/Admin/Welcome/Info';

// The shared Welcome page puts a Pro upgrade box next to the changelog for
// free plugins. This plugin has no Pro version, so the help cards go there.
const Welcome = (props) => {
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return (
		<div className="bPlDashboardWelcome">
			<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
				<Overview {...props} />

				{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
			</div>

			<div className="contentRow">
				<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />
				<Info {...props} />
			</div>
		</div>
	);
};

export default Welcome;
