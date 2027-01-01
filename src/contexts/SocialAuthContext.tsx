"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  createInitialStore,
  loadSocialProgress,
  saveSocialProgress,
  SocialProgressStore,
  updateSocialProfile,
} from "@/lib/socialProgress";

interface SocialAuthContextType {
  user: User | null;
  authLoading: boolean;
  hydrated: boolean;
  error: string | null;
  store: SocialProgressStore;
  updateStore: (
    updater: (prev: SocialProgressStore) => SocialProgressStore
  ) => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (handleName: string, avatarEmoji: string) => Promise<void>;
}

const SocialAuthContext = createContext<SocialAuthContextType>({
  user: null,
  authLoading: true,
  hydrated: false,
  error: null,
  store: createInitialStore(),
  updateStore: () => {},
  login: async () => {},
  logout: async () => {},
  saveProfile: async () => {},
});

export const useSocialAuth = () => useContext(SocialAuthContext);

export function SocialAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [store, setStore] = useState<SocialProgressStore>(() =>
    createInitialStore()
  );
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    const local = loadSocialProgress();
    setStore(local);
    setHydrated(true);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      userRef.current = currentUser;
      setUser(currentUser);

      if (currentUser) {
        try {
          const profileDocRef = doc(db, "users", currentUser.uid);
          const socialDocRef = doc(
            db,
            "users",
            currentUser.uid,
            "social_progress",
            "state"
          );

          const [profileSnap, socialSnap] = await Promise.all([
            getDoc(profileDocRef),
            getDoc(socialDocRef),
          ]);

          let sharedHandleName = "";
          let sharedAvatarEmoji = "";

          if (profileSnap.exists()) {
            const pdata = profileSnap.data();
            sharedHandleName =
              typeof pdata.handleName === "string" ? pdata.handleName : "";
            sharedAvatarEmoji =
              typeof pdata.avatarEmoji === "string" ? pdata.avatarEmoji : "";
          } else {
            await setDoc(
              profileDocRef,
              {
                uid: currentUser.uid,
                displayName: currentUser.displayName || "User",
                photoURL: currentUser.photoURL,
                email: currentUser.email,
                createdAt: serverTimestamp(),
                lastLoginAt: serverTimestamp(),
              },
              { merge: true }
            );
          }

          const latestLocal = loadSocialProgress();
          let merged: SocialProgressStore;

          if (socialSnap.exists()) {
            const cloud = socialSnap.data() as Partial<SocialProgressStore>;
            const base = createInitialStore();
            merged = {
              ...base,
              ...cloud,
              profile: {
                handleName:
                  sharedHandleName ||
                  cloud.profile?.handleName ||
                  latestLocal.profile.handleName,
                avatarEmoji:
                  sharedAvatarEmoji !== ""
                    ? sharedAvatarEmoji
                    : cloud.profile?.avatarEmoji ??
                      latestLocal.profile.avatarEmoji,
              },
              terms: cloud.terms ?? {},
              completedScenes: cloud.completedScenes ?? {},
              completedTimelines: cloud.completedTimelines ?? {},
              summaryHistory: cloud.summaryHistory ?? [],
              studyCalendar: cloud.studyCalendar ?? [],
            };
          } else {
            merged = {
              ...latestLocal,
              profile: {
                handleName: sharedHandleName || latestLocal.profile.handleName,
                avatarEmoji:
                  sharedAvatarEmoji !== ""
                    ? sharedAvatarEmoji
                    : latestLocal.profile.avatarEmoji,
              },
            };
            await setDoc(
              socialDocRef,
              { ...merged, updatedAt: serverTimestamp() },
              { merge: true }
            );
          }

          saveSocialProgress(merged);
          setStore(merged);
        } catch (e: unknown) {
          console.error("Failed to sync social progress with Firestore:", e);
          setError("クラウド同期に失敗しました（ローカル保存は継続します）。");
        }
      }

      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const syncToCloud = useCallback(
    async (uid: string, nextStore: SocialProgressStore) => {
      try {
        const socialDocRef = doc(db, "users", uid, "social_progress", "state");
        await setDoc(
          socialDocRef,
          {
            ...nextStore,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (e) {
        console.error("Cloud save error:", e);
      }
    },
    []
  );

  const updateStore = useCallback(
    (updater: (prev: SocialProgressStore) => SocialProgressStore) => {
      setStore((prev) => {
        const next = updater(prev);
        saveSocialProgress(next);
        const currentUser = userRef.current;
        if (currentUser) {
          void syncToCloud(currentUser.uid, next);
        }
        return next;
      });
    },
    [syncToCloud]
  );

  const login = async () => {
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e: unknown) {
      console.error("Login Error:", e);
      setError(
        e instanceof Error ? e.message : "Googleログインに失敗しました。"
      );
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const saveProfile = async (handleName: string, avatarEmoji: string) => {
    const cleaned = handleName.replace(/[\x00-\x1F\x7F]/g, "").trim();
    if (!cleaned) throw new Error("ハンドルネームを入力してください。");
    if (cleaned.length > 16) {
      throw new Error("ハンドルネームは16文字以内で入力してください。");
    }

    const emojiVal = avatarEmoji.trim();

    updateStore((prev) => updateSocialProfile(prev, cleaned, emojiVal));

    const currentUser = userRef.current;
    if (currentUser) {
      const profileDocRef = doc(db, "users", currentUser.uid);
      await setDoc(
        profileDocRef,
        {
          handleName: cleaned,
          avatarEmoji: emojiVal,
          profileUpdatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  };

  return (
    <SocialAuthContext.Provider
      value={{
        user,
        authLoading,
        hydrated,
        error,
        store,
        updateStore,
        login,
        logout,
        saveProfile,
      }}
    >
      {children}
    </SocialAuthContext.Provider>
  );
}
