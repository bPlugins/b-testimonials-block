
import { getStar } from '../../../utils/functions';
import { editorClickable } from '../../../utils/a11y';
import Image from '../Image';
import ReviewText from '../ReviewText';
import RatingIcon from '../RatingIcon';

const Default = ({ item = {}, index, itemEls = {}, attributes = {}, activeIndex, setActiveIndex, isBackend, }) => {

    const { starIconColor } = attributes || {};
    const { img = {}, reviewText = '', rating = 5 } = item || {};

    return <div className={`bpbtb-single ${isBackend && index === activeIndex ? "bpbtbNowEditing" : ""}`} {...editorClickable(isBackend, () => setActiveIndex?.(index))}>

        <div className="bpbtb-top">
            <Image attributes={attributes} img={img} name={item?.name}>{itemEls?.img}</Image>

            <div className='bpbtb-info'>
                {itemEls?.name}
                {itemEls?.deg}
            </div>
        </div>

        <RatingIcon attributes={attributes} getStar={getStar} rating={rating} starIconColor={starIconColor} />
        <div className="bpbtb-body">
            <ReviewText attributes={attributes} itemEls={itemEls} isBackend={isBackend} reviewText={reviewText} />
        </div>
    </div>
}
export default Default;