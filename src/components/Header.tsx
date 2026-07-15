import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Package, ShieldCheck, User, LogOut } from 'lucide-react';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

export default function Header() {
  const location = useLocation();
  const user = auth.currentUser;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <ShieldCheck className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold tracking-tight text-gray-900">VeriChain</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/manufacturer"
            className={cn(
              "text-sm font-medium transition-colors hover:text-blue-600",
              location.pathname.startsWith('/manufacturer') ? "text-blue-600" : "text-gray-600"
            )}
          >
            Manufacturer
          </Link>
          <Link
            to="/consumer"
            className={cn(
              "text-sm font-medium transition-colors hover:text-blue-600",
              location.pathname.startsWith('/consumer') ? "text-blue-600" : "text-gray-600"
            )}
          >
            Consumer
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs font-medium text-gray-900">{user.email}</span>
              </div>
              <button
                onClick={() => auth.signOut()}
                className="flex items-center gap-2 rounded-full border border-gray-200 p-2 text-gray-600 transition-colors hover:bg-gray-50"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
