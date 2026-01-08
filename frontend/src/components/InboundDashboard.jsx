import React, { useEffect, useState } from 'react';
import { inboundService } from '../api/inbound';
import { Truck, CheckSquare, ArrowRight } from 'lucide-react';

const InboundDashboard = () => {
    const [asns, setAsns] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [activeTab, setActiveTab] = useState('asn'); // 'asn' or 'putaway'

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        if (activeTab === 'asn') {
            const data = await inboundService.getASNs();
            setAsns(data);
        } else {
            const data = await inboundService.getPutawayTasks();
            setTasks(data);
        }
    };

    const handleReceive = async (asnId, sku) => {
        // Simulation of a logical scan + receive
        const qty = prompt(`Enter quantity for ${sku}:`, '10');
        if (qty) {
            try {
                await inboundService.receiveItem({ asnId, sku, quantity: parseInt(qty), condition: 'Good' });
                alert('Item Received & Putaway Task Generated');
                fetchData();
            } catch (e) {
                alert(e.response?.data?.message || 'Error');
            }
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Truck className="mr-2" /> Inbound Logistics
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('asn')}
                        className={`px-4 py-2 rounded ${activeTab === 'asn' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        ASNs (Receiving)
                    </button>
                    <button
                        onClick={() => setActiveTab('putaway')}
                        className={`px-4 py-2 rounded ${activeTab === 'putaway' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Putaway Tasks
                    </button>
                </div>
            </div>

            {activeTab === 'asn' ? (
                <div className="grid gap-4">
                    {asns.map(asn => (
                        <div key={asn._id} className="bg-white p-4 rounded shadow border-l-4 border-blue-500">
                            <div className="flex justify-between">
                                <h3 className="font-bold text-lg">{asn.asnNumber}</h3>
                                <span className="text-sm bg-gray-100 px-2 py-1 rounded">{asn.status}</span>
                            </div>
                            <p className="text-gray-500 text-sm">Supplier: {asn.supplier}</p>

                            <div className="mt-4 space-y-2">
                                {asn.items.map(item => (
                                    <div key={item.sku} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                                        <span>{item.sku} (Exp: {item.expectedQty})</span>
                                        <div className="flex items-center space-x-2">
                                            <span className="text-green-600 font-bold">{item.receivedQty} Rec</span>
                                            <button
                                                onClick={() => handleReceive(asn._id, item.sku)}
                                                className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200">
                                                Receive
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                    {asns.length === 0 && <p className="text-gray-500 text-center">No Active ASNs.</p>}
                </div>
            ) : (
                <div className="grid gap-4">
                    {tasks.map(task => (
                        <div key={task._id} className="bg-white p-4 rounded shadow border-l-4 border-green-500 flex justify-between items-center">
                            <div>
                                <h4 className="font-bold">{task.sku}</h4>
                                <p className="text-sm text-gray-600">Qty: {task.quantity}</p>
                                <p className="text-xs text-blue-600">Sugg: {task.suggestedLocation}</p>
                            </div>
                            <div className="text-right">
                                <span className={`text-xs px-2 py-1 rounded ${task.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                    {task.status}
                                </span>
                                {task.status !== 'Completed' && (
                                    <button className="block mt-2 text-sm text-blue-600 font-bold">Confirm Putaway</button>
                                )}
                            </div>
                        </div>
                    ))}
                    {tasks.length === 0 && <p className="text-gray-500 text-center">No Pending Putaway Tasks.</p>}
                </div>
            )}
        </div>
    );
};

export default InboundDashboard;
