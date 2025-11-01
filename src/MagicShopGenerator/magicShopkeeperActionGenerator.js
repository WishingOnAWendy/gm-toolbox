import { getRandomElement } from '../randomUtils.js';
import shopFragments from './shopFragments.json';


export function generateShopkeeperAction() {
  const patterns = shopFragments.keeperActionPatterns || ['noKeeper'];
  const pattern = getRandomElement(patterns);
  let sentence = "The shopkeeper is behind the counter."; // Default fallback

  try {
    switch (pattern) {
      case 'noKeeper': {
        const intro = getRandomElement(shopFragments.keeperAction_intros_noKeeper);
        const action = getRandomElement(shopFragments.keeperAction_noKeeper_actions);
        sentence = `${intro} ${action}.`;
        break;
      }
      case 'atCounter': {
        const intro = getRandomElement(shopFragments.keeperAction_intros);
        const location = getRandomElement(shopFragments.keeperAction_atCounter_locations);
        const action = getRandomElement(shopFragments.keeperAction_atCounter_actions);
        sentence = `${intro} ${location}, ${action}.`;
        break;
      }
      case 'withCustomer': {
        const intro = getRandomElement(shopFragments.keeperAction_withCustomer_intros);
        const action = getRandomElement(shopFragments.keeperAction_withCustomer_actions);
        sentence = `${intro} ${action}.`;
        break;
      }
      case 'generalShop': {
        const intro = getRandomElement(shopFragments.keeperAction_intros);
        const location = getRandomElement(shopFragments.keeperAction_generalShop_locations);
        const action = getRandomElement(shopFragments.keeperAction_generalShop_actions);
        sentence = `${intro} ${location}, ${action}.`;
        break;
      }
      case 'personalActivity': {
        const intro = getRandomElement(shopFragments.keeperAction_personalActivity_intros);
        const action = getRandomElement(shopFragments.keeperAction_personalActivity_actions);
        sentence = `${intro} ${action}.`;
        break;
      }
      case 'magicActivity': {
        const intro = getRandomElement(shopFragments.keeperAction_magicActivity_intros);
        const subject = getRandomElement(shopFragments.keeperAction_magicActivity_subjects);
        const action = getRandomElement(shopFragments.keeperAction_magicActivity_actions);
        sentence = `${intro} ${subject} ${action}.`;
        break;
      }
      default:
        sentence = "The shopkeeper is behind the counter.";
    }
  } catch (e) {
    console.error("Error in generateShopkeeperAction:", e);
    sentence = "The shopkeeper is behind the counter, watching you.";
  }

  // Return an object instead of just a string
  return {
    pattern: pattern,
    sentence: sentence
  };
}