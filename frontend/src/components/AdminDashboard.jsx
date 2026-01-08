import React, { useEffect, useState } from 'react';
import { adminService } from '../api/admin';
import { Settings, Shield, Book, Globe } from 'lucide-react';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('branding');
    const [tenant, setTenant] = useState(null);
    const [rules, setRules] = useState([]);

    // Rule Form State
    const [newRule, setNewRule] = useState({ name: '', context: 'Allocation' });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        try {
            const t = await adminService.getTenantSettings();
            setTenant(t);
            if (activeTab === 'rules') {
                setRules(await adminService.getRules());
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleUpdateBrand = async (e) => {
        e.preventDefault();
        try {
            await adminService.updateTenantSettings({
                name: tenant.name,
                theme: tenant.theme
            });
            alert('Branding Updated');
        } catch (e) { alert('Update Failed'); }
    };

    const handleCreateRule = async (e) => {
        e.preventDefault();
        try {
            await adminService.createRule(newRule);
            fetchData();
            setNewRule({ name: '', context: 'Allocation' });
            alert('Rule Created');
        } catch (e) { alert('Failed'); }
    };

    if (!tenant) return <div className="p-6">Loading Config...</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Settings className="mr-2" /> Admin Console
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('branding')}
                        className={`px-4 py-2 rounded ${activeTab === 'branding' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Branding & Tenant
                    </button>
                    <button
                        onClick={() => setActiveTab('rules')}
                        className={`px-4 py-2 rounded ${activeTab === 'rules' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Business Rules
                    </button>
                </div>
            </div>

            {activeTab === 'branding' ? (
                <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">
                    <h2 className="text-lg font-bold mb-4 flex items-center"><Globe className="mr-2" /> Tenant Configuration</h2>
                    <form onSubmit={handleUpdateBrand} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold">Company Name</label>
                            <input className="w-full border p-2 rounded" value={tenant.name} onChange={e => setTenant({ ...tenant, name: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold">Primary Theme Color</label>
                            <div className="flex items-center space-x-2">
                                <input type="color" className="border p-1 rounded h-10 w-20" value={tenant.theme?.primaryColor} onChange={e => setTenant({ ...tenant, theme: { ...tenant.theme, primaryColor: e.target.value } })} />
                                <span className="text-sm text-gray-500">{tenant.theme?.primaryColor}</span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold">Timezone</label>
                            <select className="w-full border p-2 rounded" value={tenant.timezone} onChange={e => setTenant({ ...tenant, timezone: e.target.value })}>
                                <option value="UTC">UTC</option>
                                <option value="EST">EST</option>
                                <option value="PST">PST</option>
                            </select>
                        </div>
                        <button className="bg-blue-600 text-white px-6 py-2 rounded font-bold">Save Settings</button>
                    </form>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded shadow">
                        <h2 className="text-lg font-bold mb-4 flex items-center"><Shield className="mr-2" /> Defined Rules</h2>
                        <div className="space-y-2">
                            {rules.map(r => (
                                <div key={r._id} className="border p-3 rounded flex justify-between items-center bg-gray-50">
                                    <div>
                                        <div className="font-bold">{r.name}</div>
                                        <div className="text-xs text-gray-500">Context: {r.context}</div>
                                    </div>
                                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Active</span>
                                </div>
                            ))}
                            {rules.length === 0 && <p className="text-gray-500 text-sm">No custom rules defined.</p>}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded shadow h-fit">
                        <h2 className="text-lg font-bold mb-4 flex items-center"><Book className="mr-2" /> Create New Rule</h2>
                        <form onSubmit={handleCreateRule} className="space-y-4">
                            <input className="w-full border p-2 rounded" placeholder="Rule Name" value={newRule.name} onChange={e => setNewRule({ ...newRule, name: e.target.value })} required />
                            <select className="w-full border p-2 rounded" value={newRule.context} onChange={e => setNewRule({ ...newRule, context: e.target.value })}>
                                <option value="Allocation">Allocation Logic</option>
                                <option value="Putaway">Putaway Priority</option>
                                <option value="Picking">Picking Path</option>
                            </select>
                            <div className="bg-gray-100 p-2 rounded text-xs text-gray-500">
                                Conditions & Actions builder would go here (JSON Logic).
                            </div>
                            <button className="w-full bg-blue-600 text-white py-2 rounded font-bold">Deploy Rule</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
