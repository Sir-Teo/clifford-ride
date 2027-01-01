import {fieldGalleryNorth} from './field-gallery-north.js';
import {fieldGalleryMiddle} from './field-gallery-middle.js';
import {fieldGallerySouth} from './field-gallery-south.js';

// Keep all three stretches in both graphics profiles. The gym, teaching
// wing and Administration porticos supply the intervening roofs.
export function fieldGallery(W){
  fieldGalleryNorth(W);
  fieldGalleryMiddle(W);
  fieldGallerySouth(W);
}
