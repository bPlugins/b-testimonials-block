import { Outlet, Link, useLocation } from 'react-router-dom';
import { __ } from '@wordpress/i18n';
import Header from './Header';

const navigation = [
	{ name: __( 'Welcome', 'b-testimonials-block' ), href: '/welcome' },
	{ name: __( 'All Blocks', 'b-testimonials-block' ), href: '/all-blocks' },
	{ name: __( 'Demos', 'b-testimonials-block' ), href: '/demos' },
	{ name: __( 'Settings', 'b-testimonials-block' ), href: '/settings' },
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
