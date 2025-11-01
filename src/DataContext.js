import React, { createContext, useState, useContext } from 'react';

const DataContext = createContext();


export function useData() {
  return useContext(DataContext);
}


export function DataProvider({ children }) {
  const [currentShop, setCurrentShop] = useState(null);
  const [currentNpc, setCurrentNpc] = useState(null);

 
  const value = {
    currentShop,
    setCurrentShop,
    currentNpc,
    setCurrentNpc,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}