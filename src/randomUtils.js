// get a random element from an array
export function getRandomElement(arr) {
  if (!arr || arr.length === 0) {
    return "INVALID_ARRAY";
  }
  const randomIndex = Math.floor(Math.random() * arr.length);
  return arr[randomIndex];
}

// A/An function
export function getArticle(word) {
  if (!word) return 'a';
  const firstLetter = word.trim()[0].toLowerCase();
  // Basic check - doesn't handle all exceptions like 'hour' or 'unicorn' yet
  return ('aeiou'.includes(firstLetter)) ? 'an' : 'a';
}

//ensure first letter is lowercase
export function ensureLowercase(str) {
    if (!str || str.length === 0) return '';
    return str.charAt(0).toLowerCase() + str.slice(1);
}

//ensure first letter is uppercase
export function ensureUppercase(str) {
    if (!str || str.length === 0) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}


// Basic pluralization
export function pluralize(noun) {
  if (!noun) return '';
  const lowerNoun = noun.toLowerCase();

  // Don't pluralize words that seem plural already
  if (lowerNoun.endsWith('s')) {
      return noun;
  }


  if (lowerNoun.endsWith('y') && !'aeiou'.includes(lowerNoun.slice(-2, -1))) {
    return noun.slice(0, -1) + 'ies'; // city -> cities
  } else if (lowerNoun.endsWith('sh') || lowerNoun.endsWith('ch') || lowerNoun.endsWith('x') || lowerNoun.endsWith('z')) {
     return noun + 'es'; // bush -> bushes
  } else {
    return noun + 's'; // cat -> cats
  }
}

//get weighted element from array
export function getWeightedElement(arr, weightMapOrArray) {
  if (!arr || arr.length === 0) return null;
  const weights = arr.map((item, i) => {
    if (Array.isArray(weightMapOrArray)) return weightMapOrArray[i] || 0;
    if (typeof weightMapOrArray === 'function') return weightMapOrArray(item, i) || 0;
    if (weightMapOrArray && typeof weightMapOrArray === 'object') return weightMapOrArray[item] || 0;
    return 1;
  });
  const total = weights.reduce((s, w) => s + (w > 0 ? w : 0), 0);
  if (total <= 0) return getRandomElement(arr);
  let r = Math.random() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weights[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

export function shuffleArray(arr) {
  let array = [...arr];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function getRandomIntInRange(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function fixGrammar(sentence) {
  if (typeof sentence !== 'string' || !sentence) return "";
  
  
  //resolve a/an articles
  let fixedSentence = sentence.replace(/\b(a|A)\s+([aeiouAEIOU]\w*)/g, (match, article, word) => {
    
    if (word.startsWith('one') || word.startsWith('uni') || word.startsWith('use')) {
      return `${article} ${word}`;
    }
    const newArticle = (article === 'a') ? 'an' : 'An';
    return `${newArticle} ${word}`;
  });

  
  fixedSentence = fixedSentence.replace(/\b(an|An)\s+([bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTUVWXYZ]\w*)/g, (match, article, word) => {
    const newArticle = (article === 'an') ? 'a' : 'A';
    return `${newArticle} ${word}`;
  });
  
  // Ensure the first letter is uppercase

  return ensureUppercase(fixedSentence);
}