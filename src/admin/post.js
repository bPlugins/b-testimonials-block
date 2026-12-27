import './post.scss';

window.bpbtbCopyShortcode = id => {
    var input = document.querySelector('#bpbtb-admin-shortcode-' + id + ' input');
    var tooltip = document.querySelector('#bpbtb-admin-shortcode-' + id + ' .bpbtb-tooltip');
    input.select();
    input.setSelectionRange(0, input.value.length);
    var copied = document.execCommand('copy');
    tooltip.textContent = copied ? wp.i18n.__('Copied Successfully!', 'b-testimonials-block') : wp.i18n.__('Press Ctrl+C to copy', 'b-testimonials-block');
    setTimeout(() => {
        tooltip.textContent = wp.i18n.__('Copy To Clipboard', 'b-testimonials-block');
    }, 1500);
}
