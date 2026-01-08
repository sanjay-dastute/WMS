import React, { useEffect, useState } from 'react';
import { auditService } from '../api/audit';
import { ShieldAlert, FileText, Search, List } from 'lucide-react';

const AuditDashboard = () => {
    const [activeTab, setActiveTab] = useState('logs');
    const [logs, setLogs] = useState([]);
    const [complianceStats, setComplianceStats] = useState([]);
    const [filters, setFilters] = useState({ userId: '', resource: '', severity: '' });

    useEffect(() => {
        if (activeTab === 'logs') fetchLogs();
        else fetchCompliance();
    }, [activeTab]);

    const fetchLogs = async () => {
        try {
            const data = await auditService.getLogs(filters);
            setLogs(data);
        } catch (e) { console.error(e); }
    };

    const fetchCompliance = async () => {
        try {
            setComplianceStats(await auditService.getComplianceReport());
        } catch (e) { console.error(e); }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchLogs();
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <ShieldAlert className="mr-2" /> Audit & Compliance
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('logs')}
                        className={`px-4 py-2 rounded ${activeTab === 'logs' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Audit Logs
                    </button>
                    <button
                        onClick={() => setActiveTab('compliance')}
                        className={`px-4 py-2 rounded ${activeTab === 'compliance' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Compliance Report
                    </button>
                </div>
            </div>

            {activeTab === 'logs' ? (
                <div className="bg-white p-6 rounded shadow">
                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="flex gap-4 mb-6 p-4 bg-gray-50 rounded">
                        <input className="border p-2 rounded flex-1" placeholder="User ID" value={filters.userId} onChange={e => setFilters({ ...filters, userId: e.target.value })} />
                        <input className="border p-2 rounded flex-1" placeholder="Resource (e.g. Order)" value={filters.resource} onChange={e => setFilters({ ...filters, resource: e.target.value })} />
                        <select className="border p-2 rounded" value={filters.severity} onChange={e => setFilters({ ...filters, severity: e.target.value })}>
                            <option value="">All Severities</option>
                            <option value="Info">Info</option>
                            <option value="Warning">Warning</option>
                            <option value="Critical">Critical</option>
                        </select>
                        <button className="bg-blue-600 text-white px-4 rounded flex items-center"><Search className="w-4 h-4 mr-1" /> Filter</button>
                    </form>

                    <div className="overflow-auto border rounded">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Time</th>
                                    <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">User</th>
                                    <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Action</th>
                                    <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Resource</th>
                                    <th className="px-4 py-2 text-left text-xs font-bold text-gray-500 uppercase">Severity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {logs.map(log => (
                                    <tr key={log._id}>
                                        <td className="px-4 py-2 text-sm text-gray-900">{new Date(log.createdAt).toLocaleString()}</td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{log.userId}</td>
                                        <td className="px-4 py-2 text-sm font-bold">{log.action}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">{log.resource} ({log.resourceId})</td>
                                        <td className="px-4 py-2 text-sm">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${log.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                                                    log.severity === 'Warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                                                }`}>
                                                {log.severity}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {logs.length === 0 && <tr><td colSpan="5" className="p-4 text-center text-gray-400">No logs found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-white p-6 rounded shadow max-w-lg mx-auto">
                    <h2 className="text-lg font-bold mb-4 flex items-center"><FileText className="mr-2" /> Activity Summary</h2>
                    <ul className="space-y-4">
                        {complianceStats.map(stat => (
                            <li key={stat._id} className="flex justify-between items-center border-b pb-2">
                                <span className="font-medium text-gray-700">{stat._id}</span>
                                <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{stat.count} Events</span>
                            </li>
                        ))}
                        {complianceStats.length === 0 && <p className="text-center text-gray-400">No data available.</p>}
                    </ul>
                    <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                        <strong>Note:</strong> This report summarizes all system actions. Use this for SOC2/GDPR compliance reviews.
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditDashboard;
