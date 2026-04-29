/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import MenuManager from './pages/MenuManager';
import OrderManager from './pages/OrderManager';
import PublicMenu from './pages/PublicMenu';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-neutral-50 font-sans text-neutral-900">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/menu/:slug" element={<PublicMenu />} />
          
          {/* Protected Dashboard Routes */}
          <Route 
            path="/dashboard" 
            element={user ? <Dashboard /> : <Navigate to="/" />} 
          />
          <Route 
            path="/dashboard/menu" 
            element={user ? <MenuManager /> : <Navigate to="/" />} 
          />
          <Route 
            path="/dashboard/orders" 
            element={user ? <OrderManager /> : <Navigate to="/" />} 
          />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}
