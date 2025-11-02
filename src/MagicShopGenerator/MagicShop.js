import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useData } from '../DataContext';
import { generateNewMagicShop } from '../generationService.js';
import { generateMagicItem } from '../MagicItemGenerator/magicItemGenerator.js'; 


// --- ALL GENERATOR FUNCTIONS HAVE BEEN MOVED to magicShopGenerator.js ---

function MagicShopPage() {

  const { currentShop, currentNpc, setCurrentShop, setCurrentNpc } = useData();
  
const [displayedItem, setDisplayedItem] = useState(() => {
    return (currentShop && currentShop.items) ? currentShop.items[0] : null;
  })

  if (!currentShop || !currentNpc) {
    return <Navigate to="/" replace />;
  }


  const handleReRoll = () => {

    const { shop, npc } = generateNewMagicShop();

    setCurrentShop(shop);
    setCurrentNpc(npc);
    setDisplayedItem(shop.items[0]);
  };

   const handleGenerateItem = () => {
    const newItem = generateMagicItem();
    setDisplayedItem(newItem);
  };
  
  const shop = currentShop;
  const keeper = currentNpc;

  // --- JSX ---
  return (
    <div className="magic-shop-generator" style={{ padding: '20px', fontFamily: 'sans-serif', lineHeight: '1.6' }}>
      <h1>Fantasy Magic Shop Generator</h1>
      <button onClick={handleReRoll} style={{ padding: '10px 15px', fontSize: '16px', cursor: 'pointer', marginBottom: '20px' }}>
        Generate New Shop (Re-roll)
      </button>

      <div className="shop-output" style={{ border: '1px solid #ccc', padding: '15px 30px', backgroundColor: '#f9f9f9', borderRadius: '5px', maxWidth: '700px', margin: '20px auto',textAlign: 'left' }}>
        <h2 style={{ marginTop: 0 }}>{shop.name}</h2>

        <section style={{ marginBottom: '12px' }}>
          <h3 style={{ margin: '8px 0' }}>Outside</h3>
          <p style={{ marginTop: 0 }}>{shop.outside}</p>
        </section>

        <hr style={{ border: 'none', borderTop: '2px solid #ddd', margin: '12px 0' }} />

        <section style={{ marginTop: '12px' }}>
          <h3 style={{ margin: '8px 0' }}>Inside</h3>
          <p style={{ marginTop: 0 }}>{shop.inside}</p>
        </section>

        <hr style={{ border: 'none', borderTop: '1px solid #eee', margin: '20px 0' }} />
        <h3>Shopkeeper</h3>
        
        <p>
          {shop.keeperIntro.split('[NPC_NAME]')[0]}
          
          {/* name as a link */}
          <Link to="/npc">
            {keeper.name.firstName} {keeper.name.lastName}
          </Link>
          
          {/* ", a tall elf." */}
          {shop.keeperIntro.split('[NPC_NAME]')[1]}

          {/* "Elara greets you..." */}
          {' ' + shop.keeperGreeting}
        </p>

        {/* --- MAGIC ITEM SECTION --- */}
        <section style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #eee' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: '0' }}>Featured Item</h3>
            <button onClick={handleGenerateItem} style={{ padding: '5px 10px', fontSize: '0.9em' }}>
              Re-roll Item
            </button>
          </div>
          
          {displayedItem ? (
            <div style={{ marginTop: '10px', backgroundColor: '#fff', padding: '15px', borderRadius: '4px', border: '1px solid #ddd' }}>
              <strong style={{ fontSize: '1.1em', color: '#333' }}>{displayedItem.name}</strong>
              <p style={{ margin: '5px 0 0 0' }}>
                <strong>Appearance:</strong> {displayedItem.appearance}
              </p>
              {displayedItem.flavor && (
                <p style={{ margin: '5px 0 0 0', fontStyle: 'italic', color: '#555' }}>
                  {displayedItem.flavor}
                </p>
              )}
              <p style={{ margin: '5px 0 0 0' }}>
                <strong>Effect:</strong> {displayedItem.effect}
              </p>
              {displayedItem.drawback && (
                <p style={{ margin: '5px 0 0 0' }}>
                  <strong>Drawback:</strong> {displayedItem.drawback}
                </p>
              )}
              <p style={{ margin: '5px 0 0 0' }}>
                <strong>Price:</strong> {displayedItem.price}
              </p>
            </div>
          ) : (
            <p>No item available to display.</p>
          )}
        </section>

      </div>
    </div>
  );
}

export default MagicShopPage;
