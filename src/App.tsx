import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { Tracker } from './pages/Tracker';
import { NuzlockeGuide } from './pages/NuzlockeGuide';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-full w-full bg-canvas font-sans text-ink">
        <AppHeader />
        <Routes>
          <Route path="/" element={<Tracker />} />
          <Route path="/nuzlocke" element={<NuzlockeGuide />} />
          <Route path="*" element={<Tracker />} />
        </Routes>
      </div>
    </BrowserRouter>);

}