
import { generateNewMagicShop as generateMagicShop } from './MagicShopGenerator/magicShopGenerator.js';
// import { generateNewBlacksmith } from './blacksmithGenerator.js';
// import { generateNewAlchemist } from './alchemistGenerator.js'; 

export function generateNewMagicShop() {
  return generateMagicShop();
}

// In the future:
// export function generateNewShop(shopType) {
//   switch(shopType) {
//     case 'blacksmith': return generateNewBlacksmith();
//     case 'alchemist': return generateNewAlchemist();
//     case 'magic':
//     default:
//       return generateNewMagicShop();
//   }
// }