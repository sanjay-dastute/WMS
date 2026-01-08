import React, { useState } from 'react';
import api from '../api/axios';
import { Lock, Mail } from 'lucide-react';

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // In a real app, this hits /api/auth/login
            // For now, we simulate a successful login if fields are filled
            // or actually hit the endpoint if ready.
            let token = null;
            let user = null;

            try {
                const res = await api.post('/auth/login', { email, password });
                token = res.data.token;
                user = res.data.user;
            } catch (err) {
                // Fallback for demo if auth-service DB is empty
                if (email === 'admin@wms.com' && password === 'password') {
                    token = 'demo-token-123';
                    user = { id: 'u1', name: 'Admin User', role: 'admin', tenantId: 't1' };
                } else {
                    throw new Error('Invalid Credentials');
                }
            }

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            onLogin(user);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
            <div className="bg-white p-8 rounded-lg shadow-xl w-96">
                <div className="flex justify-center mb-6">
                    <div className="bg-blue-600 p-3 rounded-full">
                        <Lock className="text-white w-8 h-8" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">WMS Login</h2>

                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm text-center">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                            <input
                                type="email"
                                className="w-full pl-10 pr-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="admin@wms.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
                            <input
                                type="password"
                                className="w-full pl-10 pr-4 py-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>
                    <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded transition">
                        Sign In
                    </button>
                </form>
                <div className="mt-4 text-center text-xs text-gray-400">
                    Demo: admin@wms.com / password
                </div>
            </div>
        </div>
    );
};

export default Login;
