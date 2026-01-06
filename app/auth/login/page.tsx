'use client';

import { useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider, db } from '@/lib/firebase'; // Ensure googleProvider is exported in firebase.ts
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useStore } from '@/store/useStore';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { Mail, Lock, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const setUser = useStore((state) => state.setUser);

  // --- GOOGLE LOGIN LOGIC ---
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const docRef = await getDoc(doc(db, "users", user.uid));
      
      let role = 'user'; // Default role for Google Login
      
      if (docRef.exists()) {
        role = docRef.data().role;
      } else {
        // If first time, create user doc
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: 'user', // Default to client
          photoURL: user.photoURL,
          createdAt: new Date().toISOString(),
        });
      }

      setUser({ 
        uid: user.uid, 
        email: user.email, 
        role: role as 'user' | 'provider' | 'admin',
        displayName: user.displayName || 'User'
      });
      
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (error: any) {
      console.error(error);
      toast.error("Google Login Failed");
    } finally {
      setIsLoading(false);
    }
  };

  // --- EMAIL LOGIN LOGIC ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const docRef = await getDoc(doc(db, "users", user.uid));
      const userData = docRef.data();

      setUser({ 
        uid: user.uid, 
        email: user.email, 
        role: userData?.role || 'user',
        displayName: userData?.name || user.displayName
      });

      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-10 rounded-2xl w-full max-w-md relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-pink-500" />
        <h2 className="text-3xl font-bold mb-2 text-center">Welcome Back</h2>
        <p className="text-gray-400 text-center mb-8">Sign in to manage your account</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-500" size={18} />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 p-3 rounded-lg glass-input" required placeholder="name@example.com" />
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-500" size={18} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 p-3 rounded-lg glass-input" required placeholder="••••••••" />
            </div>
          </div>
          <button type="submit" disabled={isLoading} className="w-full py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-bold transition flex justify-center">
            {isLoading ? <Loader2 className="animate-spin" /> : 'Sign In'}
          </button>
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-xs text-gray-500 uppercase">Or continue with</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        {/* GOOGLE BUTTON */}
        <button 
          onClick={handleGoogleLogin}
          type="button"
          className="w-full py-3 rounded-lg bg-white text-black font-bold hover:bg-gray-200 transition flex items-center justify-center gap-2"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google
        </button>

        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">Don't have an account? <Link href="/auth/register" className="text-indigo-400 hover:underline">Register</Link></p>
        </div>
      </motion.div>
    </div>
  );
}