import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CompareProvider } from './context/CompareContext';
import { isSupabaseConfigured } from './lib/supabaseClient';
import Navbar from './components/Navbar';
import CompareTray from './components/CompareTray';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ComparePage from './pages/ComparePage';
import SavedPage from './pages/SavedPage';

export default function App() {
  return (
    <BrowserRouter>
      <CompareProvider>
        {!isSupabaseConfigured && (
          <div className="status-banner">
            <span>
              Running in <strong>Local Seed Mode</strong> — add{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env.local</code> to sync live
              with Supabase (<code>tubuypjuubkuzdvgmjfd</code>).
            </span>
          </div>
        )}
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:slug" element={<CategoryPage />} />
            <Route path="/product/:slug" element={<ProductDetailPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/saved" element={<SavedPage />} />
          </Routes>
        </main>
        <CompareTray />
        <AuthModal />
        <footer className="footer">
          <div className="container">
            SpecPulse — Built with HTML5, CSS3, React, Vite & Supabase.
          </div>
        </footer>
      </CompareProvider>
    </BrowserRouter>
  );
}
