import { __ } from "@wordpress/i18n";
import { Button } from "@wordpress/components";
import { hasSampleItems, isSampleData, keepSamples } from "../../utils/sampleData";
import "../../styles/sample-note.scss";

const SampleNote = ({ attributes, setAttributes }) => {
  const someItems = hasSampleItems(attributes);

  return "cpt" !== attributes.dataSource && (someItems || isSampleData(attributes)) ? (
    <div className="btbSampleNote">
      <span>
        {someItems
          ? __(
              "Some items are still samples. Visitors will not see them until you change them.",
              "b-testimonials-block",
            )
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
