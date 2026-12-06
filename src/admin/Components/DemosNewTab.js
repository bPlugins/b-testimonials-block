import Demos from "../../../../bpl-tools/Admin/Demos";

// Cards open the demo site in a new tab instead of a frame inside wp-admin.
const DemosNewTab = (props) => {
  const urls = {};
  props.demoInfo.demos.forEach((demo) =>
    (demo.children?.length ? demo.children : [demo]).forEach((card) => {
      urls[`${demo.title}|${card.title}`] = card.url;
    })
  );

  const onClickCapture = (e) => {
    const card = e.target.closest(".bPlDashboardDemos .card");
    const key = card && `${card.querySelector(".cardCat")?.textContent}|${card.querySelector(".cardTitle")?.textContent}`;
    if (!key || !urls[key]) return;

    e.preventDefault();
    e.stopPropagation();
    window.open(urls[key], "_blank", "noopener,noreferrer");
  };

  return (
    <div onClickCapture={onClickCapture}>
      <Demos {...props} />
    </div>
  );
};
export default DemosNewTab;
