import {editionFourFamilies} from './edition-four-families.mjs';
import {emblemPresentations} from './emblem-presentations.mjs';
/** Catalog identity shared by account and receipt projections. Keep this module independent of the Worker. */
import {collectibleModels,collectibleFamilies} from './models.mjs';
import {cartridgeDesigns} from './cartridge-designs.mjs';
import {legacyPresentations} from './legacy-presentations.mjs';
import {studioObjects} from '../art/studio-objects.mjs';
import {webSources} from '../art/web-sources.mjs';

export const models=Object.values(collectibleModels);
export const familyName=id=>collectibleFamilies[id]?.name;
export const legacyOnlySQL='catalog_id NOT IN (SELECT value FROM json_each(?))';
export const capsuleModelIdsJSON=JSON.stringify(models.map(model=>model.id));

function legacyArt(id){
 if(Object.hasOwn(emblemPresentations,id))return emblemPresentations[id];
 if(Object.hasOwn(cartridgeDesigns,id))return cartridgeDesigns[id];
 if(legacyPresentations[id])return legacyPresentations[id];
 const studio=studioObjects[id];
 if(studio)return {alt:studio.alt,description:studio.alt,material:studio.material,artRevision:'studio-01'};
 const web=webSources[id];
 if(web)return {alt:web.alt,description:web.description||web.alt,material:web.material||'Web-sourced artwork'};
}

export function collectibleDisplay(id,legacy){
 const model=collectibleModels[id];
 if(model)return {
  id,name:model.name,modelName:model.name,familyId:model.familyId,familyName:familyName(model.familyId),
  tier:model.tier,editionLabel:'Capsule edition',description:model.description,material:model.material,alt:model.alt,
  backdrop:model.backdrop,motif:model.motif,artRevision:model.artRevision,acquisitionPolicy:model.acquisitionPolicy
 };
 const artwork=legacyArt(id),name=typeof legacy==='string'?legacy:legacy?.name;
 return {
  id,...artwork,...(id==='gift-copium-cartridge'||Object.hasOwn(cartridgeDesigns,id)?{collectionFamilyId:'copium-cartridge',editionLabel:'Free edition'}:{}),...(legacy?.description?{description:legacy.description}:{}),
  name:name||artwork?.name||'Unavailable collectible',acquisitionPolicy:(name||artwork)?'legacy-free':'unavailable'
 };
}

function discoveryTags(familyId){
 const family=editionFourFamilies.find(f=>f.id===familyId);
 return family?{theme:family.theme,occasion:family.occasion}:{};
}

export function capsuleCatalogItems(){
 return models.map(model=>({
  ...collectibleDisplay(model.id),...discoveryTags(model.familyId),type:'gift',category:'gifts',series:familyName(model.familyId),
  finish:model.material,price:0,acquisition:'Open an eligible Choice Capsule, choose with family stamps or receive an owned copy.'
 }));
}
