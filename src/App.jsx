import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import CompareTray from './components/CompareTray';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ComparePage from './pages/ComparePage';
import SavedPage from './pages/SavedPage';

export default function App() {
  return (
    <BrowserRouter>
      <CompareProvider>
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
        <footer className="footer">
          <div className="container">
            CompareKart — Built with HTML5, CSS3, React, Vite &amp; Supabase.
          </div>
        </footer>
      </CompareProvider>
    </BrowserRouter>
  );
}
