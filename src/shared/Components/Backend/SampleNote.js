import { __ } from "@wordpress/i18n";
import { Button } from "@wordpress/components";
import "../../styles/sample-note.scss";

const SampleNote = ({ attributes, setAttributes }) =>
  attributes.sample && "cpt" !== attributes.dataSource ? (
    <div className="btbSampleNote">
      <span>
        {__(
          "Sample content. Visitors will not see this block until you edit it.",
          "b-testimonials-block",
        )}
      </span>
      <Button variant="link" onClick={() => setAttributes({ sample: undefined })}>
        {__("Show it as it is", "b-testimonials-block")}
      </Button>
    </div>
  ) : null;

export default SampleNote;
