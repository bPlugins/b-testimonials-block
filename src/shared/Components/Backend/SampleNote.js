import { __ } from "@wordpress/i18n";
import { Button } from "@wordpress/components";
import { isSampleData } from "../../utils/sampleData";
import "../../styles/sample-note.scss";

const SampleNote = ({ attributes, setAttributes }) =>
  "cpt" !== attributes.dataSource && isSampleData(attributes) ? (
    <div className="btbSampleNote">
      <span>
        {__(
          "Sample content. Visitors will not see this block until you add your own.",
          "b-testimonials-block",
        )}
      </span>
      <Button variant="link" onClick={() => setAttributes({ sample: undefined })}>
        {__("Show it as it is", "b-testimonials-block")}
      </Button>
    </div>
  ) : null;

export default SampleNote;
