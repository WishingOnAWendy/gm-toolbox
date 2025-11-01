import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from './DataContext.js';
import { generateNewMagicShop } from './generationService.js';

function HomePage() {
  const navigate = useNavigate();
  const { setCurrentShop, setCurrentNpc } = useData();

  const handleGenerate = () => {
    // Call the generation service
    const { shop, npc } = generateNewMagicShop();


    setCurrentShop(shop);
    setCurrentNpc(npc);

    // Go to the shop page
    navigate('/shop');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', textAlign: 'center' }}>
      <h1>Fantasy Magic Shop Generator</h1>
      <button onClick={handleGenerate} style={{ padding: '10px 15px', fontSize: '16px', cursor: 'pointer' }}>
        Generate New Shop
      </button>
      <p style={{ marginTop: '20px' }}>Click the button to generate your first magic shop!</p>
    </div>
  );
}

export default HomePage;