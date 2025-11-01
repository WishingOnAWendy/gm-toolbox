import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useData } from './DataContext';
import { getArticle } from './randomUtils.js';
import { getPronouns } from './npcUtils.js';
import './NpcPage.css';

function NpcPage() {
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const { currentNpc, currentShop } = useData();

  if (!currentNpc) {
    return <Navigate to="/" replace />;
  }

  const npc = currentNpc;
  const shop = currentShop;

  // --- Pronoun Helper  ---
  const p = getPronouns(npc.gender); 
  const capSubject = p.subject.charAt(0).toUpperCase() + p.subject.slice(1);

  // --- Outfit Helper  ---
  let outfitExtras = [];
  if (npc.outfit.accessory && npc.outfit.accessory !== "nothing") {
    outfitExtras.push(`${p.hasHave} on ${getArticle(npc.outfit.accessory)} ${npc.outfit.accessory}`);
  }
  if (npc.outfit.head && npc.outfit.head !== "nothing") {
    outfitExtras.push(`${p.isAre} wearing ${getArticle(npc.outfit.head)} ${npc.outfit.head}`);
  }
  
  let outfitExtrasSentence = "";
  if (outfitExtras.length === 2) {
    outfitExtrasSentence = `${capSubject} also ${outfitExtras.join(' and ')}.`;
  } else if (outfitExtras.length === 1) {
    outfitExtrasSentence = `${capSubject} also ${outfitExtras[0]}.`;
  }

  return (
    <div className="npc-page-wrapper">
      <div className="npc-page-content">
        
        {/* --- Header --- */}
        <div className="npc-header">
          <Link to="/shop" className="npc-back-link">
             &larr; Back to {shop ? shop.name : "the shop"}
          </Link>
          <h1>{npc.name.firstName} {npc.name.lastName}</h1>
          <p className="npc-occupation"><em>{npc.social.occupation}</em></p>
        </div>

        {/* --- Physical Description --- */}
        <div className="npc-section">
          <h2>Physical Description</h2>
           <p>
            {npc.name.firstName} is {getArticle(npc.age.descriptor)}  <span className="tooltip" data-tooltip={`${npc.age.number} years old`}>{npc.age.descriptor}</span> {npc.gender.toLowerCase()} {npc.race}. {capSubject} {p.isAre} <span className="tooltip" data-tooltip={npc.physical.height}>{npc.physical.heightDescriptor}</span> with a {npc.physical.weightDescriptor} build and {npc.physical.skinTone} skin.
          </p>
          <p>
            {npc.name.firstName} has {npc.physical.hairColor} {npc.physical.hairStyle}. {capSubject} {p.hasHave} {getArticle(npc.physical.face)} {npc.physical.face} face with {npc.physical.eyeColor} eyes. A notable feature {p.isAre} {npc.physical.distinguishingFeature}.
          </p>
          <p>
            {npc.name.firstName} is wearing {npc.outfit.torso}, {npc.outfit.legs}, and {npc.outfit.feet}. {outfitExtrasSentence}
          </p>
        </div>

        {/* --- Personality --- */}
        <div className="npc-section">
          <h2>Personality</h2>
          <p>
            {npc.name.firstName} is {npc.personality.trait}. When {p.contraction} calm {p.subject} {npc.personality.calmResponse}, and when {p.subject} get stressed {p.subject} {npc.personality.stressResponse}.
          </p>
          <p>
            {npc.name.firstName}'s voice is {npc.voice.description} and {p.subject} {p.hasHave} {getArticle(npc.voice.quirk)} {npc.voice.quirk}.
          </p>
        </div>

        {/* --- Inventory --- */}
        <div className="npc-section">
          <button 
            className="collapsible-header" 
            onClick={() => setInventoryOpen(!inventoryOpen)}
            aria-expanded={inventoryOpen}
          >
            <h2>In Their Pockets</h2>
            <span className="collapsible-icon">{inventoryOpen ? '−' : '+'}</span>
          </button>
          {inventoryOpen && (
            <div className="collapsible-content">
              <p>
                {npc.name.firstName} is currently carrying {npc.inventory.money} and {getArticle(npc.inventory.pockets)} {npc.inventory.pockets} with them.
              </p>
            </div>
          )}
        </div>

        {/* --- History & Relationships --- */}
        <div className="npc-section">
          <button 
            className="collapsible-header" 
            onClick={() => setHistoryOpen(!historyOpen)}
            aria-expanded={historyOpen}
          >
            <h2>History & Relationships</h2>
            <span className="collapsible-icon">{historyOpen ? '−' : '+'}</span>
          </button>
          {historyOpen && (
            <div className="collapsible-content">
              <p>
                {npc.history.backstory}
              </p>
              <p>
                {capSubject} {p.isAre} {npc.history.relationshipStatus.toLowerCase()} and {npc.history.family.toLowerCase()}.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default NpcPage;