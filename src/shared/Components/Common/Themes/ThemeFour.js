
import Image from '../Image';
import ReviewText from '../ReviewText';
import { rightQuote } from '../../../utils/icons';
import { editorClickable } from '../../../utils/a11y';

const ThemeFour = ({ itemEls = {}, item = {}, index, attributes = {}, activeIndex, setActiveIndex, isBackend }) => {
    const { nameColor, quoteIcon } = attributes || {};
    const { img = {}, reviewText = '' } = item || {};

    return <div key={index} className={`bpbtb-single ${isBackend && index === activeIndex ? "bpbtbNowEditing" : ""}`} {...editorClickable(isBackend, () => setActiveIndex?.(index))}>

        <div className="bpbtb-top">
            <Image attributes={attributes} img={img} name={item?.name}>{itemEls?.img}</Image>
        </div>

        <div className="bpbtb-body">
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className="bpbtb-bottom">
            <div className="bpbtb-rightQuote">
                {rightQuote(nameColor, quoteIcon?.size)}
            </div>
            <div className='bpbtb-info'>
                {itemEls?.name}
                {itemEls?.deg}
            </div>
        </div>
    </div>
}
export default ThemeFour;