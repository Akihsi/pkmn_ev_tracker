import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { ExternalLinkIcon } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { signOut } from '../services/authService';
import { AuthModal } from './AuthModal';

const NUZLOCKE_URL = 'https://nuzlocke-redux.vercel.app/game';

interface AppHeaderProps {
  session: Session | null;
}

export function AppHeader({ session }: AppHeaderProps) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-6 py-3">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-sm font-bold tracking-tight text-accent">EV</span>
          <span className="text-sm font-semibold tracking-tight text-ink">Tracker</span>
        </div>

        <nav aria-label="Sections" className="flex items-center gap-1">
          {[
            { to: '/', label: 'Party' },
            { to: '/nuzlocke', label: 'Nuzlocke' }
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `rounded px-2.5 py-1 text-xs font-medium transition-colors duration-150 ease-snap ${
                  isActive ? 'bg-raised text-ink' : 'text-muted hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth Actions & External Link */}
        <div className="ml-auto flex items-center gap-4">
          <a
            href={NUZLOCKE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-[11px] font-medium text-muted transition-colors duration-150 ease-snap hover:text-accent"
          >
            Nuzlocke Redux
            <ExternalLinkIcon className="h-3 w-3" aria-hidden="true" />
          </a>

          {session ? (
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted">{session.user.email}</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded bg-raised px-2.5 py-1 text-xs font-medium text-ink transition-colors duration-150 ease-snap hover:bg-line"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="rounded bg-accent px-3 py-1 text-xs font-medium text-white transition-colors duration-150 ease-snap hover:opacity-90"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </header>
  );
}