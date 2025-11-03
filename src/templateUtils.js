import { getRandomElement } from './randomUtils.js';
import genericLists from './genericLists.json';
import magicItemLookups from './MagicItemGenerator/magicItemLookups.json'; 

// Combine all our list data
const allLists = { ...genericLists, ...magicItemLookups };


 //Resolves a JSON key (e.g., "materials.metal_common")

function resolveKey(key) {
  try {
    const keys = key.split('.');
    let currentLevel = allLists;

    for (const k of keys) {
      if (currentLevel && typeof currentLevel === 'object' && k in currentLevel) {
        currentLevel = currentLevel[k];
      } else {
        return `{${key}}`; // Key not found
      }
    }
    
    if (Array.isArray(currentLevel)) {
      return getRandomElement(currentLevel);
    }
    return currentLevel.toString();
  } catch (e) {
    return `{${key}}`; 
  }
}

/**
 * Finds and replaces all {key} placeholders with their resolved values.
 * @param {string} templateString - The string with placeholders.
 * @param {object} [context={}] - An object of specific, local keys.
 * @returns {string} The formatted string.
 */
export function resolveTemplateString(templateString, context = {}) {
  if (typeof templateString !== 'string' || !templateString) return "";

  // regex only finds {key}, {key.name}, or {!key.name}
  const keyRegex = /\{(!?[a-zA-Z0-9_.]+?)\}/g;
  
  return templateString.replace(keyRegex, (match, key) => {
    
    //  Check local context; {base_item_name} or consistent key
    if (context.hasOwnProperty(key)) {
      return context[key];
    }
    
    // Check for "re-roll" request: {!key.name}
    if (key.startsWith('!')) {
        const reRollKey = key.substring(1); 
        return resolveKey(reRollKey);
    }
    
    // Check for "consistent" key (e.g., _key_materials.wood_common)

    const contextKey = `_key_${key}`;
    if (context.hasOwnProperty(contextKey)) {
        return context[contextKey];
    }

    return resolveKey(key);
  });
}