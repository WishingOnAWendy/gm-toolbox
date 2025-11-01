import { getRandomElement } from './randomUtils.js';
import nameData from './nameData.json';


export function generateNPCName(options) {
  let firstName = "";

  if (options?.gender === 'male') {
    firstName = getRandomElement(nameData.firstNames_male);
  } else if (options?.gender === 'female') {
    firstName = getRandomElement(nameData.firstNames_female);
  } else {
    const allFirstNames = [
      ...nameData.firstNames_male,
      ...nameData.firstNames_female,
      ...nameData.firstNames_neutral
    ];
    firstName = getRandomElement(allFirstNames);
  }

  const lastName = getRandomElement(nameData.lastNames);
  const nickname = getRandomElement(nameData.npcDescriptors);

  return {
    firstName: firstName,
    lastName: lastName,
    nickname: nickname
  };
}