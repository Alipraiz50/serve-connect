'use client';

import { useState, Suspense } from 'react'; // Added Suspense
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import { useStore } from '@/store/useStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { User, Briefcase, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

// 1. THE MAIN CONTENT COMPONENT (Moves all logic here)
function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setUser = useStore((state) => state.setUser);
  
  // Safe check for role param
  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'user';

  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<'user' | 'provider'>(initialRole);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGoogleRegister = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      const docRef = await getDoc(doc(db, "users", user.uid));
      
      if (!docRef.exists()) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          role: role,
          photoURL: user.photoURL,
          createdAt: new Date().toISOString(),
        });
      }

      setUser({ 
        uid: user.uid, 
        email: user.email, 
        role: role,
        displayName: user.displayName || 'User'
      });
      
      toast.success(`Welcome, ${user.displayName}!`);
      router.push('/dashboard');
    } catch (error: any) {
      toast.error("Google Signup Failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) return toast.error("Passwords do not match");
    if (formData.password.length < 6) return toast.error("Password too short");

    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: formData.name });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        role: role,
        createdAt: new Date().toISOString(),
        photoURL: `https://i.pravatar.cc/150?u=${user.uid}`,
      });

      setUser({ 
        uid: user.uid, 
        email: user.email, 
        role: role,
        displayName: formData.name 
      });

      toast.success(`Welcome, ${formData.name}!`);
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel w-full max-w-lg rounded-2xl overflow-hidden relative"
    >
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${role === 'user' ? 'from-indigo-500 to-blue-500' : 'from-pink-500 to-purple-500'}`} />

      <div className="p-8 md:p-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Create Account</h2>
          <p className="text-gray-400">Join the future of service connections.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8 p-1 bg-black/40 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={`flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
              role === 'user' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <User size={18} /> Client
          </button>
          <button
            type="button"
            onClick={() => setRole('provider')}
            className={`flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
              role === 'provider' ? 'bg-pink-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Briefcase size={18} /> Provider
          </button>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input name="name" type="text" placeholder="Full Name" value={formData.name} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-xl glass-input" required />
            </div>
          </div>
          <div>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-xl glass-input" required />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-xl glass-input" required minLength={6} />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input name="confirmPassword" type="password" placeholder="Confirm" value={formData.confirmPassword} onChange={handleChange} className="w-full pl-11 pr-4 py-3 rounded-xl glass-input" required minLength={6} />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
              role === 'user' ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-pink-600 hover:bg-pink-500'
            }`}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Get Started <ArrowRight size={20} /></>}
          </button>
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-xs text-gray-500 uppercase">Or sign up with</span>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        <button 
          onClick={handleGoogleRegister}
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

        <div className="mt-8 text-center">
          <p className="text-gray-400 text-sm">Already have an account? <Link href="/auth/login" className="text-white font-bold hover:underline">Sign In</Link></p>
        </div>
      </div>
    </motion.div>
  );
}

// 2. THE LOADING STATE COMPONENT
function LoadingState() {
  return (
    <div className="glass-panel w-full max-w-lg rounded-2xl p-10 flex items-center justify-center min-h-[500px]">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin text-indigo-500" size={40} />
        <p className="text-gray-400">Loading registration...</p>
      </div>
    </div>
  );
}

// 3. THE DEFAULT EXPORT (Wraps content in Suspense)
export default function Register() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <Suspense fallback={<LoadingState />}>
        <RegisterContent />
      </Suspense>
    </div>
  );
}