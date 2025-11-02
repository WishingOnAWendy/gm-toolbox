
 //Generates a pronoun and verb object based on gender.
export function getPronouns(gender) {
  let pronouns = {
    subject: 'they',
    possessive: 'their',
    contraction: "they're",
    isAre: 'are',
    hasHave: 'have',
    wasWere: 'were'
  };

  if (gender === 'Male') {
    pronouns = {
      subject: 'he',
      possessive: 'his',
      contraction: "he's",
      isAre: 'is',
      hasHave: 'has',
      wasWere: 'was'
    };
  } else if (gender === 'Female') {
    pronouns = {
      subject: 'she',
      possessive: 'her',
      contraction: "she's",
      isAre: 'is',
      hasHave: 'has',
      wasWere: 'was'
    };
  }
  pronouns.capSubject = pronouns.subject.charAt(0).toUpperCase() + pronouns.subject.slice(1);

  return pronouns;
}


/**
 * Creates a context object from an NPC for use with resolveTemplateString.
 * @param {object} npc - The generated NPC object.
 * @returns {object} A flat object of template keys and values.
 */
export function createNpcContext(npc) {
  if (!npc) return {};
  
  const p = getPronouns(npc.gender);

  return {
    // Pronouns
    ...p, // Adds subject, possessive, contraction, isAre, hasHave, wasWere, capSubject
    
    // NPC Details
    firstName: npc.name.firstName,
    lastName: npc.name.lastName,
    nickname: npc.name.nickname,
    race: npc.race,
    gender: npc.gender.toLowerCase(),
    ageDescriptor: npc.age.descriptor,
    ageNumber: npc.age.number,
    occupation: npc.social.occupation,
  };
}
