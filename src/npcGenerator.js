
import { getRandomElement, getArticle, ensureLowercase, ensureUppercase, pluralize, getWeightedElement, getRandomIntInRange } from './randomUtils.js'; // Note: Added getRandomIntInRange
import npcData from './npcData.json';

// --- Helper Functions  ---

function generateName(raceData, gender) {
  let firstName = "";
  
  if (gender === 'Male') {
    firstName = getRandomElement(raceData.firstNames_male || []);
  } else if (gender === 'Female') {
    firstName = getRandomElement(raceData.firstNames_female || []);
  } else {

    const allNames = [
      ...(raceData.firstNames_male || []),
      ...(raceData.firstNames_female || []),
      ...(raceData.firstNames_neutral || [])
    ];
    firstName = getRandomElement(allNames);
  }

  const lastName = getRandomElement(raceData.lastNames || [""]);


  const nickname = getRandomElement(npcData.npcDescriptors || [""]);
  
  return { firstName, lastName, nickname };
}

function generateAge(raceData) {
  const ageCategories = Object.keys(raceData.ageRanges || {});
  const ageDescriptor = getRandomElement(ageCategories);
  
  const [min, max] = raceData.ageRanges[ageDescriptor] || [20, 40];
  const ageNumber = getRandomIntInRange(min, max);
  
  return { descriptor: ageDescriptor, number: ageNumber };
}
function generateHeight(heightRange) {
  const [minFeet, maxFeet] = heightRange;
  const randomFeet = Math.random() * (maxFeet - minFeet) + minFeet;
  
  // Convert to feet and inches
  const totalInches = Math.floor(randomFeet * 12);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  const formattedHeight = `${feet}' ${inches}"`;

  // Determine descriptor (tall, short, or average for their race)
  const range = maxFeet - minFeet;
  const oneThird = range / 3;
  let descriptorKey = 'average';
  if (randomFeet < minFeet + oneThird) descriptorKey = 'short';
  if (randomFeet > maxFeet - oneThird) descriptorKey = 'tall';
  
  const heightDescriptor = getRandomElement(npcData.heightDescriptors[descriptorKey] || ["average"]);
  
  return { height: formattedHeight, heightDescriptor };
}
function generatePhysical(raceData, gender) {
  // Height
  const { height, heightDescriptor } = generateHeight(raceData.heightRange || [5.0, 6.0]);

  // Weight
  const weightKey = getRandomElement(Object.keys(npcData.weightDescriptors));
  const weightDescriptor = getRandomElement(npcData.weightDescriptors[weightKey]);

  //Simple Descriptors
  const skinTone = getRandomElement(raceData.skinTones || []);
  const face = getRandomElement(npcData.faceShapes || []);
  const eyeColor = getRandomElement(npcData.eyeColors || []);
  const hairColor = getRandomElement(npcData.hairColors || []);

  // Hair Style
  let hairStyle = "";
  const maleHair = npcData.hairStyles.male || [];
  const femaleHair = npcData.hairStyles.female || [];
  
  if (gender === 'Male') {
    hairStyle = getRandomElement(maleHair);
  } else if (gender === 'Female') {
    hairStyle = getRandomElement(femaleHair);
  } else { 
    hairStyle = getRandomElement([...maleHair, ...femaleHair]);
  }

  // Beard Style
  let beard = "";
  if (gender === 'Male') {
    beard = getRandomElement(npcData.beardStyles.male || ["none"]);
  } else if (gender === 'Female') {
    beard = getRandomElement(npcData.beardStyles.female || ["none"]);
  } else { 
    beard = getRandomElement(npcData.beardStyles['non-binary'] || ["none"]);
  }

  // Distinguishing Feature
  const distinguishingFeature = getRandomElement(npcData.bodyDetails || []);


  return {
    height: height,
    heightDescriptor: heightDescriptor,
    weightDescriptor: weightDescriptor,
    skinTone: skinTone,
    face: face,
    eyeColor: eyeColor,
    hairColor: hairColor,
    hairStyle: hairStyle,
    beard: beard,
    distinguishingFeature: distinguishingFeature
  };
}

function generateOutfit(gender) {
  const outfit = npcData.outfit;
  let head = "";
  let torso = "";
  let legs = "";
  let feet = "";
  let accessory = "";

  // Head
  head = getRandomElement(outfit.headwear.neutral || ["nothing"]);

  // Torso
  const maleTorso = outfit.torso.male || [];
  const femaleTorso = outfit.torso.female || [];
  const neutralTorso = outfit.torso.neutral || [];
  if (gender === 'Male') {
    torso = getRandomElement([...maleTorso, ...neutralTorso]);
  } else if (gender === 'Female') {
    torso = getRandomElement([...femaleTorso, ...neutralTorso]);
  } else { 
    torso = getRandomElement([...maleTorso, ...femaleTorso, ...neutralTorso]);
  }

  // Legs
  const maleLegs = outfit.legs.male || [];
  const femaleLegs = outfit.legs.female || [];
  const neutralLegs = outfit.legs.neutral || [];
  if (gender === 'Male') {
    legs = getRandomElement([...maleLegs, ...neutralLegs]);
  } else if (gender === 'Female') {
    legs = getRandomElement([...femaleLegs, ...neutralLegs]);
  } else { 
    legs = getRandomElement([...maleLegs, ...femaleLegs, ...neutralLegs]);
  }

  // Feet
  feet = getRandomElement(outfit.feet.neutral || ["boots"]);

  // Accessory
  const maleAcc = outfit.accessories.male || [];
  const femaleAcc = outfit.accessories.female || [];
  const neutralAcc = outfit.accessories.neutral || [];
  if (gender === 'Male') {
    accessory = getRandomElement([...maleAcc, ...neutralAcc]);
  } else if (gender === 'Female') {
    accessory = getRandomElement([...femaleAcc, ...neutralAcc]);
  } else { 
    accessory = getRandomElement([...maleAcc, ...femaleAcc, ...neutralAcc]);
  }

  return {
    head: head,
    torso: torso,
    legs: legs,
    feet: feet,
    accessory: accessory
  };
}

function generateSocial(occupation) {
  // living status (5% meager, 50% gettingBy, 35% comfortable, 10% wealthy)
  const livingStatusRoll = Math.random();
  let livingStatusKey = 'gettingBy';
  if (livingStatusRoll < 0.05) livingStatusKey = 'meager';
  else if (livingStatusRoll < 0.55) livingStatusKey = 'gettingBy';
  else if (livingStatusRoll < 0.90) livingStatusKey = 'comfortable';
  else livingStatusKey = 'wealthy';

  return {
    occupation: occupation,
    livingStatus: livingStatusKey
  };
}

function generateInventory(livingStatusKey) {
  // Use the key (e.g., "gettingBy") to find the correct data
  // Fallback to "gettingBy" if the key is invalid for some reason
  const statusData = npcData.livingStatus[livingStatusKey] || npcData.livingStatus.gettingBy;
  
  return {
    money: getRandomElement(statusData.money || ["pocket lint"]),
    pockets: getRandomElement(statusData.trinkets || ["a piece of string"])
  };
}

function generatePersonality() {
  return {
    trait: getRandomElement(npcData.personality.traits || ["average"]),
    stressResponse: getRandomElement(npcData.personality.stressResponse || ["gets nervous"]),
    calmResponse: getRandomElement(npcData.personality.calmResponse || ["is calm"])
  };
}

function generateVoice(gender) {
  let description = "";
  const maleVoice = npcData.voice.descriptions_male || [];
  const femaleVoice = npcData.voice.descriptions_female || [];

  if (gender === 'Male') {
    description = getRandomElement(maleVoice);
  } else if (gender === 'Female') {
    description = getRandomElement(femaleVoice);
  } else {
    description = getRandomElement([...maleVoice, ...femaleVoice]);
  }
  
  return {
    description: description || "an average voice",
    quirk: getRandomElement(npcData.voice.quirks || ["no quirks"])
  };
}

function generateHistory() {
  const event = getRandomElement(npcData.history.lifeEvents || []);
  
  return {
    backstory: `${event.event || "They"} ${event.outcome || "decided to open a shop."}`,
    relationshipStatus: getRandomElement(npcData.relationships.status || ["single"]),
    family: getRandomElement(npcData.relationships.family || ["no family"]),
    friends: getRandomElement(npcData.relationships.friends || ["is a loner"])
  };
}

// --- Main Export Function ---

export function generateNPC(options = {}) {
  // Core Identity
  const race = options.race || getRandomElement(Object.keys(npcData.races));
  const gender = options.gender || getRandomElement(npcData.genders);
  const raceData = npcData.races[race];

  // Occupation
  const occupation = options.occupation || getRandomElement(npcData.occupations);
  
  // Generate all components
  const age = generateAge(raceData);
  const name = generateName(raceData, gender);
  const physical = generatePhysical(raceData, gender);
  const social = generateSocial(occupation);
  const outfit = generateOutfit(gender);
  const inventory = generateInventory(social.livingStatus);
  const personality = generatePersonality();
  const voice = generateVoice(gender);
  const history = generateHistory();


  return {
    race: race,
    gender: gender,
    name: name,
    age: age,
    physical: physical,
    outfit: outfit,
    social: social,
    inventory: inventory,
    personality: personality,
    voice: voice,
    history: history
  };
}