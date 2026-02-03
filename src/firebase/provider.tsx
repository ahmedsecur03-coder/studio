'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore, doc, setDoc, collection, getDocs, addDoc, getDoc } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { Storage } from 'firebase/storage';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: Storage;
}

// Internal state for user authentication
interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean; // True if core services (app, firestore, auth instance) are provided
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null; // The Auth service instance
  storage: Storage | null;
  // User authentication state
  user: User | null;
  isUserLoading: boolean; // True during initial auth check
  userError: Error | null; // Error from auth listener
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: Storage;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Return type for useUser() - specific to user auth state
export interface UserHookResult { // Renamed from UserAuthHookResult for consistency if desired, or keep as UserAuthHookResult
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: true, // Start loading until first auth event
    userError: null,
  });

  // Effect to subscribe to Firebase auth state changes
  useEffect(() => {
    if (!auth || !firestore) {
      setUserAuthState({ user: null, isUserLoading: false, userError: new Error("Auth or Firestore service not provided.") });
      return;
    }

    const seedDatabase = async () => {
        console.log("Checking database for initial data...");
        
        // 1. Seed Categories if they don't exist
        const categoriesToSeed = [
            { id: 'commercial', name: { en: 'Commercial', ar: 'إعلانات تجارية' }, description: { en: 'Voice-overs for commercials.', ar: 'تعليق صوتي للإعلانات التجارية.' } },
            { id: 'documentary', name: { en: 'Documentary', ar: 'أفلام وثائقية' }, description: { en: 'Voice-overs for documentaries.', ar: 'تعليق صوتي للأفلام الوثائقية.' } },
            { id: 'ivr', name: { en: 'IVR', ar: 'رد آلي' }, description: { en: 'IVR and telephony systems.', ar: 'أنظمة الرد الآلي والهاتف.' } }
        ];
  
        for (const cat of categoriesToSeed) {
            const catRef = doc(firestore, 'categories', cat.id);
            const catDoc = await getDoc(catRef);
            if (!catDoc.exists()) {
                console.log(`Seeding category: ${cat.id}`);
                await setDoc(catRef, { name: cat.name, description: cat.description });
            }
        }
  
        // 2. Seed Audio Works if the collection is empty
        const audioWorksRef = collection(firestore, 'audio_files');
        const audioWorksSnapshot = await getDocs(audioWorksRef);
  
        if (audioWorksSnapshot.empty) {
            console.log("Seeding audio works...");
            const generateWaveform = () => Array.from({ length: 100 }, () => Math.random());
            
            const worksToSeed = [
              {
                title: { en: 'Luxury Car Ad', ar: 'إعلان سيارة فاخرة' },
                description: { en: 'A powerful and sleek voice for a luxury car advertisement.', ar: 'صوت قوي وأنيق لإعلان سيارة فاخرة.' },
                category: 'commercial',
                language: 'Arabic',
                style: 'Energetic',
                audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
              },
              {
                title: { en: 'Nature Documentary', ar: 'وثائقي عن الطبيعة' },
                description: { en: 'A calm and engaging narration for a nature documentary.', ar: 'سرد هادئ وجذاب لوثائقي عن الطبيعة.' },
                category: 'documentary',
                language: 'English',
                style: 'Narrative',
                audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
              },
              {
                title: { en: 'Corporate IVR', ar: 'رد آلي للشركات' },
                description: { en: 'Professional and clear voice for a corporate IVR system.', ar: 'صوت احترافي وواضح لنظام الرد الآلي للشركات.' },
                category: 'ivr',
                language: 'Both',
                style: 'Corporate',
                audioSrc: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
              },
            ];
  
            for (const work of worksToSeed) {
                await addDoc(audioWorksRef, {
                  ...work,
                  waveform: generateWaveform(),
                });
            }
             console.log("Finished seeding audio works.");
        } else {
          console.log("Audio works collection is not empty, skipping seeding.");
        }
      };

    setUserAuthState({ user: null, isUserLoading: true, userError: null }); // Reset on auth instance change

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => { // Auth state determined
        if (firebaseUser && firestore) {
          const userDocRef = doc(firestore, 'users', firebaseUser.uid);
          setDoc(userDocRef, {
              displayName: firebaseUser.displayName,
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL,
              createdAt: new Date().toISOString(),
          }, { merge: true }).catch(error => {
              console.error("Error writing user profile:", error);
          });
          
          if (firebaseUser.email === 'admin@gmail.com') {
             if (typeof window !== 'undefined') {
                const hasSeeded = localStorage.getItem('db_seeded_v1');
                if (!hasSeeded) {
                    seedDatabase().then(() => {
                        localStorage.setItem('db_seeded_v1', 'true');
                        console.log("Database seeding process finished.");
                    }).catch(error => {
                      console.error("Error seeding database:", error);
                    });
                }
            }
          }
        }
        setUserAuthState({ user: firebaseUser, isUserLoading: false, userError: null });
      },
      (error) => { // Auth listener error
        console.error("FirebaseProvider: onAuthStateChanged error:", error);
        setUserAuthState({ user: null, isUserLoading: false, userError: error });
      }
    );
    return () => unsubscribe(); // Cleanup
  }, [auth, firestore]);
  
  // Memoize the context value
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseApp && firestore && auth && storage);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseApp : null,
      firestore: servicesAvailable ? firestore : null,
      auth: servicesAvailable ? auth : null,
      storage: servicesAvailable ? storage : null,
      user: userAuthState.user,
      isUserLoading: userAuthState.isUserLoading,
      userError: userAuthState.userError,
    };
  }, [firebaseApp, firestore, auth, storage, userAuthState]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services and user authentication state.
 * Throws error if core services are not available or used outside provider.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider.');
  }

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth || !context.storage) {
    throw new Error('Firebase core services not available. Check FirebaseProvider props.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    storage: context.storage,
    user: context.user,
    isUserLoading: context.isUserLoading,
    userError: context.userError,
  };
};

/** Hook to access Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  return auth;
};

/** Hook to access Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  return firestore;
};

/** Hook to access Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
};

/** Hook to access Firebase Storage instance. */
export const useStorage = (): Storage => {
  const { storage } = useFirebase();
  return storage;
};

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook specifically for accessing the authenticated user's state.
 * This provides the User object, loading status, and any auth errors.
 * @returns {UserHookResult} Object with user, isUserLoading, userError.
 */
export const useUser = (): UserHookResult => { // Renamed from useAuthUser
  const { user, isUserLoading, userError } = useFirebase(); // Leverages the main hook
  return { user, isUserLoading, userError };
};
