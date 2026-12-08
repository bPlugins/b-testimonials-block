import { Outlet, Link, useLocation } from 'react-router-dom';
import Header from './Header';

const navigation = [
	{ name: 'Welcome', href: '/welcome' },
	{ name: 'All Blocks', href: '/all-blocks' },
	{ name: 'Demos', href: '/demos' },
	{ name: 'Settings', href: '/settings' },
];

const Layout = (props) => {
	const location = useLocation();

	return (
		<div className="bPlDashboard">
			<Header {...props}>
				<nav className="bPlDashboardNav">
					{navigation.map((item, index) => (
						<Link
							key={index}
							to={item.href}
							className={`navLink ${location.pathname === item.href ? 'active' : ''}`}
						>
							{item.name}
						</Link>
					))}
				</nav>
			</Header>

			<main className="bPlDashboardMain">
				<Outlet />
			</main>
		</div>
	);
};

export default Layout;
