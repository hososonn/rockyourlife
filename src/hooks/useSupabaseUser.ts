// useSupabaseUser.ts（カスタムフックとして作ると便利）

import { useEffect, useState } from "react";
import { supabase2 } from "../lib/supabaseClient";

export function useSupabaseUser() {
  const [user, setUser] = useState<null | { id: string }>(null);

  useEffect(() => {
    supabase2.auth.getUser().then(({ data: { user } }) => {
      setUser(user ?? null);
    });
  }, []);

  return user;
}
