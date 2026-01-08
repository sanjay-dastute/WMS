import React, { useEffect, useState } from 'react';
import { analyticsService } from '../api/analytics';
import { BarChart, PieChart, Activity, DollarSign, Package } from 'lucide-react';

const AnalyticsDashboard = () => {
    const [overview, setOverview] = useState(null);
    const [forecast, setForecast] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const ov = await analyticsService.getOverview();
            const fc = await analyticsService.getForecast();
            setOverview(ov);
            setForecast(fc);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    if (loading) return <div className="p-6">Loading Analytics...</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Activity className="mr-2" /> Operational Intelligence
                </h1>
                <button className="bg-white border text-gray-700 px-4 py-2 rounded shadow-sm hover:bg-gray-50">Export Report</button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                    <div className="flex justify-between items-center text-gray-500 mb-2">
                        <span>Total Stock Value</span>
                        <DollarSign size={20} />
                    </div>
                    <div className="text-3xl font-bold text-gray-800">${overview.kpis.stockValue.toLocaleString()}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                    <div className="flex justify-between items-center text-gray-500 mb-2">
                        <span>Orders Today</span>
                        <Package size={20} />
                    </div>
                    <div className="text-3xl font-bold text-gray-800">{overview.kpis.shippedToday} / {overview.kpis.openOrders}</div>
                    <div className="text-xs text-green-600 font-bold mt-1">Shipped / Open</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-500">
                    <div className="flex justify-between items-center text-gray-500 mb-2">
                        <span>Pending Inbound</span>
                        <Activity size={20} />
                    </div>
                    <div className="text-3xl font-bold text-gray-800">{overview.kpis.pendingReceipts}</div>
                    <div className="text-xs text-gray-400 mt-1">ASNs waiting</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
                    <div className="flex justify-between items-center text-gray-500 mb-2">
                        <span>Active Labor</span>
                        <Activity size={20} />
                    </div>
                    <div className="text-3xl font-bold text-gray-800">{overview.kpis.activeWorkers}</div>
                    <div className="text-xs text-gray-400 mt-1">Workers on shift</div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Demand Forecast Chart (Simulated Visuals) */}
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                    <h3 className="font-bold text-lg mb-4 flex items-center"><BarChart className="mr-2" /> AI Demand Forecast (7 Days)</h3>
                    <div className="flex items-end space-x-4 h-64 border-b border-l p-4">
                        {forecast.map((d, i) => (
                            <div key={i} className="flex-1 flex flex-col justify-end items-center group relative">
                                <div
                                    className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-all"
                                    style={{ height: `${(d.predictedOrders / 200) * 100}%` }}
                                ></div>
                                <span className="text-xs text-gray-500 mt-2 transform -rotate-45 origin-left">{d.date.slice(5)}</span>

                                {/* Tooltip */}
                                <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black text-white text-xs p-2 rounded z-10">
                                    Orders: {d.predictedOrders}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Workers */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="font-bold text-lg mb-4 flex items-center"><PieChart className="mr-2" /> Top Performers</h3>
                    <ul className="space-y-4">
                        {overview.topWorkers.map((w, i) => (
                            <li key={i} className="flex items-center justify-between border-b pb-2">
                                <div>
                                    <div className="font-bold">{w.workerId?.name || 'Unknown'}</div>
                                    <div className="text-xs text-gray-500">Pick Rate</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-lg font-bold text-green-600">{w.picksPerHour}</div>
                                    <div className="text-xs text-gray-400">/ hr</div>
                                </div>
                            </li>
                        ))}
                        {overview.topWorkers.length === 0 && <li className="text-gray-500">No active data.</li>}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
