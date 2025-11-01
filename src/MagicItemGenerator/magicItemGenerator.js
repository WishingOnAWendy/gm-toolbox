import { getRandomElement } from '../randomUtils.js';
import { resolveTemplateString } from '../templateUtils.js';


import itemData from './magicItemData.json';
import effectData from './magicEffectData.json';
import lookups from './magicItemLookups.json';


const nameData = lookups.names;
const priceData = lookups.prices;

export function generateMagicItem() { 
  
  // --- Pick Base Item ---
  const itemCategory = getRandomElement(Object.keys(itemData));
  const baseItem = getRandomElement(itemData[itemCategory]);
  
  // --- Pick Magic Effect ---
  const magicTag = getRandomElement(baseItem.magic_tags);
  const effectPool = effectData[magicTag] || [effectData.protection[0]]; // Fallback
  const magicEffect = getRandomElement(effectPool);

  // --- Find Matching Appearance ---
  const effectAppearanceTags = magicEffect.appearance_tags;
  
  let matchingTemplates = baseItem.appearance_templates.filter(template => 
    template.tags.some(tag => effectAppearanceTags.includes(tag))
  );
  
  if (matchingTemplates.length === 0) {
    matchingTemplates = baseItem.appearance_templates.filter(t => t.tags.includes("default"));
  }


  if (matchingTemplates.length === 0) {
    matchingTemplates = baseItem.appearance_templates;
  }

  const appearanceTemplate = getRandomElement(matchingTemplates).template;

  // ---  Assemble & Resolve ---

  // Generate Name

  const nameTag = getRandomElement(magicEffect.name_tags);
  let name = baseItem.name; // e.g., "Torch"

  const prefixList = nameData.prefix[nameTag]; // List of prefixes for "ember"
  const suffixList = nameData.suffix[nameTag]; // List of suffixes for "ember"

  let chosenPattern = null;

  if (prefixList && suffixList) {
    // Both are available, pick one
    chosenPattern = (Math.random() < 0.5) ? 'prefix' : 'suffix';
  } else if (prefixList) {
    // Only prefix is available
    chosenPattern = 'prefix';
  } else if (suffixList) {
    // Only suffix is available
    chosenPattern = 'suffix';
  } else {
    // --- FALLBACK: No matching tags found ---
    // This is the "base name" bug. Let's force a magic name.
    console.warn(`No name fragments found for tag: ${nameTag}. Using random fragment.`);
    
    // Get all available prefix/suffix lists
    const allPrefixLists = Object.values(nameData.prefix).filter(arr => arr.length > 0);
    const allSuffixLists = Object.values(nameData.suffix).filter(arr => arr.length > 0);

    // Pick a random pattern
    const fallbackPattern = (Math.random() < 0.5) ? 'prefix' : 'suffix';

    if (fallbackPattern === 'prefix' && allPrefixLists.length > 0) {
      const randomPrefixList = getRandomElement(allPrefixLists);
      name = `${getRandomElement(randomPrefixList)} ${baseItem.name}`;
    } else if (allSuffixLists.length > 0) {
      const randomSuffixList = getRandomElement(allSuffixLists);
      name = `${baseItem.name} ${getRandomElement(randomSuffixList)}`;
    }
    // If it still fails (e.g., name data is empty), it will just be the base name.
  }

  // This 'if' block runs if a pattern was chosen successfully (not the fallback)
  if (chosenPattern === 'prefix') {
    name = `${getRandomElement(prefixList)} ${baseItem.name}`;
  } else if (chosenPattern === 'suffix') {
    name = `${baseItem.name} ${getRandomElement(suffixList)}`;
  }
  
  // Generate Effect Description
  const usage = getRandomElement(magicEffect.usage);
  const core = getRandomElement(magicEffect.effect_core);
  const detail = getRandomElement(magicEffect.effect_detail);
  
  let effectString = `${usage}, ${core} ${detail}`;
  
  // Generate the Price
  const priceTag = magicEffect.price_tag;
  const price = `This item is considered ${priceTag}, worth about ${priceData[priceTag]}.`;

  // --- Resolve templates ---
  

  const context = {
    "{base_item_name}": baseItem.name

  };

  // resolve all the generic keys {materials.metal_common}
  let resolvedAppearance = resolveTemplateString(appearanceTemplate);
  let resolvedEffect = resolveTemplateString(effectString);

  // replace context-specific keys
  for (const [key, value] of Object.entries(context)) {

    const regex = new RegExp(key.replace(/[{}]/g, '\\$&'), 'g');
    resolvedAppearance = resolvedAppearance.replace(regex, value);
    resolvedEffect = resolvedEffect.replace(regex, value);
  }

  // --- Return final object ---
  return {
    name: name,
    appearance: resolvedAppearance,
    effect: resolvedEffect,
    price: price,
    power: magicEffect.power
  };
}
