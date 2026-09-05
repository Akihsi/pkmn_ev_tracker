// src/App.tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppHeader } from './components/AppHeader';
import { Tracker } from './pages/Tracker';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (isMounted) setSession(session);
      })
      .catch((err) => {
        console.error('Failed to retrieve initial auth session:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setSession(session);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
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
          <Route path="/" element={<Tracker />} />
          {/* External Redirect for /nuzlocke */}
          <Route
            path="/nuzlocke"
            element={
              <ExternalRedirect url="https://nuzlocke.netlify.app" />
            }
          />
          <Route path="*" element={<Tracker />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

// Helper component for clean external redirection
function ExternalRedirect({ url }: { url: string }) {
  useEffect(() => {
    window.location.href = url;
  }, [url]);

  return (
    <div className="flex min-h-[400px] items-center justify-center text-sm text-slate-400">
      Redirecting to Nuzlocke guide...
    </div>
  );
}