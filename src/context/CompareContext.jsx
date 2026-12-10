import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const CompareContext = createContext(null);
const TRAY_KEY = 'specpulse_compare_tray_v1';
const THEME_KEY = 'specpulse_theme_v1';

export function CompareProvider({ children }) {
  const [trayItems, setTrayItems] = useState(() => {
    try {
      const saved = localStorage.getItem(TRAY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch {
      return 'light';
    }
  });

  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(TRAY_KEY, JSON.stringify(trayItems));
    } catch {
      // ignore storage errors
    }
  }, [trayItems]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setUser(data?.session?.user || null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => listener?.subscription?.unsubscribe();
  }, []);

  function toggleTheme() {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }

  function isInCompare(slug) {
    return trayItems.some((item) => item.slug === slug);
  }

  function addToCompare(product) {
    setTrayItems((prev) => {
      if (prev.some((p) => p.slug === product.slug)) return prev;
      if (prev.length >= 4) {
        return [...prev.slice(1), toTraySummary(product)];
      }
      return [...prev, toTraySummary(product)];
    });
  }

  function removeFromCompare(slug) {
    setTrayItems((prev) => prev.filter((item) => item.slug !== slug));
  }

  function toggleCompare(product) {
    if (isInCompare(product.slug)) {
      removeFromCompare(product.slug);
    } else {
      addToCompare(product);
    }
  }

  function clearCompare() {
    setTrayItems([]);
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <CompareContext.Provider
      value={{
        trayItems,
        isInCompare,
        addToCompare,
        removeFromCompare,
        toggleCompare,
        clearCompare,
        theme,
        toggleTheme,
        user,
        authModalOpen,
        setAuthModalOpen,
        signOut,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

function toTraySummary(product) {
  return {
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    image_url: product.image_url,
    category_slug: product.category_slug,
  };
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
