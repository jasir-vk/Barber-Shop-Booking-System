"use client";

import { useEffect, useState, useCallback, createContext, useContext } from "react";
import { useSupabase } from "@/providers/supabase-provider";
import type { Profile } from "@/types/database";
import type { User } from "@supabase/supabase-js";

interface UserState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
}

// Global cache so multiple useUser() calls share the same data
let globalCache: UserState = { user: null, profile: null, loading: true };
let globalFetchPromise: Promise<void> | null = null;
let globalListenerSet = false;

export function useUser(): UserState {
  const supabase = useSupabase();
  const [state, setState] = useState<UserState>(globalCache);

  useEffect(() => {
    // Fast path: use getSession() first (cached, no network call)
    async function initUser() {
      if (globalFetchPromise) {
        await globalFetchPromise;
        setState({ ...globalCache });
        return;
      }

      globalFetchPromise = (async () => {
        // getSession() is instant (from memory/cookie), no network round-trip
        const { data: { session } } = await supabase.auth.getSession();
        const currentUser = session?.user ?? null;

        globalCache = { user: currentUser, profile: null, loading: !!currentUser };
        setState({ ...globalCache });

        if (currentUser) {
          // Fetch profile in background — user avatar shows immediately from session
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", currentUser.id)
            .single();

          globalCache = { user: currentUser, profile: profileData, loading: false };
          setState({ ...globalCache });
        } else {
          globalCache = { user: null, profile: null, loading: false };
          setState({ ...globalCache });
        }
      })();

      await globalFetchPromise;
      globalFetchPromise = null;
    }

    initUser();

    // Listen for auth changes (login/logout) — only set up once globally
    if (!globalListenerSet) {
      globalListenerSet = true;
      supabase.auth.onAuthStateChange(async (_event, session) => {
        const newUser = session?.user ?? null;

        if (newUser) {
          globalCache = { user: newUser, profile: globalCache.profile, loading: true };
          setState({ ...globalCache });

          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", newUser.id)
            .single();

          globalCache = { user: newUser, profile: profileData, loading: false };
        } else {
          globalCache = { user: null, profile: null, loading: false };
        }

        setState({ ...globalCache });
      });
    }
  }, [supabase]);

  return state;
}
