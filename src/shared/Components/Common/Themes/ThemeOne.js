
import { getStar } from '../../../utils/functions';
import { editorClickable } from '../../../utils/a11y';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';

const ThemeOne = ({ attributes = {}, itemEls = {}, item = {}, index, activeIndex, setActiveIndex, isBackend }) => {
    const { starIconColor } = attributes || {};
    const { img = {}, reviewText = '', rating = 5 } = item || {};

    return <div key={index} className={`bpbtb-single ${isBackend && index === activeIndex ? "bpbtbNowEditing" : ""}`} {...editorClickable(isBackend, () => setActiveIndex?.(index))}>

        <div className="bpbtb-top">
            <Image attributes={attributes} img={img} name={item?.name}>{itemEls?.img}</Image>
        </div>

        <div className="bpbtb-body">
            <ReviewText itemEls={itemEls} attributes={attributes} isBackend={isBackend} reviewText={reviewText} />
        </div>

        <div className="bpbtb-footer">
            <div className='bpbtb-info'>
                {itemEls?.name}
                {itemEls?.deg}
            </div>
            <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        </div>
    </div>
}
export default ThemeOne;