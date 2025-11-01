import { getRandomElement, getArticle, pluralize } from '../randomUtils.js';
import shopFragments from './shopFragments.json';
import genericLists from '../genericLists.json';

export function generateVisualDetailSentence() {
  const patterns = shopFragments.visualDetailPatterns || ['tapestry'];
  const pattern = getRandomElement(patterns);

  try {
    switch (pattern) {
      case 'tapestry': {
        const intro = getRandomElement(shopFragments.visualDetail_tapestry_Intros);
        const action = getRandomElement(shopFragments.visualDetail_tapestry_Actions);
        
        let subject = "";
        // 50/50 chance to pull a generic subject or a random animal
        if (Math.random() < 0.5) {
          subject = getRandomElement(shopFragments.visualDetail_tapestry_Subjects);
        } else {
          // Flatten all animal arrays into one big list
          const allAnimals = Object.values(genericLists.animals || {}).flat().filter(Boolean);
          subject = getRandomElement(allAnimals.length ? allAnimals : ["dragon"]);
        }
        return `${intro} ${action} ${getArticle(subject)} ${subject}.`;
      }
      
     case 'animatedObject': {
        const intro = getRandomElement(shopFragments.visualDetail_animObj_Intros);
        const subjectGroups = shopFragments.visualDetail_animObj_Subjects || [];
        const chosenGroup = getRandomElement(subjectGroups);
        const subject = chosenGroup.subject || "a strange object";
        const action = getRandomElement(chosenGroup.actions || ["is doing something magical"]);
        
        return `${intro} ${subject} ${action}.`;
      }
      
      case 'creepyJar': {
        const intro = getRandomElement(shopFragments.visualDetail_jar_Intros);
        const subject = getRandomElement(shopFragments.visualDetail_jar_Subjects);
        const liquid = getRandomElement(shopFragments.visualDetail_jar_Liquids);
        const object = getRandomElement(shopFragments.visualDetail_jar_Objects);
        return `${intro} ${subject}, containing ${getArticle(liquid)} ${liquid} liquid with ${getArticle(object)} ${object} floating inside.`;
      }
      
      case 'collectionGeneric': {
        const location = getRandomElement(shopFragments.visualDetail_collection_Locations);
        const subject = getRandomElement(shopFragments.visualDetail_collection_Subjects_Generic);
        return `${location} ${subject}.`;
      }
      
      case 'collectionBugs': {
        const location = getRandomElement(shopFragments.visualDetail_collection_Locations);
        const prefix = getRandomElement(shopFragments.visualDetail_collection_BugPrefix);
        const bug = getRandomElement(genericLists.animals.bugs || ["butterflies"]);
        return `${location} ${prefix} ${pluralize(bug)}.`;
      }

      case 'shelfDesk': {
        const intro = getRandomElement(shopFragments.visualDetail_shelfDesk_Intros);
        const subject = getRandomElement(shopFragments.visualDetail_shelfDesk_Subjects);
        const detail = getRandomElement(shopFragments.visualDetail_shelfDesk_Details);
        return `${intro} ${getArticle(subject)} ${subject} ${detail}.`;
      }
      
      case 'floorDetail': {
        const intro = getRandomElement(shopFragments.visualDetail_floor_Intros);
        const detail = getRandomElement(shopFragments.visualDetail_floor_Details);
        return `${intro} ${detail}.`;
      }
      
      case 'floorPuddle': {
        const intro = getRandomElement(shopFragments.visualDetail_floorPuddle_Intros);
        const desc = getRandomElement(shopFragments.visualDetail_floorPuddle_Descriptors);
        const noun = getRandomElement(shopFragments.visualDetail_floorPuddle_Nouns);
        const color = getRandomElement(genericLists.colors || ["black"]);
        return `${intro} ${desc} ${noun} of ${color} colored liquid.`;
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
        
        return `${intro} ${desc} ${subject} of ${getArticle(animal)} ${animal}, made from ${material}.`;
      }

      case 'ambientClutter': {
        const intro = getRandomElement(shopFragments.visualDetail_clutter_Intros);
        const detail = getRandomElement(shopFragments.visualDetail_clutter_Details);
        return `${intro} ${detail}.`;
      }
      
      default:
        return "Looking around, shelves overflow with curious objects.";
    }
  } catch (e) {
      console.error("Error in generateVisualDetailSentence:", e);
      return "Looking around, the shelves are packed with oddities.";
  }
}