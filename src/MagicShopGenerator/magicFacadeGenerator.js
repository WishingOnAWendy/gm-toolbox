import { getRandomElement, getArticle, shuffleArray } from '../randomUtils.js';
import shopFragments from './shopFragments.json';
import genericLists from '../genericLists.json';

// This function now generates ALL facade sentences
export function generateFacadeDetails() {
  let sentences = [];

  try {
    // --- 1. ALWAYS Generate Style ---
    const styleObject = getRandomElement(shopFragments.facade_style_objects || []);
    const styleIntro = getRandomElement(shopFragments.facade_intros || ["The building has"]);
    // Get a random description from the new array
    const description = getRandomElement(styleObject.descriptions || ["a simple building"]);
    sentences.push(`${styleIntro} ${description}.`);

    // --- 2. ALWAYS Generate Size, Material, & Roof ---
    const height = getRandomElement(shopFragments.facade_height_descriptors || ["two-story"]);
    const roof = getRandomElement(styleObject.roofs || ["a simple roof"]);
    const material = getRandomElement(styleObject.materials || ["stone"]);
    const age = getRandomElement(shopFragments.facade_age_descriptors || ["old"]);
    sentences.push(`It's ${height} structure, made of ${age} ${material}, with ${roof}.`);

    // --- 3. Generate 1-2 Secondary Details (Style-Specific!) ---
    
    // Create a combined pool of details
    const genericDetails = shopFragments.facade_detailPatterns || [];
    const styleSpecificDetails = styleObject.details || [];
    const detailPool = shuffleArray([...genericDetails, ...styleSpecificDetails]);

    const numDetails = Math.random() < 0.7 ? 2 : 1; // 70% chance of 2 details
    
    for (let i = 0; i < numDetails && i < detailPool.length; i++) {
      const detailPattern = detailPool[i];
      let detailSentence = generateFacadeDetailSentence(detailPattern); // Call helper
      if (detailSentence) {
        sentences.push(detailSentence);
      }
    }
    
    return sentences;

  } catch (e) {
    console.error("Error in generateFacadeDetails:", e);
    return ["The building has a simple stone facade.", "It looks old."]; // Fallback
  }
}


// --- 4. New Helper Function for generating ONE detail sentence ---
// This contains the switch statement you had before, plus the new ones
function generateFacadeDetailSentence(detailPattern) {
  try {
    switch (detailPattern) {
      // --- New Style-Specific Cases ---
      case 'gargoyles': {
        const intro = getRandomElement(shopFragments.facade_detail_gargoyles_intros);
        const noun = getRandomElement(shopFragments.facade_detail_gargoyles_nouns);
        const action = getRandomElement(shopFragments.facade_detail_gargoyles_actions);
        return `${intro} ${noun} ${action}.`;
      }
      case 'stainedGlass': {
        const intro = getRandomElement(shopFragments.facade_detail_stainedGlass_intros);
        const subject = getRandomElement(shopFragments.facade_detail_stainedGlass_subjects);
        return `${intro} ${subject}.`;
      }
      case 'windowBoxes': {
        const intro = getRandomElement(shopFragments.facade_detail_windowBoxes_intros);
        const desc = getRandomElement(shopFragments.facade_detail_windowBoxes_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_windowBoxes_nouns);
        const detail = getRandomElement(shopFragments.facade_detail_windowBoxes_details);
        return `${intro} ${desc} ${noun} ${detail}.`;
      }
      case 'simpleChimney': {
        const intro = getRandomElement(shopFragments.facade_detail_simpleChimney_intros);
        const desc = getRandomElement(shopFragments.facade_detail_simpleChimney_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_simpleChimney_nouns);
        const action = getRandomElement(shopFragments.facade_detail_simpleChimney_actions);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${action}.`;
      }
      case 'porch': {
        const intro = getRandomElement(shopFragments.facade_detail_porch_intros);
        const desc = getRandomElement(shopFragments.facade_detail_porch_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_porch_nouns);
        const detail = getRandomElement(shopFragments.facade_detail_porch_details);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${detail}.`;
      }
      case 'noWindows': {
        const intro = getRandomElement(shopFragments.facade_detail_noWindows_intros);
        const action = getRandomElement(shopFragments.facade_detail_noWindows_actions);
        return `${intro} ${action}.`;
      }
      
      case 'paint': {
        const intro = getRandomElement(shopFragments.facade_paint_intros);
        const desc = getRandomElement(shopFragments.facade_paint_descriptors);
        if (desc.includes("no paint")) {
          return `${intro} ${desc} material.`;
        } else {
          const color = getRandomElement(genericLists.colors || ["red"]);
          const noun = getRandomElement(shopFragments.facade_paint_nouns);
          return `${intro} ${desc} ${color} ${noun}.`;
        }
      }
      case 'climbingIvy': {
        const intro = getRandomElement(shopFragments.facade_detail_climbingIvy_intros);
        const noun = getRandomElement(shopFragments.facade_detail_climbingIvy_nouns);
        const action = getRandomElement(shopFragments.facade_detail_climbingIvy_actions);
        return `${intro} ${noun} ${action}.`;
      }
      case 'window': {
        const intro = getRandomElement(shopFragments.facade_window_intros);
        const type = getRandomElement(shopFragments.facade_window_types);
        let detail = "";
        if (!type.includes("no windows") && !type.includes("boarded-up")) {
          detail = ", " + getRandomElement(shopFragments.facade_window_details);
        }
        return `${intro} ${type}${detail}.`;
      }
      case 'awning': {
        const intro = getRandomElement(shopFragments.facade_awning_intros);
        const desc = getRandomElement(shopFragments.facade_awning_descriptors);
        const noun = getRandomElement(shopFragments.facade_awning_nouns);
        const action = getRandomElement(shopFragments.facade_awning_actions);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${action}.`;
      }
      case 'banner': {
        const intro = getRandomElement(shopFragments.facade_banner_intros);
        const desc = getRandomElement(shopFragments.facade_banner_descriptors);
        const noun = getRandomElement(shopFragments.facade_banner_nouns);
        const action = getRandomElement(shopFragments.facade_banner_actions);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${action}.`;
      }
      case 'plants': {
        const intro = getRandomElement(shopFragments.facade_plants_intros);
        const desc = getRandomElement(shopFragments.facade_plants_descriptors);
        const location = getRandomElement(shopFragments.facade_plants_locations);
        return `${intro} ${desc} ${location}.`;
      }
      case 'structuralQuirk': {
        const intro = getRandomElement(shopFragments.facade_quirk_intros);
        const action = getRandomElement(shopFragments.facade_quirk_actions);
        return `${intro} ${action}.`;
      }
      case 'chimney': {
        const intro = getRandomElement(shopFragments.facade_chimney_intros);
        const desc = getRandomElement(shopFragments.facade_chimney_descriptors);
        const noun = getRandomElement(shopFragments.facade_chimney_nouns);
        const action = getRandomElement(shopFragments.facade_chimney_actions);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${action}.`;
      }
      case 'columns': {
        const intro = getRandomElement(shopFragments.facade_detail_columns_intros);
        const desc = getRandomElement(shopFragments.facade_detail_columns_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_columns_nouns);
        const detail = getRandomElement(shopFragments.facade_detail_columns_details);
        return `${intro} ${desc} ${noun} ${detail}.`;
      }

      case 'archedWindows': {
        const intro = getRandomElement(shopFragments.facade_detail_archedWindows_intros);
        const desc = getRandomElement(shopFragments.facade_detail_archedWindows_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_archedWindows_nouns);
        return `${intro} ${desc} ${noun}.`;
      }

      case 'fresco': {
        const intro = getRandomElement(shopFragments.facade_detail_fresco_intros);
        const desc = getRandomElement(shopFragments.facade_detail_fresco_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_fresco_nouns);
        const detail = getRandomElement(shopFragments.facade_detail_fresco_details);
        return `${intro} ${getArticle(desc)} ${desc} ${noun} ${detail}.`;
      }

      case 'jettiedFloor': {
        const intro = getRandomElement(shopFragments.facade_detail_jettiedFloor_intros);
        const desc = getRandomElement(shopFragments.facade_detail_jettiedFloor_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_jettiedFloor_nouns);
        const action = getRandomElement(shopFragments.facade_detail_jettiedFloor_actions);
        return `${intro} ${desc} ${noun} ${action}.`;
      }

      case 'roundedArch': {
        const intro = getRandomElement(shopFragments.facade_detail_roundedArch_intros);
        const desc = getRandomElement(shopFragments.facade_detail_roundedArch_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_roundedArch_nouns);
        return `${intro} ${getArticle(desc)} ${desc} ${noun}.`;
      }

      case 'arrowSlits': {
        const intro = getRandomElement(shopFragments.facade_detail_arrowSlits_intros);
        const desc = getRandomElement(shopFragments.facade_detail_arrowSlits_descriptors);
        const noun = getRandomElement(shopFragments.facade_detail_arrowSlits_nouns);
        return `${intro} ${desc} ${noun}.`;
      }

      case 'boardedWindows': {
        const intro = getRandomElement(shopFragments.facade_detail_boardedWindows_intros);
        const desc = getRandomElement(shopFragments.facade_detail_boardedWindows_descriptors);
        const action = getRandomElement(shopFragments.facade_detail_boardedWindows_actions);
        return `${intro} ${desc} ${action}.`;
      }
      default:
        return null;
    }
  } catch (e) {
     console.error(`Error in generateFacadeDetailSentence (${detailPattern}):`, e);
     return null;
  }
}