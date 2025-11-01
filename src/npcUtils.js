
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
 * Replaces all placeholders in a string with data from an NPC object.
 * @param {string} templateString - "{subject} waves {possessive} hand.")
 * @param {object} npc - NPC object.
 * @param {string} [shopName] - (Optional) name of the shop.
 * @returns {string} formatted string.
 */
export function formatNPCTemplate(templateString, npc, shopName = "") {
  if (!templateString) return "";
  
  const p = getPronouns(npc.gender);


  const data = {
    // Pronouns
    subject: p.subject,
    capSubject: p.capSubject,
    possessive: p.possessive,
    contraction: p.contraction,
    isAre: p.isAre,
    hasHave: p.hasHave,
    wasWere: p.wasWere,
    
    // NPC Details
    firstName: npc.name.firstName,
    lastName: npc.name.lastName,
    race: npc.race,
    ageDescriptor: npc.age.descriptor,
    
    // Shop Details
    shopName: shopName
  };

  // Use a RegExp to find all placeholders like {key}
  const regex = /{(\w+)}/g;


  return templateString.replace(regex, (match, key) => {

    if (data.hasOwnProperty(key)) {
      return data[key];
    }
    
    return match; 
  });
}