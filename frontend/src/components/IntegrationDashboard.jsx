import React, { useEffect, useState } from 'react';
import { integrationService } from '../api/integration';
import { Link2, RefreshCw, Plus, CheckCircle, AlertOctagon } from 'lucide-react';

const IntegrationDashboard = () => {
    const [integrations, setIntegrations] = useState([]);
    const [logs, setLogs] = useState([]);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIntegrations(await integrationService.getIntegrations());
        setLogs(await integrationService.getLogs());
    };

    const handleConnect = async () => {
        const provider = prompt('Provider Name? (Shopify, WooCommerce, Fedex)');
        if (provider) {
            await integrationService.createIntegration({ name: `${provider} Store`, provider, credentials: { apiKey: '***' } });
            fetchData();
        }
    };

    const handleSync = async (id) => {
        setIsSyncing(true);
        try {
            await integrationService.triggerSync(id);
            alert('Sync Completed');
            fetchData();
        } catch (e) { alert('Sync Failed'); }
        finally { setIsSyncing(false); }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Link2 className="mr-2" /> Integration Hub
                </h1>
                <button onClick={handleConnect} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center"><Plus className="w-4 h-4 mr-1" /> New Connection</button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Active Connections */}
                <div className="md:col-span-2 space-y-4">
                    <h2 className="font-bold text-lg">Active Connectors</h2>
                    <div className="grid gap-4">
                        {integrations.map(integ => (
                            <div key={integ._id} className="bg-white p-4 rounded shadow flex justify-between items-center">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">
                                        {integ.provider[0]}
                                    </div>
                                    <div>
                                        <div className="font-bold">{integ.name}</div>
                                        <div className="text-xs text-gray-500">{integ.provider} • Last Sync: {integ.lastSync ? new Date(integ.lastSync).toLocaleString() : 'Never'}</div>
                                    </div>
                                </div>
                                <div className="space-x-2">
                                    <button
                                        disabled={isSyncing}
                                        onClick={() => handleSync(integ._id)}
                                        className="px-3 py-1 border rounded hover:bg-gray-50 text-sm flex items-center">
                                        <RefreshCw className={`w-3 h-3 mr-1 ${isSyncing ? 'animate-spin' : ''}`} /> Sync Now
                                    </button>
                                    <span className="text-green-600 text-xs font-bold border border-green-200 bg-green-50 px-2 py-1 rounded">Active</span>
                                </div>
                            </div>
                        ))}
                        {integrations.length === 0 && <div className="p-8 text-center bg-white rounded text-gray-500">No active integrations. Connect a provider to start.</div>}
                    </div>
                </div>

                {/* Activity Log */}
                <div className="bg-white p-4 rounded shadow h-fit">
                    <h2 className="font-bold mb-4">Activity Log</h2>
                    <div className="space-y-3 max-h-[500px] overflow-auto">
                        {logs.map(log => (
                            <div key={log._id} className="text-sm border-b pb-2">
                                <div className="flex items-center justify-between mb-1">
                                    <span className={`font-bold ${log.status === 'Success' ? 'text-green-600' : 'text-red-600'} flex items-center`}>
                                        {log.status === 'Success' ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertOctagon className="w-3 h-3 mr-1" />}
                                        {log.type}
                                    </span>
                                    <span className="text-xs text-gray-400">{new Date(log.createdAt).toLocaleTimeString()}</span>
                                </div>
                                <div className="text-gray-600">{log.message}</div>
                            </div>
                        ))}
                        {logs.length === 0 && <div className="text-gray-400 text-center text-xs">No recent activity.</div>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IntegrationDashboard;
