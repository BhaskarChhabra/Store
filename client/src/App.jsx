import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Reservations from './pages/Reservations';
import StoreFront from './pages/StoreFront';
import Ledger from './pages/Ledger';
import Login from './pages/Login'; 
import CustomerAuth from './pages/CustomerAuth'; 
import Navbar from './components/Navbar';
import EnterprisePOS from './pages/EnterprisePOS';
import CustomerBook from './pages/CustomerBook';
import MyOrders from './pages/MyOrders';
import CustomerHome from './pages/CustomerHome'; 
import SmartAssistant from './components/SmartAssistant';
import ProductDetail from './pages/productDetail';

// ... Inside Routes


const AppContent = () => {
  const location = useLocation();
  const [isChatOpen, setIsChatOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));
  const isOwner = user?.role === 'OWNER';
  const isCustomer = user?.role === 'USER';

  const hideNavbarPaths = ['/login', '/auth', '/billing'];
  const showNavbar = (isOwner || isCustomer) && !hideNavbarPaths.includes(location.pathname);

  return (
    /* FIXED: Added h-screen and flex-col to lock the layout */
    <div className="h-screen w-full flex flex-col bg-[#FBFBFB] overflow-hidden">
      
      {/* 1. FIXED TOP: Navbar stays at top */}
      {showNavbar && (
        <nav className="flex-shrink-0 z-[100]">
          <Navbar onChatToggle={() => setIsChatOpen(!isChatOpen)} />
        </nav>
      )}
      
      {/* 2. SCROLLABLE CONTENT: This container handles all scrolls */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative custom-scrollbar">
        {isCustomer && (
          <SmartAssistant 
            isOpen={isChatOpen} 
            setIsOpen={setIsChatOpen} 
          />
        )}

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/auth" element={<CustomerAuth />} />
          <Route path="/shop" element={<StoreFront />} />

          <Route path="/" element={
            isOwner ? <Dashboard /> : (isCustomer ? <CustomerHome /> : <Navigate to="/auth" />)
          } />

          <Route path="/dashboard" element={isOwner ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/inventory" element={isOwner ? <Inventory /> : <Navigate to="/login" />} />
          <Route path="/reservations" element={isOwner ? <Reservations /> : <Navigate to="/login" />} />
          <Route path="/ledger" element={isOwner ? <Ledger /> : <Navigate to="/login" />} />
          <Route path="/customers" element={isOwner ? <CustomerBook /> : <Navigate to="/login" />} />
          <Route path="/billing" element={isOwner ? <EnterprisePOS /> : <Navigate to="/login" />} />
          <Route path="/my-orders" element={isCustomer ? <MyOrders /> : <Navigate to="/auth" />} />
          <Route path="/inventory/:id" element={<ProductDetail />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;