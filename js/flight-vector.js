// The precision lever uses the same forward/reverse curve in input and on the HUD.
export const VECTOR_REVERSE = .28;
export const VECTOR_FORWARD = .55;
export const vectorLever = slider => (slider * 2 - 1) * (slider < .5 ? VECTOR_REVERSE : VECTOR_FORWARD);
export const vectorSlider = throttle => .5 + .5 * throttle / (throttle < 0 ? VECTOR_REVERSE : VECTOR_FORWARD);
