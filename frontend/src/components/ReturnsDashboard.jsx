import React, { useEffect, useState } from 'react';
import { returnsService } from '../api/returns';
import { RefreshCcw, RotateCcw, AlertTriangle, CheckCircle } from 'lucide-react';

const ReturnsDashboard = () => {
    const [rmas, setRmas] = useState([]);
    const [activeTab, setActiveTab] = useState('list'); // 'list' | 'create'

    // New RMA Form State
    const [newRMA, setNewRMA] = useState({ orderId: '', sku: '', qty: 1, reason: 'NoLongerNeeded', email: '' });

    useEffect(() => {
        fetchRMAs();
    }, [activeTab]);

    const fetchRMAs = async () => {
        try {
            const data = await returnsService.getRMAs();
            setRmas(data);
        } catch (e) { console.error(e); }
    };

    const handleCreateRMA = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                orderId: newRMA.orderId,
                customerEmail: newRMA.email,
                items: [{ sku: newRMA.sku, quantity: newRMA.qty, reason: newRMA.reason }]
            };
            await returnsService.createRMA(payload);
            alert('RMA Created Successfully');
            setActiveTab('list');
        } catch (e) {
            alert('Failed to create RMA');
        }
    };

    const handleDisposition = async (rma, item, disposition) => {
        const condition = prompt('Condition? (New, OpenBox, Damaged, Destroyed)', 'New');
        if (!condition) return;

        try {
            await returnsService.processDisposition(rma._id, item._id, condition, disposition, 'Processed via Dashboard');
            fetchRMAs();
            alert(`Item marked as ${disposition}`);
        } catch (e) {
            alert('Error processing disposition');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <RotateCcw className="mr-2" /> Returns Management
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`px-4 py-2 rounded ${activeTab === 'list' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        All RMAs
                    </button>
                    <button
                        onClick={() => setActiveTab('create')}
                        className={`px-4 py-2 rounded ${activeTab === 'create' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Create RMA
                    </button>
                </div>
            </div>

            {activeTab === 'create' ? (
                <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
                    <h2 className="text-lg font-bold mb-4">Authorize New Return</h2>
                    <form onSubmit={handleCreateRMA} className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold">Order ID</label>
                            <input className="w-full border p-2 rounded" value={newRMA.orderId} onChange={e => setNewRMA({ ...newRMA, orderId: e.target.value })} required />
                        </div>
                        <div>
                            <label className="block text-sm font-bold">Customer Email</label>
                            <input className="w-full border p-2 rounded" value={newRMA.email} onChange={e => setNewRMA({ ...newRMA, email: e.target.value })} required />
                        </div>
                        <div className="flex space-x-2">
                            <div className="flex-1">
                                <label className="block text-sm font-bold">SKU</label>
                                <input className="w-full border p-2 rounded" value={newRMA.sku} onChange={e => setNewRMA({ ...newRMA, sku: e.target.value })} required />
                            </div>
                            <div className="w-24">
                                <label className="block text-sm font-bold">Qty</label>
                                <input type="number" className="w-full border p-2 rounded" value={newRMA.qty} onChange={e => setNewRMA({ ...newRMA, qty: Number(e.target.value) })} required />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold">Reason</label>
                            <select className="w-full border p-2 rounded" value={newRMA.reason} onChange={e => setNewRMA({ ...newRMA, reason: e.target.value })}>
                                <option value="NoLongerNeeded">No Longer Needed</option>
                                <option value="Damaged">Damaged</option>
                                <option value="WrongItem">Wrong Item</option>
                                <option value="Defective">Defective</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold">Generate RMA</button>
                    </form>
                </div>
            ) : (
                <div className="space-y-4">
                    {rmas.map(rma => (
                        <div key={rma._id} className="bg-white p-4 rounded shadow border-l-4 border-red-500">
                            <div className="flex justify-between">
                                <h3 className="font-bold text-lg">{rma.rmaNumber} <span className="text-sm font-normal text-gray-500">(Order: {rma.orderId})</span></h3>
                                <span className={`px-2 py-1 rounded text-xs font-bold ${rma.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{rma.status}</span>
                            </div>

                            <div className="mt-4">
                                <h4 className="font-bold text-sm text-gray-700 mb-2">Items to Inspect</h4>
                                {rma.items.map(item => (
                                    <div key={item._id} className="flex justify-between items-center bg-gray-50 p-2 rounded mb-2">
                                        <div>
                                            <span className="font-bold">{item.sku}</span> (Qty: {item.quantity})
                                            <div className="text-xs text-gray-500">Reason: {item.reason}</div>
                                            {item.disposition !== 'Pending' && <div className="text-xs text-green-600 font-bold">Disposition: {item.disposition}</div>}
                                        </div>

                                        {item.disposition === 'Pending' && (
                                            <div className="space-x-2">
                                                <button onClick={() => handleDisposition(rma, item, 'Restock')} className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs hover:bg-green-200">Restock</button>
                                                <button onClick={() => handleDisposition(rma, item, 'Scrap')} className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs hover:bg-red-200">Scrap</button>
                                                <button onClick={() => handleDisposition(rma, item, 'Refurbish')} className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs hover:bg-yellow-200">Refurbish</button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                    {rmas.length === 0 && <p className="text-center text-gray-500">No RMAs Found.</p>}
                </div>
            )}
        </div>
    );
};

export default ReturnsDashboard;
