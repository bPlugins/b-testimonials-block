import { useState, cloneElement, isValidElement, Children } from "react";
import { __ } from "@wordpress/i18n";
import "../../../../bpl-tools/Admin/Header/style.scss";

// bpl-tools' Header without its upgrade and Our Plugins buttons. There is no
// Pro version of this plugin.
const Header = ({ name, media, version, children }) => {
	const { logo } = media || {};
	const [isNavOpen, setIsNavOpen] = useState(false);

	const navChildren = Children.map(children, (child) => {
		if (!isValidElement(child)) return child;
		const cls = child.props.className || "";
		if (!cls.includes("bPlDashboardNav")) return child;
		return cloneElement(child, {
			className: `${cls}${isNavOpen ? " open" : ""}`,
			onClick: (e) => {
				child.props.onClick?.(e);
				setIsNavOpen(false);
			},
		});
	});

	return (
		<div className="bPlDashboardHeader">
			<div className="pluginInfo">
				{logo && <img src={logo} alt={name || __("Plugin from bPlugins", "b-testimonials-block")} />}
				{name && <h1>{name}</h1>}
				{version && <div className="pluginVersion">v{version}</div>}
			</div>

			<button
				type="button"
				className={`bplHamburger${isNavOpen ? " open" : ""}`}
				onClick={() => setIsNavOpen((v) => !v)}
				aria-label={__("Toggle navigation", "b-testimonials-block")}
				aria-expanded={isNavOpen}
			>
				<span />
				<span />
				<span />
			</button>

			{navChildren}
		</div>
	);
};

export default Header;
