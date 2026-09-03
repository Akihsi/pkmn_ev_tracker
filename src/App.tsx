import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { Tracker } from './pages/Tracker';
import { NuzlockeGuide } from './pages/NuzlockeGuide';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch initial auth session when app loads
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. Listen for auth changes (sign in, sign out, token refreshes)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-canvas text-ink">
        <div className="text-sm font-medium text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-full w-full bg-canvas font-sans text-ink">
        <AppHeader session={session} />
        <Routes>
          <Route path="/" element={<Tracker session={session} />} />
          <Route path="/nuzlocke" element={<NuzlockeGuide />} />
          <Route path="*" element={<Tracker session={session} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}