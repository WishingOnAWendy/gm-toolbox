import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import MagicShopPage from './MagicShopGenerator/MagicShop.js'; // Your refactored shop page
import NpcPage from './NpcPage.js'; // Your new NPC page
import HomePage from './HomePage.js'; // Your new Home page

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<MagicShopPage />} />
        <Route path="/npc" element={<NpcPage />} />
      </Routes>
    </div>
  );
}

export default App;