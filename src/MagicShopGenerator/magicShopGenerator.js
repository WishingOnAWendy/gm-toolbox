
import shopFragments from './shopFragments.json';
import genericLists from '../genericLists.json';
import { getRandomElement, getArticle, ensureLowercase, ensureUppercase, pluralize, getWeightedElement, getRandomIntInRange } from '../randomUtils.js';
import { generateNPC } from '../npcGenerator.js';
import { generateVisualDetailSentence } from './magicVisualDetailGenerator.js';
import { generateShopkeeperAction } from './magicShopkeeperActionGenerator.js';
import { generateFacadeDetails } from './magicFacadeGenerator.js';
import { createNpcContext } from '../npcUtils.js';
import { resolveTemplateString } from '../templateUtils.js';
import { generateMagicItem } from '../MagicItemGenerator/magicItemGenerator.js';

// --- Helper: Entrance  ---
function generateEntranceSentence() {
  const allowedEntranceTypes = (shopFragments.entranceTypes || []).filter(t => t !== 'sign' && t !== 'facade');
  const entranceType = allowedEntranceTypes.length ? getRandomElement(allowedEntranceTypes) : getRandomElement(shopFragments.entranceTypes);
  const useApproach = Math.random() < 0.4;
  const approach = useApproach ? getRandomElement(shopFragments.entranceApproach) : null;
  const prefix = approach || "The entrance is";

  switch (entranceType) {
    case 'door': {
      const doorDesc = getRandomElement(shopFragments.doorDescriptors);
      const doorType = getRandomElement(shopFragments.doorTypes);
      let doorFeature = "";
      const featurePattern = Math.random() < 0.5 ? 'none' : 'feature'; 

      if (featurePattern === 'feature' && shopFragments.doorFeatures) {
        doorFeature = " " + getRandomElement(shopFragments.doorFeatures);
      }
      
      const doorFull = `${getArticle(doorDesc)} ${doorDesc} ${doorType}${doorFeature}`;
      return `${prefix} ${ensureLowercase(doorFull)}.`;
    }
    case 'curtain': {
      const curtainDesc = getRandomElement(shopFragments.curtainDescriptors);
      const curtainType = getRandomElement(shopFragments.curtainTypes);
      const curtainFull = `${getArticle(curtainDesc)} ${curtainDesc} ${curtainType}`;
      if (approach) return `${prefix} ${ensureLowercase(curtainFull)}.`;
      const curtainPrefix = ensureUppercase(getRandomElement(shopFragments.curtainPrefix));
      return `${curtainPrefix} ${ensureLowercase(curtainFull)}.`;
    }
    case 'archway': {
      const archDesc = getRandomElement(shopFragments.archwayDescriptors);
      const archFeature = (Math.random() < 0.5) ? " " + getRandomElement(shopFragments.archwayFeatures) : "";
      const archFull = `${getArticle(archDesc.split(" ")[0])} ${archDesc}${archFeature}`;
      if (approach) return `${prefix} ${ensureLowercase(archFull)}.`;
      const archPrefix = getRandomElement(shopFragments.archwayPrefix);
      return `${archPrefix} ${ensureLowercase(archFull)}.`;
    }
    case 'marker': {
      const markerPrefix = getRandomElement(shopFragments.markerPrefix);
      const markerSimpleDesc = getRandomElement(shopFragments.markerDescriptors_Simple);
      const markerType = getRandomElement(shopFragments.markerTypes);
      const markerFull = `${getArticle(markerSimpleDesc)} ${markerSimpleDesc} ${markerType}`;
      if (approach) return `${prefix} ${markerPrefix} ${ensureLowercase(markerFull)}.`;
      return `The entrance is ${markerPrefix} ${ensureLowercase(markerFull)}.`;
    }
    default:
      return `${prefix} hard to spot.`;
  }
}

// --- Helper: Sign  ---
function generateSignSentence(preferredAnimal = null) {
  const signType = getRandomElement(shopFragments.signTypes);
  if (signType === 'no sign') return getRandomElement(shopFragments.signNone);
  const signPrefix = getRandomElement(shopFragments.signPrefix);
  const signAdj = getRandomElement(shopFragments.signDescriptors);
  const signIconDescriptor = getRandomElement(shopFragments.signDepictionsDescriptor);

  let depictionNoun = "";
  let isAnimal = false;
  const chooseAnimal = preferredAnimal ? (Math.random() < 0.9) : (Math.random() < 0.5);

  if (chooseAnimal) {
    if (preferredAnimal) {
      depictionNoun = preferredAnimal;
      isAnimal = true;
    } else {
      const cats = ['birds', 'land_mammals', 'reptiles', 'fish', 'bugs'];
      const cat = getRandomElement(cats);
      if (genericLists.animals && genericLists.animals[cat] && genericLists.animals[cat].length) {
        depictionNoun = getRandomElement(genericLists.animals[cat]);
        isAnimal = true;
      } else {
        depictionNoun = getRandomElement(shopFragments.signIcons);
      }
    }
  } else {
    depictionNoun = getRandomElement(shopFragments.signIcons);
  }

  const addColor = Math.random() < 0.4;
  const color = addColor ? getRandomElement(genericLists.colors || []) : "";
  const addFraming = isAnimal && (Math.random() < 0.3);

  const depictionPhrase = addFraming
    ? `${signIconDescriptor} the head of ${getArticle(color || depictionNoun)} ${color ? color + ' colored ' : ''}${depictionNoun}`
    : `${signIconDescriptor} ${getArticle(color || depictionNoun)} ${color ? color + ' colored ' : ''}${depictionNoun}`;

  const articleForAdj = getArticle(signAdj.split(" ")[0]);
  const signFull = signAdj.includes(" ")
    ? `${getArticle(signType.split(" ")[0])} ${signType}, ${signAdj} ${depictionPhrase}`
    : `${articleForAdj} ${signAdj}, ${signType} ${depictionPhrase}`;

  return `It is ${signPrefix} ${ensureLowercase(signFull)}.`;
}

// --- Helper: Interior ---
function generateInteriorSentence() {
    const roomSize = getRandomElement(genericLists.roomSizes);
    const isClean = Math.random() < 0.5;
    const cleanlinessList = isClean
      ? (genericLists.roomCleanliness && genericLists.roomCleanliness.cleanDescriptors) || []
      : (genericLists.roomCleanliness && genericLists.roomCleanliness.dirtyDescriptors) || [];
    const roomCleanliness = getRandomElement(cleanlinessList) || (isClean ? 'tidy' : 'messy');
    const featurePool = isClean ? (shopFragments.cleanMagicShopFeatures || []) : (shopFragments.dirtyMagicShopFeatures || []);
    return `The inside is ${roomSize} and ${roomCleanliness}, with ${getRandomElement(featurePool)}.`;
}

// --- Helper: Name  ---
function generateShopName(npc = null) {
  const patterns = shopFragments.namePatterns || ['descriptorNoun'];
  const baseWeights = {};
  patterns.forEach(p => {
    if (p === 'npcLastName') baseWeights[p] = 0.15;
    else if (p.startsWith('npc')) baseWeights[p] = 1;
    else baseWeights[p] = 0; 
  });
  const totalNpcWeight = patterns.filter(p => p.startsWith('npc')).reduce((s, p) => s + (baseWeights[p] || 0), 0);
  const defaultWeight = totalNpcWeight > 0 ? totalNpcWeight : 1;
  baseWeights['descriptorNoun'] = defaultWeight;
  baseWeights['animalPossessiveNoun'] = defaultWeight * 0.3;
  if (patterns.includes('npcLastName')) {
      baseWeights['npcLastName'] = 0.15;
  }
  const pattern = getWeightedElement(patterns, baseWeights);
  let nameAnimal = null;
  let displayName = '';

  switch (pattern) {
    case 'npcLastName': {
      displayName = `${npc.name.lastName}'s`;;
      break;
    }
    case 'npcFirstNameDescriptorType': {
      const descriptor = getRandomElement(shopFragments.shopTypeDescriptors);
      const typeNoun = getRandomElement(shopFragments.shopTypeNouns);
      displayName = `${npc.name.firstName}'s ${descriptor} ${typeNoun}`;
      break;
    }
    case 'npcDescriptorFirstNameType': {
      const descriptor = getRandomElement(shopFragments.shopTypeDescriptors);
      const typeNoun = getRandomElement(shopFragments.shopTypeNouns);
      displayName = `${npc.name.nickname} ${npc.name.firstName}'s ${descriptor} ${typeNoun}`;
      break;
    }
    case 'descriptorNoun':
    default: {
      const nameAdj = getRandomElement(shopFragments.nameAdjectives);
      const useAnimalForName = Math.random() < 0.4;
      let nameNoun = getRandomElement(shopFragments.nameNouns);
      if (useAnimalForName) {
        const animalCats = Object.keys(genericLists.animals || {});
        const allAnimals = animalCats.flatMap(c => genericLists.animals[c] || []).filter(Boolean);
        if (allAnimals.length) {
          nameAnimal = getRandomElement(allAnimals);
          nameNoun = ensureUppercase(nameAnimal);
        }
      }
      displayName = `The ${nameAdj} ${nameNoun}`;
      break;
    }
    case 'animalPossessiveNoun': {
      const animalCats = Object.keys(genericLists.animals || {});
      const allAnimals = animalCats.flatMap(c => (genericLists.animals[c] || [])).filter(Boolean);
      let animal = "Dragon";
      if (allAnimals.length) {
        animal = getRandomElement(allAnimals);
      }
      const nameNoun = getRandomElement(shopFragments.nameNouns);
      const capitalizedAnimal = ensureUppercase(animal);
      const possessiveAnimal = capitalizedAnimal.toLowerCase().endsWith('s') 
        ? `${capitalizedAnimal}'` 
        : `${capitalizedAnimal}'s`;
        
      displayName = `The ${possessiveAnimal} ${nameNoun}`;
      nameAnimal = animal; 
      break;
    }
  }
  return { displayName, nameAnimal };
}

// --- Helper: Atmosphere  ---
function generateAtmosphereSentence() {
  const entryObservation = getRandomElement(shopFragments.entryObservations || ['Inside,']);
  const atmosphereType = getRandomElement(['sound', 'smell', 'temperature', 'lighting', 'magic']);
  let entrySentenceFragment = "";

  switch (atmosphereType) {
    case 'smell': {
      const smellStructure = getRandomElement(shopFragments.smellStructureTypes);
      const intensity = getRandomElement(shopFragments.smellIntensities);
      const noun1 = getRandomElement(genericLists.smellNouns);
      const smellDesc = getRandomElement(shopFragments.smellDescriptors);
      const smellIntro = getRandomElement(shopFragments.smellIntros);
      if (smellStructure === "intensity+noun") {
        entrySentenceFragment = `${smellIntro} ${intensity} ${shopFragments.smellConnectors ? shopFragments.smellConnectors[0] : 'of'} ${noun1}`;
      } else if (smellStructure === "intensity+noun+and+noun") {
        let noun2 = getRandomElement(genericLists.smellNouns);
        while (noun1 === noun2) { noun2 = getRandomElement(genericLists.smellNouns); }
        entrySentenceFragment = `${smellIntro} ${intensity} ${shopFragments.smellConnectors ? shopFragments.smellConnectors[0] : 'of'} ${noun1} and ${noun2}`;
      } else {
        entrySentenceFragment = `there is ${getArticle(smellDesc)} ${smellDesc} aroma, reminiscent ${shopFragments.smellConnectors ? shopFragments.smellConnectors[0] : 'of'} ${noun1}`;
      }
      entrySentenceFragment += '.';
      break;
    }
    case 'temperature': {
      if (Math.random() < 0.5) {
        const tempIntro = getRandomElement(shopFragments.tempIntros.filter(i => !i.endsWith('a')) || ['it is']);
        const tempDesc = getRandomElement(shopFragments.tempDescriptors || ['strangely']);
        const tempState = getRandomElement(shopFragments.tempStates || ['cold']);
        entrySentenceFragment = `${tempIntro} ${tempDesc} ${tempState}.`;
      } else {
        const tempIntro = getRandomElement(shopFragments.tempIntros.filter(i => i.endsWith('feel')) || ['you feel']);
        const tempAdj = getRandomElement(shopFragments.tempNounDescriptors || ['faint']);
        const tempNoun = getRandomElement(shopFragments.tempNouns || ['chill']);
        entrySentenceFragment = `${tempIntro} ${getArticle(tempAdj)} ${tempAdj} ${tempNoun}.`;
      }
      break;
    }
    case 'sound': {
      const soundIntro = getRandomElement(shopFragments.soundIntros || ['You hear']);
      const soundDesc = getRandomElement(shopFragments.soundDescriptors || ['faint']);
      const soundNoun = getRandomElement(shopFragments.soundNouns || ['whisper']);
      if (soundIntro.includes("sound of")) {
        const pluralNoun = pluralize(soundNoun);
        entrySentenceFragment = `${soundIntro} ${soundDesc} ${pluralNoun}.`;
      } else {
        entrySentenceFragment = `${soundIntro} ${getArticle(soundDesc)} ${soundDesc} ${soundNoun}.`;
      }
      break;
    }
    case 'lighting': {
      const lightIntro = getRandomElement(shopFragments.lightIntros || ['it is']);
      const lightDesc = getRandomElement(shopFragments.lightDescriptors || ['dimly']);
      const lightState = getRandomElement(shopFragments.lightStates || ['lit']);
      const lightSource = getRandomElement(shopFragments.lightSourcePhrases || ['by an unknown source']);
      entrySentenceFragment = `${lightIntro} ${lightDesc} ${lightState} ${lightSource}.`;
      break;
    }
    case 'magic': {
      if (Math.random() < 0.5) {
        const magicIntro = getRandomElement(shopFragments.magicIntros.filter(i => !i.includes('seems')) || ['you feel a']);
        const magicDesc = getRandomElement(shopFragments.magicDescriptors || ['faint']);
        const magicNoun = getRandomElement(shopFragments.magicNouns || ['tingling']);
        entrySentenceFragment = `${magicIntro} ${magicDesc} ${magicNoun} in the air.`;
      } else {
        const magicIntro = getRandomElement(shopFragments.magicIntros.filter(i => i.includes('seems')) || ['the air seems to']);
        const magicVerb = getRandomElement(shopFragments.magicVerbs || ['thrum']);
        const magicDetail = getRandomElement(shopFragments.magicVerbDetails || ['faintly']);
        entrySentenceFragment = `${magicIntro} ${magicVerb} ${magicDetail}.`;
      }
      break;
    }
    default:
        entrySentenceFragment = "The air is still.";
  }

  return `${entryObservation}${entrySentenceFragment ? ' ' + entrySentenceFragment : '.'}`;
}

// --- Helper: Location ---
function generateLocationSentence() {
  const locationContextKeys = Object.keys(shopFragments.locationContextIntros || {});
  const chosenLocationContextKey = locationContextKeys.length ? getRandomElement(locationContextKeys) : 'at_end';
  const locationContextIntro = shopFragments.locationContextIntros ? shopFragments.locationContextIntros[chosenLocationContextKey] : 'at the end of';
  let contextType = getRandomElement((shopFragments.locationContextTypes && shopFragments.locationContextTypes[chosenLocationContextKey]));
  let contextDetailPhrase = "";

  if (contextType === "stairs") {
    const stairTerm = getRandomElement(((shopFragments.locationContextDescriptors || {}).stairs));
    const isWood = Math.random() < 0.5;
    const material = isWood ? getRandomElement(genericLists.materials_wood || []) : getRandomElement(genericLists.materials_stone || []);
    const descriptorList = isWood ? shopFragments.stairApproachDescriptors_wood : shopFragments.stairApproachDescriptors_stone;
    const descriptor = getRandomElement(descriptorList);
    contextDetailPhrase = `${ensureLowercase(stairTerm)} ${descriptor} ${material} stairs`;
  } else {
    const descriptorList = (shopFragments.locationContextDescriptors && shopFragments.locationContextDescriptors[contextType]);
    const descriptor = getRandomElement(descriptorList);
    const needsPlural = descriptor.startsWith("two") || descriptor.startsWith("several") || descriptor.startsWith("various") || descriptor.includes("stacks of") || descriptor.includes("jumble of") || descriptor.includes("rows of");
    const needsArticle = !needsPlural && chosenLocationContextKey !== 'nestled';

    if (needsPlural) {
      contextType = pluralize(contextType);
      contextDetailPhrase = `${descriptor} ${contextType}`;
    } else if (needsArticle) {
      contextDetailPhrase = `${getArticle(descriptor.split(" ")[0])} ${descriptor} ${contextType}`;
    } else {
      contextDetailPhrase = `${descriptor} ${contextType}`;
    }
  }

  return `The shop is ${locationContextIntro} ${contextDetailPhrase}.`;
}


// --- MAIN FACTORY FUNCTION (REWORKED) ---
export function generateNewMagicShop() {
  let outsideSentences = [];
  let insideSentences = [];

  // --- Generate NPC ---
  const npc = generateNPC({ occupation: 'Magic Shopkeeper' });

  // --- Generate Name ---
  const { displayName: shopName, nameAnimal } = generateShopName(npc);
  
  // --- Create Master Context Object ---
  // This will hold all our template keys
  const npcContext = createNpcContext(npc);
  const shopContext = { "shopName": shopName };
  const masterContext = { ...npcContext, ...shopContext };

  // --- Location Context ---
  outsideSentences.push(generateLocationSentence());

  // --- Outside features ---
  const entranceSentence = generateEntranceSentence();
  const facadeSentences = generateFacadeDetails();
  const signSentence = generateSignSentence(nameAnimal);

  outsideSentences.push(...facadeSentences);
  outsideSentences.push(ensureUppercase(entranceSentence.trim()));
  outsideSentences.push(signSentence.trim());

  // --- Interior / Entry / Atmosphere ---
  const interior = generateInteriorSentence();
  insideSentences.push(interior.trim());

  // --- Atmosphere / Sensory Detail ---
  if (Math.random() < 1) { 
    insideSentences.push(generateAtmosphereSentence());
  }

  // --- Visual Detail (interior) ---
  if (Math.random() < 1) {
    // Pass the npc object so the generator can use npc keys if it wants to
    const visualDetail = generateVisualDetailSentence(npc);
    insideSentences.push(visualDetail);
  }

  // --- Shopkeeper Action ---
  const { pattern: keeperPattern, sentence: keeperActionTemplate } = generateShopkeeperAction();
  // Resolve the action template using our new engine
  const keeperActionSentence = resolveTemplateString(keeperActionTemplate, masterContext);
  insideSentences.push(keeperActionSentence);

  // --- Shopkeeper Intro ---
  const introOptions = ["The shopkeeper", "The store owner", "The shopkeep", "The owner of this shop"];
  const descOptions = [npc.age.descriptor, npc.physical.heightDescriptor, npc.physical.weightDescriptor];
  const descriptor = getRandomElement(descOptions);
  
  // Add these specific values to our context
  const introContext = {
    ...masterContext,
    "intro": getRandomElement(introOptions),
    "descriptor": descriptor,
    "articleDescriptor": getArticle(descriptor)
  };
  
  const introTemplate = getRandomElement(shopFragments.keeperIntro); // <-- Get template from JSON
  const keeperIntro = resolveTemplateString(introTemplate, introContext); // <-- Resolve it

  // --- Shopkeeper Greeting ---
  let keeperGreeting = "";
  if (keeperPattern !== 'noKeeper') {
    const greetingTemplate = getRandomElement(shopFragments.keeperGreetingFragments);
    // Resolve the greeting template
    const filledGreeting = resolveTemplateString(greetingTemplate, masterContext);
    keeperGreeting = `${npc.name.firstName} ${filledGreeting}.`;
  } else {
    const absence = keeperActionSentence.split(' is ')[1] || "is not here.";
    keeperGreeting = `They are ${absence}`;
  }


  // --- Finalize strings ---
  const outsideDescription = outsideSentences
    .map(s => s.trim().replace(/\.\./g, '.'))
    .filter(s => s && s.length > 1 && s !== '.')
    .join(' ');

  const insideDescription = insideSentences
    .map(s => s.trim().replace(/\.\./g, '.'))
    .filter(s => s && s.length > 1 && s !== '.')
    .join(' ');

  // --- Generate Items ---
  const itemsInShop = [];
  const itemCount = getRandomIntInRange(1, 3);
  for (let i = 0; i < itemCount; i++) {
    itemsInShop.push(generateMagicItem());
  }

  // --- Create the final data objects ---
  const shopData = {
    name: shopName,
    outside: outsideDescription,
    inside: insideDescription,
    keeperIntro: keeperIntro, // <-- Pass the new resolved string
    keeperGreeting: keeperGreeting,
    items: itemsInShop
  };

  return { shop: shopData, npc: npc };
}