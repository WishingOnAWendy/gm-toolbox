import { getRandomElement } from '../randomUtils.js';
import { resolveTemplateString } from '../templateUtils.js';


import itemData from './magicItemData.json';
import effectData from './magicEffectData.json';
import lookups from './magicItemLookups.json';


const nameData = lookups.names;
const priceData = lookups.prices;

/**
 * Helper function to filter templates (appearance, flavor, drawback)
 * based on a set of tags.
 * @param {Array} templateList - The list of template objects (e.g., baseItem.appearance_templates)
 * @param {Array} tags - The list of tags to match against (e.g., magicEffect.appearance_tags)
 * @returns {Array} A filtered list of matching templates.
 */
function filterTemplatesByTags(templateList, tags) {
  if (!templateList || !tags) return [];

  // --- (NEW LOGIC) ---
  
  // 1. Get primary tags (everything EXCEPT "default")
  const primaryTags = tags.filter(t => t !== "default");

  // 2. Try to find a specific, non-default match first
  let matching = [];
  if (primaryTags.length > 0) {
    matching = templateList.filter(template => 
      // Does this template have at least one of our primary tags?
      template.tags.some(tag => primaryTags.includes(tag))
    );
  }
  
  // 3. If we found specific matches, return ONLY them.
  if (matching.length > 0) {
    return matching;
  }

  // 4. If not, FALLBACK to "default".
  // (We only run this if no specific matches were found)
  const defaults = templateList.filter(t => t.tags.includes("default"));
  if (defaults.length > 0) {
    return defaults;
  }
  
  // 5. Final fallback: if no specific OR default, just return any template
  // This prevents crashes, but should be rare if "default" tags are used well.
  return templateList;
}

export function generateMagicItem() { 
  
  // --- Pick Base Item ---
  const itemCategory = getRandomElement(Object.keys(itemData));
  const baseItem = getRandomElement(itemData[itemCategory]);
  
  // --- Pick Magic Effect ---
  const magicTag = getRandomElement(baseItem.magic_tags);
  const effectPool = effectData[magicTag] || [effectData.protection[0]];
  const magicEffect = getRandomElement(effectPool);

  // --- Find Matching Appearance (THE SOURCE OF TRUTH) ---
  const effectAppearanceTags = magicEffect.appearance_tags; // e.g., ["fire", "elemental", "ornate"]
  const matchingAppearanceTemplates = filterTemplatesByTags(baseItem.appearance_templates, effectAppearanceTags);
  const chosenAppearance = getRandomElement(matchingAppearanceTemplates); // e.g., { tags: ["fire", "ornate", "gem"], template: "..." }

  // ---  Assemble & Resolve ---

  // --- (Naming Logic) ---
  const itemTags = baseItem.magic_tags; 
  const effectTags = magicEffect.appearance_tags; 
  
  const sharedThemeTags = itemTags.filter(tag => effectTags.includes(tag));
  
  let nameTag = "default"; 
  if (sharedThemeTags.length > 0) {
    nameTag = getRandomElement(sharedThemeTags);
  } else {
    const genericNameTags = magicEffect.name_tags.filter(tag => 
      tag === "warding" || tag === "guarding" || tag === "defense" || tag === "default"
    );
    if (genericNameTags.length > 0) {
      nameTag = getRandomElement(genericNameTags);
    } else {
      nameTag = getRandomElement(magicEffect.name_tags);
    }
  }

  let name = baseItem.name;
  const prefixList = nameData.prefix[nameTag] || nameData.prefix["default"];
  const suffixList = nameData.suffix[nameTag] || nameData.suffix["default"];
  
  let chosenPattern = null;
  if (prefixList && suffixList) {
    chosenPattern = (Math.random() < 0.5) ? 'prefix' : 'suffix';
  } else if (prefixList) {
    chosenPattern = 'prefix';
  } else if (suffixList) {
    chosenPattern = 'suffix';
  }

  if (chosenPattern === 'prefix' && prefixList) {
    name = `${getRandomElement(prefixList)} ${baseItem.name}`;
  } else if (chosenPattern === 'suffix' && suffixList) {
    name = `${baseItem.name} ${getRandomElement(suffixList)}`;
  }
  
  // --- Generate Effect Description ---
  const usage = getRandomElement(magicEffect.usage);
  const core = getRandomElement(magicEffect.effect_core);
  const detail = getRandomElement(magicEffect.effect_detail);
  let effectString = `${usage}, ${core} ${detail}`;
  
  // --- Generate the Price ---
  const priceTag = magicEffect.price_tag;
  const price = `This item is considered ${priceTag}, worth about ${priceData[priceTag]}.`;


  // --- Define Master Context for Templates ---
  const masterContext = {
    "base_item_name": baseItem.name,
    "item_category": itemCategory,
    "effect_power": magicEffect.power,
    "subject": "the user"
  };

  // --- Generate Flavor & Drawbacks ---
  const appearanceAndEffectTags = [...chosenAppearance.tags, ...magicEffect.appearance_tags];

  let resolvedFlavor = null;
  let resolvedDrawback = null;

  // 50% chance to add flavor
  if (Math.random() < 0.5) {
    // This call now uses the NEW filter logic
    const itemFlavorTemplates = filterTemplatesByTags(baseItem.flavor_templates, appearanceAndEffectTags);
    const effectFlavorTemplates = filterTemplatesByTags(magicEffect.flavor_templates, appearanceAndEffectTags);
    const allFlavorTemplates = [...itemFlavorTemplates, ...effectFlavorTemplates];
    
    if (allFlavorTemplates.length > 0) {
      const template = getRandomElement(allFlavorTemplates).template;
      resolvedFlavor = resolveTemplateString(template, masterContext);
    }
  }

  // 30% chance to add a drawback
  if (Math.random() < 0.30) {
    // This call also uses the NEW filter logic
    const itemDrawbackTemplates = filterTemplatesByTags(baseItem.drawback_templates, appearanceAndEffectTags);
    const effectDrawbackTemplates = filterTemplatesByTags(magicEffect.drawback_templates, appearanceAndEffectTags);
    const allDrawbackTemplates = [...itemDrawbackTemplates, ...effectDrawbackTemplates];
    
    if (allDrawbackTemplates.length > 0) {
      const template = getRandomElement(allDrawbackTemplates).template;
      resolvedDrawback = resolveTemplateString(template, masterContext);
    }
  }

  // --- Resolve core templates ---
  const resolvedAppearance = resolveTemplateString(chosenAppearance.template, masterContext);
  let resolvedEffect = resolveTemplateString(effectString, masterContext);


  // --- Return final object ---
  return {
    name: name,
    appearance: resolvedAppearance,
    effect: resolvedEffect,
    price: price,
    power: magicEffect.power,
    flavor: resolvedFlavor, 
    drawback: resolvedDrawback
  };
}