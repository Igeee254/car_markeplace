import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Services from './pages/Services';
import Explore from './pages/Explore';
import Inventory from './pages/Inventory';
import SellCar from './pages/SellCar';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import CarDetails from './pages/CarDetails';
import Painting from './pages/Painting';
import PaintDetails from './pages/PaintDetails';
import News from './pages/News';
import Profile from './pages/Profile';
import Pricing from './pages/Pricing';
import Payment from './pages/Payment';
import BankVerification from './pages/BankVerification';
import ScrollToTop from './components/ScrollToTop';
import MyWarranties from './pages/MyWarranties';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/news" element={<News />} />
        <Route path="/painting" element={<Painting />} />
        <Route path="/painting/:id" element={<PaintDetails />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/car/:id" element={<CarDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Protected routes — must be logged in */}
        <Route path="/sell-car" element={<ProtectedRoute><SellCar /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/pricing/:id" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
        <Route path="/payment/:id" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
        <Route path="/bank-verification/:carId/:bankId" element={<ProtectedRoute><BankVerification /></ProtectedRoute>} />
        <Route path="/my-warranties" element={<ProtectedRoute><MyWarranties /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
