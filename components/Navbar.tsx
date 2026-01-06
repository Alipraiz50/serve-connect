'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/store/useStore';
import { auth } from '@/lib/firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { User, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, setUser } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    await auth.signOut();
    setUser(null);
    setIsOpen(false); // Close menu on action
    window.location.href = '/';
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <motion.nav 
        initial={{ y: -100 }} 
        animate={{ y: 0 }}
        className="fixed top-0 w-full z-50 glass-panel border-b border-white/5 h-16 px-6 flex items-center justify-between"
      >
        {/* LOGO */}
        <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 z-50">
          ServeConnect
        </Link>

        {/* --- DESKTOP MENU (Hidden on Mobile) --- */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/services" className="text-sm font-medium text-gray-300 hover:text-white transition">
            Services
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2 text-sm bg-indigo-600/80 hover:bg-indigo-600 px-4 py-2 rounded-full transition">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="text-gray-400 hover:text-white transition">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Link href="/auth/login" className="text-sm text-white/80 hover:text-white py-2">
                Login
              </Link>
              <Link href="/auth/register" className="text-sm bg-white text-black px-4 py-2 rounded-full font-bold hover:bg-gray-200 transition">
                Join Now
              </Link>
            </div>
          )}
        </div>

        {/* --- MOBILE TOGGLE BUTTON (Visible only on Mobile) --- */}
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="md:hidden text-gray-300 hover:text-white focus:outline-none z-50"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </motion.nav>

      {/* --- MOBILE DROPDOWN MENU --- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-0 w-full glass-panel border-b border-white/5 z-40 md:hidden flex flex-col p-6 gap-4 shadow-2xl"
          >
            <Link 
              href="/services" 
              onClick={closeMenu}
              className="text-lg font-medium text-gray-300 hover:text-white transition border-b border-white/5 pb-2"
            >
              Services
            </Link>

            {user ? (
              <div className="flex flex-col gap-4">
                <Link 
                  href="/dashboard" 
                  onClick={closeMenu}
                  className="flex items-center gap-2 text-lg font-medium text-white bg-indigo-600/20 p-3 rounded-lg"
                >
                  <LayoutDashboard size={20} /> Dashboard
                </Link>
                <button 
                  onClick={handleLogout} 
                  className="flex items-center gap-2 text-lg font-medium text-red-400 hover:text-red-300 transition"
                >
                  <LogOut size={20} /> Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3 mt-2">
                <Link 
                  href="/auth/login" 
                  onClick={closeMenu}
                  className="text-center w-full py-3 rounded-lg bg-white/5 hover:bg-white/10 text-white transition"
                >
                  Login
                </Link>
                <Link 
                  href="/auth/register" 
                  onClick={closeMenu}
                  className="text-center w-full py-3 rounded-lg bg-white text-black font-bold hover:bg-gray-200 transition"
                >
                  Join Now
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}