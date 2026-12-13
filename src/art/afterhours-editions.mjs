// Drawings use each family's original, frozen entry order. Names, descriptions
// and acquisition rules live exclusively in the versioned catalogue.
import {editionFourFamilies} from '../collectibles/edition-four-families.mjs';
import {studio} from './afterhours-drawing.mjs';
import {frogboard,bufferCat,clock,pager} from './afterhours-desk.mjs';
import {terrarium,umbrella} from './afterhours-company.mjs';
import {hamster,duck,theatre} from './afterhours-victories.mjs';

const masters={
  frogboard,'buffer-cat':bufferCat,'touch-grass-terrarium':terrarium,
  'load-bearing-hamster':hamster,'plot-armour-duck':duck,
  'shared-umbrella':umbrella,'five-more-minutes':clock,
  'pocket-applause':theatre,'still-awake-pager':pager
};
export const afterhoursEditions=Object.freeze(Object.fromEntries(
  editionFourFamilies.flatMap(({id,entries})=>entries.map((entry,i)=>[entry.id,studio(i,masters[id])]))
));
