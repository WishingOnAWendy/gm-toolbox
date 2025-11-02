import { getRandomElement, getArticle, pluralize } from '../randomUtils.js';
import shopFragments from './shopFragments.json';
import genericLists from '../genericLists.json';
import { resolveTemplateString } from '../templateUtils.js'; 
import { createNpcContext } from '../npcUtils.js'; 

export function generateVisualDetailSentence(npc = null) { 
  const patterns = shopFragments.visualDetailPatterns || ['tapestry'];
  const pattern = getRandomElement(patterns);

  // Create a context object, even if npc is null
  const context = npc ? createNpcContext(npc) : {};
  let template = "Looking around, shelves overflow with curious objects."; 

  try {
    switch (pattern) {
      case 'tapestry': {
        const intro = getRandomElement(shopFragments.visualDetail_tapestry_Intros);
        const action = getRandomElement(shopFragments.visualDetail_tapestry_Actions);
        
        let subject = "";
        if (Math.random() < 0.5) {
          subject = getRandomElement(shopFragments.visualDetail_tapestry_Subjects);
        } else {
          const allAnimals = Object.values(genericLists.animals || {}).flat().filter(Boolean);
          subject = getRandomElement(allAnimals.length ? allAnimals : ["dragon"]);
        }
        
        // Note: We use a simple string here, not a template.
        // If we wanted to, we could make the subject a template key like {animals.birds}
        return `${intro} ${action} ${getArticle(subject)} ${subject}.`;
      }
      
     case 'animatedObject': {
        const intro = getRandomElement(shopFragments.visualDetail_animObj_Intros);
        const subjectGroups = shopFragments.visualDetail_animObj_Subjects || [];
        const chosenGroup = getRandomElement(subjectGroups);
        const subject = chosenGroup.subject || "a strange object";
        const action = getRandomElement(chosenGroup.actions || ["is doing something magical"]);
        
        // This template *could* have keys, so we resolve it
        template = `${intro} ${subject} ${action}.`;
        break;
      }
      
      case 'creepyJar': {
        const intro = getRandomElement(shopFragments.visualDetail_jar_Intros);
        const subject = getRandomElement(shopFragments.visualDetail_jar_Subjects);
        const liquid = getRandomElement(shopFragments.visualDetail_jar_Liquids);
        const object = getRandomElement(shopFragments.visualDetail_jar_Objects);
        
        template = `${intro} ${subject}, containing ${getArticle(liquid)} ${liquid} liquid with ${getArticle(object)} ${object} floating inside.`;
        break;
      }
      
      case 'collectionGeneric': {
        const location = getRandomElement(shopFragments.visualDetail_collection_Locations);
        const subject = getRandomElement(shopFragments.visualDetail_collection_Subjects_Generic);
        template = `${location} ${subject}.`;
        break;
      }
      
      case 'collectionBugs': {
        const location = getRandomElement(shopFragments.visualDetail_collection_Locations);
        const prefix = getRandomElement(shopFragments.visualDetail_collection_BugPrefix);
        const bug = getRandomElement(genericLists.animals.bugs || ["butterflies"]);
        template = `${location} ${prefix} ${pluralize(bug)}.`;
        break;
      }

      case 'shelfDesk': {
        const intro = getRandomElement(shopFragments.visualDetail_shelfDesk_Intros);
        const subject = getRandomElement(shopFragments.visualDetail_shelfDesk_Subjects);
        const detail = getRandomElement(shopFragments.visualDetail_shelfDesk_Details);
        template = `${intro} ${getArticle(subject)} ${subject} ${detail}.`;
        break;
      }
      
      case 'floorDetail': {
        const intro = getRandomElement(shopFragments.visualDetail_floor_Intros);
        const detail = getRandomElement(shopFragments.visualDetail_floor_Details);
        template = `${intro} ${detail}.`;
        break;
      }
      
      case 'floorPuddle': {
        const intro = getRandomElement(shopFragments.visualDetail_floorPuddle_Intros);
        const desc = getRandomElement(shopFragments.visualDetail_floorPuddle_Descriptors);
        const noun = getRandomElement(shopFragments.visualDetail_floorPuddle_Nouns);
        const color = getRandomElement(genericLists.colors || ["black"]);
        template = `${intro} ${desc} ${noun} of ${color} colored liquid.`;
        break;
      }
      
      case 'statue': {
        const intro = getRandomElement(shopFragments.visualDetail_statue_Intros);
        const desc = getRandomElement(shopFragments.visualDetail_statue_Descriptors);
        const subject = getRandomElement(shopFragments.visualDetail_statue_Subjects);
        
        const allAnimals = Object.values(genericLists.animals || {}).flat().filter(Boolean);
        const animal = getRandomElement(allAnimals.length ? allAnimals : ["golem"]);
        
        const allMaterials = [
          ...(genericLists.materials_stone || []), 
          ...(genericLists.materials_wood || [])
        ];
        const material = getRandomElement(allMaterials.length ? allMaterials : ["stone"]);
        
        template = `${intro} ${desc} ${subject} of ${getArticle(animal)} ${animal}, made from ${material}.`;
        break;
      }

      case 'ambientClutter': {
        const intro = getRandomElement(shopFragments.visualDetail_clutter_Intros);
        const detail = getRandomElement(shopFragments.visualDetail_clutter_Details);
        template = `${intro} ${detail}.`;
        break;
      }
      
      default:
        template = "Looking around, shelves overflow with curious objects.";
    }
  } catch (e) {
      console.error("Error in generateVisualDetailSentence:", e);
      template = "Looking around, the shelves are packed with oddities.";
  }
  

  return resolveTemplateString(template, context);
}