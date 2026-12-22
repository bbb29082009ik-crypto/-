/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import JournalProvider from "./JournalProvider";
import { useSaved } from "../travel/useSaved";


const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [user, setUser] = useState();
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [client, setClient] = useState(null);
  useEffect(() => {
    let active = true;
    let subscription;
    import("../supabase").then(({ supabase }) => {
      if (!active) return;
      if (!supabase) return setUser(null);
      setClient(supabase);
      subscription = supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          setRecovery(true);
        }
        if (!session) setRecovery(false);
        setUser(session?.user ?? null);
      }).data.subscription;
    }).catch(() => { if (active) setUser(null); });
    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);
  const handled = useRef(false);
  useEffect(() => {
    if (recovery && !handled.current) navigate("/account", { replace: true });
    handled.current = recovery;
  }, [recovery, navigate]);
  if (user === undefined) return <div className="page-placeholder" role="status"><i /><i /><i /></div>;
  return <SavedPlaces recovery={recovery} supabase={client} key={user?.id || "guest"} user={user}>{children}</SavedPlaces>;
}

function SavedPlaces({ recovery, user, supabase, children }) {
  const [guest, save] = useSaved("voya-favorites", []);
  const [remote, setRemote] = useState([]);
  const [status, setStatus] = useState(user ? "loading" : "ready");
  const pending = useRef(new Set());
  const version = useRef(0);
  const uid = user?.id;
  const ids = uid ? remote : guest;
  const isFavorite = id => ids.includes(id);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    async function refresh() {
      if (document.hidden || pending.current.size) return;
      const stamp = ++version.current;
      const { data, error } = await supabase.from("voya_favorites")
        .select("place_id").eq("user_id", uid).abortSignal(AbortSignal.timeout(10000));
      if (!active || stamp !== version.current) return;
      if (!error) setRemote(data.map(row => row.place_id));
      setStatus(error ? "error" : "ready");
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [uid, supabase]);

  async function write(keys, add) {
    if (status !== "ready" || keys.some(k => pending.current.has(k))) return false;
    keys.forEach(k => pending.current.add(k));
    version.current++;
    try {
      const table = supabase.from("voya_favorites");
      const query = add
        ? table.upsert(keys.map(place_id => ({ user_id: uid, place_id })), { ignoreDuplicates: true })
        : table.delete().eq("user_id", uid).in("place_id", keys);
      const { error } = await query.abortSignal(AbortSignal.timeout(10000));
      if (error) return false;
      setRemote(old => add ? [...new Set([...old, ...keys])] : old.filter(k => !keys.includes(k)));
      return true;
    } finally {
      keys.forEach(k => pending.current.delete(k));
    }
  }

  async function toggleFavorite(id) {
    if (user === undefined) return null;
    const added = !isFavorite(id);
    const saved = uid ? await write([id], added) : save(old => added
      ? [...new Set([...old, id])] : old.filter(k => k !== id));
    return saved ? added : null;
  }

  const missing = guest.filter(k => !remote.includes(k));
  return (
    <FavoritesContext.Provider value={{
      user, recovery, ids, isFavorite, toggleFavorite, status,
      canImport: !!uid && status === "ready" && missing.length > 0,
      importGuest: () => write(missing, true),
    }}>
      {uid ? <JournalProvider uid={uid} client={supabase}>{children}</JournalProvider> : children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
