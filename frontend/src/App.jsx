import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import InventoryDashboard from './components/InventoryDashboard';
import InboundDashboard from './components/InboundDashboard';
import OrdersDashboard from './components/OrdersDashboard';
import PickingDashboard from './components/PickingDashboard';
import ReturnsDashboard from './components/ReturnsDashboard';
import LaborDashboard from './components/LaborDashboard';
import AutomationDashboard from './components/AutomationDashboard';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import IntegrationDashboard from './components/IntegrationDashboard';
import AdminDashboard from './components/AdminDashboard';
import AuditDashboard from './components/AuditDashboard';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { LayoutDashboard, Truck, ShoppingBag, ClipboardList, RotateCcw, Users, Bot, Activity, Link2, Settings, ShieldAlert, LogOut } from 'lucide-react';

function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    const handleLogin = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <Router>
            <Routes>
                <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />

                <Route path="/*" element={
                    <ProtectedRoute user={user}>
                        <div className="flex h-screen bg-gray-100">
                            <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col justify-between">
                                <div>
                                    <h1 className="text-xl font-bold mb-8">WMS SaaS</h1>
                                    <div className="mb-6 p-2 bg-slate-800 rounded">
                                        <div className="text-sm font-bold text-gray-200">{user?.name}</div>
                                        <div className="text-xs text-gray-400 capitalize">{user?.role} • {user?.tenantId}</div>
                                    </div>
                                    <nav className="space-y-4">
                                        <Link to="/" className="flex items-center space-x-2 text-gray-300 hover:text-white"><LayoutDashboard size={20} /><span>Inventory</span></Link>
                                        <Link to="/inbound" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Truck size={20} /><span>Inbound</span></Link>
                                        <Link to="/orders" className="flex items-center space-x-2 text-gray-300 hover:text-white"><ShoppingBag size={20} /><span>Orders</span></Link>
                                        <Link to="/picking" className="flex items-center space-x-2 text-gray-300 hover:text-white"><ClipboardList size={20} /><span>Picking</span></Link>
                                        <Link to="/returns" className="flex items-center space-x-2 text-gray-300 hover:text-white"><RotateCcw size={20} /><span>Returns</span></Link>
                                        <Link to="/labor" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Users size={20} /><span>Labor</span></Link>
                                        <Link to="/automation" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Bot size={20} /><span>Robotics</span></Link>
                                        <Link to="/analytics" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Activity size={20} /><span>Analytics</span></Link>
                                        <Link to="/integration" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Link2 size={20} /><span>Integrations</span></Link>
                                        <Link to="/admin" className="flex items-center space-x-2 text-gray-300 hover:text-white"><Settings size={20} /><span>Admin</span></Link>
                                        <Link to="/audit" className="flex items-center space-x-2 text-gray-300 hover:text-white"><ShieldAlert size={20} /><span>Audit</span></Link>
                                    </nav>
                                </div>
                                <button onClick={handleLogout} className="flex items-center space-x-2 text-red-400 hover:text-red-300 mt-4">
                                    <LogOut size={20} /><span>Sign Out</span>
                                </button>
                            </aside>

                            <main className="flex-1 overflow-auto">
                                <Routes>
                                    <Route path="/" element={<InventoryDashboard />} />
                                    <Route path="/inbound" element={<InboundDashboard />} />
                                    <Route path="/orders" element={<OrdersDashboard />} />
                                    <Route path="/picking" element={<PickingDashboard />} />
                                    <Route path="/returns" element={<ReturnsDashboard />} />
                                    <Route path="/labor" element={<LaborDashboard />} />
                                    <Route path="/automation" element={<AutomationDashboard />} />
                                    <Route path="/analytics" element={<AnalyticsDashboard />} />
                                    <Route path="/integration" element={<IntegrationDashboard />} />
                                    <Route path="/admin" element={<AdminDashboard />} />
                                    <Route path="/audit" element={<AuditDashboard />} />
                                </Routes>
                            </main>
                        </div>
                    </ProtectedRoute>
                } />
            </Routes>
        </Router>
    );
}

export default App;
