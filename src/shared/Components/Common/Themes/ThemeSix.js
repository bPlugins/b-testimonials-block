
import { getStar } from '../../../utils/functions';
import { editorClickable } from '../../../utils/a11y';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';

const ThemeSix = ({ itemEls = {}, item = {}, index, attributes = {}, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor } = attributes || {};
    const { img = {}, reviewText = '', rating = 5 } = item || {};

    return <div key={index} className={`bpbtb-single ${isBackend && index === activeIndex ? "bpbtbNowEditing" : ""}`} {...editorClickable(isBackend, () => setActiveIndex?.(index))}>

        <div className="bpbtb-top">
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className="bpbtb-bottom">
            <Image attributes={attributes} img={img} name={item?.name}>{itemEls?.img}</Image>
            <div className='bpbtb-info'>
                {itemEls?.name}
                {itemEls?.deg}

                <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
            </div>
        </div>
    </div>
}
export default ThemeSix;