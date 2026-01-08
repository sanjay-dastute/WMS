import React, { useEffect, useState } from 'react';
import { laborService } from '../api/labor';
import { Users, Clock, TrendingUp, UserCheck } from 'lucide-react';

const LaborDashboard = () => {
    const [activeTab, setActiveTab] = useState('schedule');
    const [workers, setWorkers] = useState([]);
    const [shifts, setShifts] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        if (activeTab === 'schedule') {
            setWorkers(await laborService.getWorkers());
            setShifts(await laborService.getShifts());
        } else {
            setLeaderboard(await laborService.getLeaderboard());
        }
    };

    const handleCreateWorker = async () => {
        const name = prompt('Worker Name?');
        if (name) {
            await laborService.createWorker({ name, userId: `USER-${Date.now()}`, skills: ['Picking'] });
            fetchData();
        }
    };

    const handleCreateShift = async () => {
        const name = prompt('Shift Name? (e.g. Morning)');
        if (name) {
            await laborService.createShift({ name, startTime: '08:00', endTime: '16:00' });
            fetchData();
        }
    };

    const handleAssign = async (shiftId) => {
        const workerId = prompt('Enter Worker ID to Assign:'); // In real app, multi-select dropdown
        if (workerId) {
            try {
                await laborService.assignToShift({ shiftId, workerIds: [workerId] });
                fetchData();
            } catch (e) { alert('Assign Failed'); }
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Users className="mr-2" /> Labor Management
                </h1>
                <div className="space-x-2">
                    <button
                        onClick={() => setActiveTab('schedule')}
                        className={`px-4 py-2 rounded ${activeTab === 'schedule' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}>
                        Schedule & Staff
                    </button>
                    <button
                        onClick={() => setActiveTab('performance')}
                        className={`px-4 py-2 rounded ${activeTab === 'performance' ? 'bg-green-600 text-white' : 'bg-white text-gray-700'}`}>
                        Performance
                    </button>
                </div>
            </div>

            {activeTab === 'schedule' ? (
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Workers List */}
                    <div className="bg-white p-4 rounded shadow">
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold flex items-center"><UserCheck className="w-4 h-4 mr-2" /> Workforce ({workers.length})</h3>
                            <button onClick={handleCreateWorker} className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">+ Worker</button>
                        </div>
                        <ul className="space-y-2 max-h-96 overflow-auto">
                            {workers.map(w => (
                                <li key={w._id} className="p-2 border rounded flex justify-between items-center text-sm">
                                    <div>
                                        <div className="font-bold">{w.name}</div>
                                        <div className="text-xs text-gray-500">ID: {w._id}</div>
                                        <div className="text-xs text-gray-400">{w.skills.join(', ')}</div>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded text-xs ${w.currentShiftId ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>
                                        {w.currentShiftId ? 'On Shift' : 'Idle'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Shifts List */}
                    <div className="bg-white p-4 rounded shadow">
                        <div className="flex justify-between mb-4">
                            <h3 className="font-bold flex items-center"><Clock className="w-4 h-4 mr-2" /> Shifts</h3>
                            <button onClick={handleCreateShift} className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">+ Shift</button>
                        </div>
                        <div className="space-y-4">
                            {shifts.map(shift => (
                                <div key={shift._id} className="border p-3 rounded bg-gray-50">
                                    <div className="flex justify-between font-bold">
                                        <span>{shift.name}</span>
                                        <span>{shift.startTime} - {shift.endTime}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">{shift.assignedWorkers.length} Workers Assigned</p>

                                    <div className="mt-2 flex -space-x-2 overflow-hidden">
                                        {shift.assignedWorkers.map((w, i) => (
                                            <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-blue-500 flex items-center justify-center text-xs text-white" title={w.name}>
                                                {w.name?.[0]}
                                            </div>
                                        ))}
                                    </div>

                                    <button onClick={() => handleAssign(shift._id)} className="w-full mt-3 text-xs bg-white border border-gray-300 py-1 rounded hover:bg-gray-100">
                                        Assign Worker
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white p-6 rounded shadow">
                    <h3 className="font-bold text-lg mb-4 flex items-center"><TrendingUp className="mr-2" /> Performance Leaderboard (Today)</h3>
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Worker</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Picks / Hour</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tasks Done</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Errors</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {leaderboard.map((log, idx) => (
                                <tr key={log._id}>
                                    <td className="px-6 py-4 font-bold text-gray-400">#{idx + 1}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900">{log.workerId?.name || 'Unknown'}</td>
                                    <td className="px-6 py-4 text-green-600 font-bold">{log.picksPerHour}</td>
                                    <td className="px-6 py-4">{log.tasksCompleted}</td>
                                    <td className="px-6 py-4 text-red-500">{log.errors}</td>
                                </tr>
                            ))}
                            {leaderboard.length === 0 && <tr><td colSpan="5" className="p-4 text-center text-gray-500">No data available yet.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default LaborDashboard;
