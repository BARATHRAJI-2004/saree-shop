import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { initializeData } from './utils/storage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Collections from './pages/Collections';
import SareeDetail from './pages/SareeDetail';
import TryOn from './pages/TryOn';
import Contact from './pages/Contact';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminQueries from './pages/admin/AdminQueries';
import AdminLayout from './components/admin/AdminLayout';

// Initialize localStorage data on first load
initializeData();

function CustomerLayout() {
  return (
    <>
      <Navbar />
      <main className="page-content" style={{ paddingTop: '80px' }}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }
  return <AdminLayout />;
}

function App() {
  useEffect(() => {
    // Hide preloader immediately when app is loaded
    const preloader = document.getElementById('global-preloader');
    if (preloader) {
      preloader.classList.add('fade-out');
      setTimeout(() => preloader.style.display = 'none', 300);
    }
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Customer-facing routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/saree/:id" element={<SareeDetail />} />
            <Route path="/try-on" element={<TryOn />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Admin routes */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/*" element={<ProtectedRoute />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="queries" element={<AdminQueries />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
