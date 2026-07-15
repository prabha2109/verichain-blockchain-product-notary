import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithPopup, 
  GoogleAuthProvider,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { getUserProfile, createUserProfile } from '../services/userService';
import { UserProfile } from '../types';
import { ShieldCheck, User, Factory, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  user: any;
  profile: UserProfile | null;
}

export default function Login({ user, profile }: LoginProps) {
  const navigate = useNavigate();
  const [roleSelection, setRoleSelection] = useState<'manufacturer' | 'consumer' | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const existingProfile = await getUserProfile(result.user.uid);
      
      if (!existingProfile) {
        // Stay on page to select role
      } else {
        navigate(existingProfile.role === 'manufacturer' ? '/manufacturer' : '/consumer');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async () => {
    if (!user || !roleSelection) return;
    setLoading(true);
    try {
      const newProfile: UserProfile = {
        uid: user.uid,
        email: user.email!,
        role: roleSelection,
        name: user.displayName || 'User',
        ...(roleSelection === 'manufacturer' ? { company: '' } : {})
      };
      // await createUserProfile(newProfile);

navigate(
  roleSelection === 'manufacturer'
    ? '/manufacturer'
    : '/consumer'
);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (user && !profile) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl border border-gray-100"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">Complete Profile</h2>
            <p className="mt-2 text-sm text-gray-600">Choose your account type to continue</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => setRoleSelection('manufacturer')}
              className={`flex w-full items-center justify-between rounded-xl border-2 p-4 transition-all ${
                roleSelection === 'manufacturer' 
                  ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' 
                  : 'border-gray-100 hover:border-blue-200'
              }`}
            >
              <div className="flex items-center gap-4 text-left">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Factory className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Manufacturer</div>
                  <div className="text-xs text-gray-500">I want to register and notarize products</div>
                </div>
              </div>
              {roleSelection === 'manufacturer' && <ChevronRight className="h-5 w-5 text-blue-600" />}
            </button>

            <button
              onClick={() => setRoleSelection('consumer')}
              className={`flex w-full items-center justify-between rounded-xl border-2 p-4 transition-all ${
                roleSelection === 'consumer' 
                  ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' 
                  : 'border-gray-100 hover:border-blue-200'
              }`}
            >
              <div className="flex items-center gap-4 text-left">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600">
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Consumer</div>
                  <div className="text-xs text-gray-500">I want to verify product authenticity</div>
                </div>
              </div>
              {roleSelection === 'consumer' && <ChevronRight className="h-5 w-5 text-green-600" />}
            </button>
          </div>

          <button
            disabled={!roleSelection || loading}
            onClick={handleCompleteRegistration}
            className="w-full rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white transition-all hover:bg-gray-800 disabled:bg-gray-200"
          >
            {loading ? 'Processing...' : 'Get Started'}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8 text-center"
      >
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 shadow-xl shadow-blue-600/30">
          <ShieldCheck className="h-10 w-10 text-white" />
        </div>
        
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-sm text-gray-600">Secure your project with blockchain</p>
        </div>

        <button
          onClick={handleSignIn}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white px-6 py-3 font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" className="h-5 w-5" alt="Google" />
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>

        <p className="text-xs text-gray-500">
          By signing in you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}
