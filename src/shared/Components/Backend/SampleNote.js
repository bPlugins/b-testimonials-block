import { __ } from "@wordpress/i18n";
import { Button } from "@wordpress/components";
import { hasSampleItems, isSampleData, keepSamples, showsOldSamples } from "../../utils/sampleData";
import "../../styles/sample-note.scss";

const someItemsText = (layout) =>
  "video-testimonials" === layout
    ? __("Visitors will not see a sample card until you add its video.", "b-testimonials-block")
    : __(
        "Some items are still samples. Visitors will not see them until you change them.",
        "b-testimonials-block",
      );

const SampleNote = ({ attributes, setAttributes }) => {
  const someItems = hasSampleItems(attributes);

  if (showsOldSamples(attributes)) {
    return (
      <div className="bpbtbSampleNote is-live">
        {__(
          "Visitors see sample content in this block. Replace it with your own.",
          "b-testimonials-block",
        )}
      </div>
    );
  }

  return "cpt" !== attributes.dataSource && (someItems || isSampleData(attributes)) ? (
    <div className="bpbtbSampleNote">
      <span>
        {someItems
          ? someItemsText(attributes.layout)
          : __(
              "Sample content. Visitors will not see this block until you add your own.",
              "b-testimonials-block",
            )}
      </span>
      <Button variant="link" onClick={() => setAttributes(keepSamples(attributes))}>
        {__("Show it as it is", "b-testimonials-block")}
      </Button>
    </div>
  ) : null;
};

export default SampleNote;
