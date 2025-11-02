import { getRandomElement } from './randomUtils.js';
import genericLists from './genericLists.json'; 

/**
 * Resolves a template key (e.g., "materials.metal_common") by traversing the genericLists object.
 * @param {string} key - key path
 * @returns {string} A random element from the found array, or the key itself if not found.
 */
function resolveKey(key) {
  try {
    const keys = key.split('.'); // e.g., "materials.metal_common" -> ["materials", "metal_common"]
    let currentLevel = genericLists;

    // Loop through the keys
    for (const k of keys) {
      if (currentLevel && typeof currentLevel === 'object' && k in currentLevel) {
        currentLevel = currentLevel[k];
      } else {
        return `{${key}}`;
      }
    }

    // currentLevel should be final array
    if (Array.isArray(currentLevel)) {
      return getRandomElement(currentLevel);
    } else {
      return currentLevel.toString();
    }
  } catch (e) {
    console.error(`Error resolving template key: ${key}`, e);
    return `{${key}}`; 
  }
}

/**
 * Finds and replaces all {key.subkey} placeholders in a string.
 * @param {string} templateString - The string with placeholders (e.g., "{materials.metal_common}" or "{firstName}").
 * @param {object} [context={}] - An object of specific, local keys to replace first.
 * @returns {string} The formatted string.
 */
export function resolveTemplateString(templateString, context = {}) {
  if (!templateString) return "";
  
  // regex finds all instances of {key.subkey}, {key}, etc.
  const regex = /{(\S+?)}/g;
  return templateString.replace(regex, (match, key) => {
    // Check if the key exists in the local context object
    // use simple key (e.g., "firstName") not "{firstName}" in the context object
    if (context.hasOwnProperty(key)) {
      return context[key];
    }
    
    // try to resolve it from genericLists (e.g., "materials.metal_common")
    return resolveKey(key);
  });
}