import React, { useEffect, useState } from 'react';
import { pickingService } from '../api/picking';
import { orderService } from '../api/orders'; // To get orders for Wave
import { ClipboardList, Smartphone, Box, ArrowRight } from 'lucide-react';

const PickingDashboard = () => {
    const [activeTab, setActiveTab] = useState('waves'); // 'waves' | 'mobile'
    const [waves, setWaves] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [allocOrders, setAllocOrders] = useState([]);

    useEffect(() => {
        if (activeTab === 'waves') fetchWaves();
        if (activeTab === 'mobile') fetchTasks();
    }, [activeTab]);

    const fetchWaves = async () => {
        const w = await pickingService.getWaves();
        setWaves(w);
        // Fetch Alloc Orders for Wave Creation
        const o = await orderService.getOrders();
        setAllocOrders(o.filter(x => x.status === 'Allocated'));
    };

    const fetchTasks = async () => {
        const t = await pickingService.getTasks();
        setTasks(t);
    };

    const handleCreateWave = async () => {
        // Simple: grab all allocated orders
        const ids = allocOrders.map(o => o._id);
        if (ids.length === 0) return alert('No Allocated Orders to wave!');

        await pickingService.createWave(ids);
        fetchWaves();
    };

    const handleReleaseWave = async (id) => {
        await pickingService.releaseWave(id);
        fetchWaves();
        alert('Wave Released! Tasks generated.');
    };

    const handleConfirmPick = async (taskId, qty) => {
        await pickingService.confirmPick(taskId, qty);
        fetchTasks();
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <ClipboardList className="mr-2" /> Picking & Packing
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('waves')}
                        className={`px-4 py-2 rounded ${activeTab === 'waves' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Wave Manager
                    </button>
                    <button
                        onClick={() => setActiveTab('mobile')}
                        className={`px-4 py-2 rounded ${activeTab === 'mobile' ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'}`}>
                        <Smartphone className="inline h-4 w-4 mr-1" /> Mobile Worker
                    </button>
                </div>
            </div>

            {activeTab === 'waves' ? (
                <div className="space-y-6">
                    <div className="bg-blue-50 p-4 rounded border border-blue-100 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-blue-900">Wave Planning</h3>
                            <p className="text-sm text-blue-700">{allocOrders.length} orders ready to be waved.</p>
                        </div>
                        <button onClick={handleCreateWave} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            Generate Wave (Batch)
                        </button>
                    </div>

                    <h3 className="font-bold text-lg">Active Waves</h3>
                    <div className="grid gap-4">
                        {waves.map(wave => (
                            <div key={wave._id} className="bg-white p-4 rounded shadow border-l-4 border-orange-500">
                                <div className="flex justify-between items-center">
                                    <h4 className="font-bold text-lg">{wave.waveNumber}</h4>
                                    <span className="text-sm bg-gray-100 px-2 py-1 rounded">{wave.status}</span>
                                </div>
                                <p className="text-gray-500 text-sm">{wave.orders.length} Orders - Type: {wave.type}</p>

                                {wave.status === 'Created' && (
                                    <button onClick={() => handleReleaseWave(wave._id)} className="mt-3 text-sm bg-orange-100 text-orange-800 px-3 py-1 rounded">
                                        Release to Floor
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="max-w-md mx-auto bg-gray-800 min-h-[600px] p-4 rounded-xl text-white shadow-2xl">
                    {/* Mock Mobile UI */}
                    <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-4">
                        <h2 className="text-lg font-bold">My Tasks</h2>
                        <span className="bg-green-600 text-xs px-2 py-1 rounded-full">{tasks.filter(t => t.status === 'Pending').length} Pending</span>
                    </div>

                    <div className="space-y-4">
                        {tasks.map((task, idx) => (
                            <div key={idx} className={`p-4 rounded-lg ${task.status === 'Completed' ? 'bg-gray-700 opacity-50' : 'bg-gray-700'}`}>
                                <div className="flex justify-between mb-2">
                                    <span className="text-sm text-gray-400">LOC: {task.location}</span>
                                    <span className="text-xs border border-gray-500 px-1 rounded">{task.pathSequence}</span>
                                </div>
                                <h3 className="font-bold text-xl">{task.sku}</h3>
                                <p className="text-sm text-gray-300">{task.productName}</p>

                                <div className="mt-4 flex justify-between items-end">
                                    <div className="text-3xl font-bold text-yellow-500">{task.quantityRequired} <span className="text-sm text-gray-400">EA</span></div>
                                    {task.status !== 'Completed' && (
                                        <button
                                            onClick={() => handleConfirmPick(task._id, task.quantityRequired)}
                                            className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg flex items-center">
                                            Scan <ArrowRight className="ml-1 h-4 w-4" />
                                        </button>
                                    )}
                                    {task.status === 'Completed' && <span className="text-green-400 font-bold flex items-center"><Box className="h-4 w-4 mr-1" /> Picked</span>}
                                </div>
                            </div>
                        ))}
                        {tasks.length === 0 && <p className="text-center text-gray-500 mt-10">No tasks assigned.</p>}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PickingDashboard;
