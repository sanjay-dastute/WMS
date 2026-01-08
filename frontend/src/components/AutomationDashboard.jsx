import React, { useEffect, useState } from 'react';
import { automationService } from '../api/automation';
import { Bot, Battery, Zap, Activity } from 'lucide-react';

const AutomationDashboard = () => {
    const [robots, setRobots] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState({ type: 'Move', target: '' });

    useEffect(() => {
        fetchData();
        // Simulate real-time updates every 5s
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchData = async () => {
        setRobots(await automationService.getRobots());
        setTasks(await automationService.getTasks());
    };

    const handleRegister = async () => {
        const id = prompt('Robot ID? (e.g. AMR-05)');
        if (id) {
            await automationService.registerRobot({ robotId: id, name: id, type: 'AMR' });
            fetchData();
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        try {
            await automationService.createTask({
                type: newTask.type,
                data: { targetLocation: newTask.target }
            });
            setNewTask({ type: 'Move', target: '' });
            fetchData();
        } catch (e) {
            alert('Task Creation Failed');
        }
    };

    // Simulation: Click a robot to "Drain Battery" (Telemetry Test)
    const simulateTelemetry = async (robot) => {
        const newLevel = Math.max(0, robot.batteryLevel - 10);
        await automationService.updateTelemetry({ robotId: robot.robotId, batteryLevel: newLevel });
        fetchData();
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <Bot className="mr-2" /> Robotics Orchestration
                </h1>
                <button onClick={handleRegister} className="bg-purple-600 text-white px-4 py-2 rounded">+ Register Robot</button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Fleet Status */}
                <div className="md:col-span-2 space-y-4">
                    <h2 className="font-bold flex items-center text-lg"><Activity className="mr-2" /> Fleet Status</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {robots.map(bot => (
                            <div key={bot._id} onClick={() => simulateTelemetry(bot)} className="bg-white p-4 rounded shadow border cursor-pointer hover:shadow-lg transition">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-bold text-lg">{bot.name}</span>
                                    <Bot className={`w-6 h-6 ${bot.status === 'Idle' ? 'text-green-500' : 'text-blue-500'}`} />
                                </div>
                                <div className="text-sm text-gray-500 mb-2">{bot.type} | {bot.status}</div>

                                {/* Battery Bar */}
                                <div className="flex items-center space-x-2">
                                    {bot.batteryLevel < 20 ? <Battery className="text-red-500 w-4 h-4" /> : <Zap className="text-yellow-500 w-4 h-4" />}
                                    <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${bot.batteryLevel < 30 ? 'bg-red-500' : 'bg-green-500'}`}
                                            style={{ width: `${bot.batteryLevel}%` }}></div>
                                    </div>
                                    <span className="text-xs font-bold">{bot.batteryLevel}%</span>
                                </div>
                                {bot.currentTaskId && <div className="mt-2 text-xs bg-blue-50 text-blue-700 p-1 rounded">Task: {bot.currentTaskId}</div>}
                            </div>
                        ))}
                        {robots.length === 0 && <div className="p-4 bg-white rounded text-gray-500 text-center col-span-full">No Robots Online.</div>}
                    </div>
                </div>

                {/* Task Queue */}
                <div className="bg-white p-4 rounded shadow h-fit">
                    <h2 className="font-bold mb-4">Task Queue</h2>

                    <form onSubmit={handleCreateTask} className="mb-4 space-y-2 border-b pb-4">
                        <select className="w-full border p-2 rounded" value={newTask.type} onChange={e => setNewTask({ ...newTask, type: e.target.value })}>
                            <option value="Move">Move</option>
                            <option value="Pick">Pick</option>
                            <option value="Charge">Charge</option>
                        </select>
                        <input className="w-full border p-2 rounded" placeholder="Target Location" value={newTask.target} onChange={e => setNewTask({ ...newTask, target: e.target.value })} required />
                        <button className="w-full bg-blue-600 text-white py-1 rounded">Queue Task</button>
                    </form>

                    <div className="space-y-2 max-h-[400px] overflow-auto">
                        {tasks.map(task => (
                            <div key={task._id} className="p-2 border rounded text-sm">
                                <div className="flex justify-between font-bold">
                                    <span>{task.type}</span>
                                    <span className={`${task.status === 'Assigned' ? 'text-green-600' : 'text-gray-500'}`}>{task.status}</span>
                                </div>
                                <div className="text-xs text-gray-500">ID: {task.taskId}</div>
                                {task.robotId && <div className="text-xs text-blue-600">Assigned: {task.robotId}</div>}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AutomationDashboard;
