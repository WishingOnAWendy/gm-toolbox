import { getRandomElement, fixGrammar } from '../randomUtils.js';
import { resolveTemplateString } from '../templateUtils.js';
import itemData from './magicItemData.json';
import effectData from './magicEffectData.json';
import lookups from './magicItemLookups.json';
import genericLists from '../genericLists.json'; 


const nameData = (lookups && lookups.names) || { prefix: {}, suffix: {}, epithet: {} };
nameData.prefix = nameData.prefix || {};
nameData.suffix = nameData.suffix || {};
nameData.epithet = nameData.epithet || {};
const priceData = (lookups && lookups.prices) || {};

// Combine all list data for resolving keys
const allLists = { ...lookups, ...genericLists };


function filterTemplatesByTags(templateList, tags) {
  if (!templateList || !tags || templateList.length === 0) return [];
  const primaryTags = tags.filter(t => t !== "default");
  let matching = [];
  if (primaryTags.length > 0) {
    matching = templateList.filter(template => {
      return template && template.tags && template.tags.some(tag => primaryTags.includes(tag));
    });
  }
  if (matching.length > 0) return matching;
  const defaults = templateList.filter(template => {
    return template && template.tags && template.tags.includes("default");
  });
  if (defaults.length > 0) return defaults;
  return templateList;
}

// --- find all keys in a template string ---
const keyRegex = /\{([a-zA-Z0-9_.]+?)\}/g;
function findKeys(str) {
    if (!str) return [];

    return [...str.matchAll(keyRegex)].map(match => match[1]).filter(key => !key.startsWith('!'));
}

// --- resolve a key from JSON data ---
function resolveKeyFromAllLists(key) {
  try {
    const keys = key.split('.');
    let currentLevel = allLists;
    for (const k of keys) {
      if (currentLevel && typeof currentLevel === 'object' && k in currentLevel) {
        currentLevel = currentLevel[k];
      } else {
        return `{${key}}`;
      }
    }
    if (Array.isArray(currentLevel)) return getRandomElement(currentLevel);
    return currentLevel.toString();
  } catch (e) {
    return `{${key}}`; 
  }
}

export function generateMagicItem() { 
  
  // --- Pick Item, Effect, and Appearance Template ---
  const itemCategory = getRandomElement(Object.keys(itemData));
  const baseItem = getRandomElement(itemData[itemCategory]);
  const magicTag = getRandomElement(baseItem.magic_tags);
  const effectPool = effectData[magicTag] || [effectData.protection[0]];
  const magicEffect = getRandomElement(effectPool);

  const effectAppearanceTags = magicEffect.appearance_tags; 
  let matchingAppearanceTemplates = filterTemplatesByTags(baseItem.appearance_templates, effectAppearanceTags);
  if (!matchingAppearanceTemplates || matchingAppearanceTemplates.length === 0) {
     let fallbackTemplates = baseItem.appearance_templates.filter(t => t && t.tags && t.tags.includes("default"));
     if (fallbackTemplates.length === 0) fallbackTemplates = baseItem.appearance_templates;
     matchingAppearanceTemplates = fallbackTemplates;
  }
  const chosenAppearance = getRandomElement(matchingAppearanceTemplates || [baseItem.appearance_templates[0]]);

  // --- Pick Other Templates ---
  const allTags = [...chosenAppearance.tags, ...magicEffect.appearance_tags];
  const allFlavorTemplates = filterTemplatesByTags(baseItem.flavor_templates, allTags);
  const allDrawbackTemplates = filterTemplatesByTags(baseItem.drawback_templates, allTags);
  
  const chosenFlavorTemplate = (Math.random() < 0.5 && allFlavorTemplates.length > 0)
    ? getRandomElement(allFlavorTemplates).template : null;
  
  const chosenDrawbackTemplate = (Math.random() < 0.3 && allDrawbackTemplates.length > 0)
    ? getRandomElement(allDrawbackTemplates).template : null;

  const effectTemplate = `${getRandomElement(magicEffect.usage)}, ${getRandomElement(magicEffect.effect_core)} ${getRandomElement(magicEffect.effect_detail)}`;

  // --- Build Context ---
  const masterContext = {
    "base_item_name": baseItem.name,
    "item_category": itemCategory,
    "effect_power": magicEffect.power,
    "subject": "the user"
  };
  
  if (chosenAppearance.context) {
    for (const key in chosenAppearance.context) {
      masterContext[key] = resolveTemplateString(chosenAppearance.context[key], masterContext);
    }
  }

  let allKeys = [
    ...findKeys(chosenAppearance.template),
    ...findKeys(effectTemplate),
    ...findKeys(chosenFlavorTemplate),
    ...findKeys(chosenDrawbackTemplate)
  ];
  
  const uniqueKeys = [...new Set(allKeys)];
  for (const key of uniqueKeys) {
    if (!masterContext.hasOwnProperty(key)) {
        masterContext[`_key_${key}`] = resolveKeyFromAllLists(key);
    }
  }

 
  // ---  Generate Name ---
  let name = baseItem.name;
  let nameTag = "default"; 

  // Get the nameTag *directly* from chosen magic effect.
  if (magicEffect.name_tags && magicEffect.name_tags.length > 0) {
    nameTag = getRandomElement(magicEffect.name_tags);
  }

  const prefixList = nameData.prefix[nameTag] || nameData.prefix["default"];
  const suffixList = nameData.suffix[nameTag] || nameData.suffix["default"];
  const epithetList = nameData.epithet[nameTag] || nameData.epithet["default"];


  let chosenPattern = null;
  if (epithetList && epithetList.length > 0 && Math.random() < 0.2) chosenPattern = 'epithet';
  else if (prefixList && prefixList.length > 0 && suffixList && suffixList.length > 0) chosenPattern = (Math.random() < 0.5) ? 'prefix' : 'suffix';
  else if (prefixList && prefixList.length > 0) chosenPattern = 'prefix';
  else if (suffixList && suffixList.length > 0) chosenPattern = 'suffix';

  if (chosenPattern === 'prefix') name = `${getRandomElement(prefixList)} ${baseItem.name}`;
  else if (chosenPattern === 'suffix') name = `${baseItem.name} ${getRandomElement(suffixList)}`;
  else if (chosenPattern === 'epithet') name = getRandomElement(epithetList);
  
  
  // --- Resolve Templates ---
  const rawAppearance = resolveTemplateString(chosenAppearance.template, masterContext);
  const rawEffect = resolveTemplateString(effectTemplate, masterContext);
  const rawFlavor = resolveTemplateString(chosenFlavorTemplate, masterContext);
  const rawDrawback = resolveTemplateString(chosenDrawbackTemplate, masterContext);
  const price = `This item is considered ${magicEffect.price_tag}, worth about ${priceData[magicEffect.price_tag]}.`;

  // --- Post-Processing ---
  const finalAppearance = fixGrammar(rawAppearance);
  const finalEffect = fixGrammar(rawEffect);
  const finalFlavor = rawFlavor ? fixGrammar(rawFlavor) : null;
  const finalDrawback = rawDrawback ? fixGrammar(rawDrawback) : null;

  // --- Return final object ---
  return {
    name: name,
    appearance: finalAppearance,
    effect: finalEffect,
    price: price,
    power: magicEffect.power,
    flavor: finalFlavor,
    drawback: finalDrawback 
  };
}