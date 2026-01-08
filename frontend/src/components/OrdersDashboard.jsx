import React, { useEffect, useState } from 'react';
import { orderService } from '../api/orders';
import { ShoppingBag, Plus, PackageCheck, Truck } from 'lucide-react';

const OrdersDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newOrder, setNewOrder] = useState({ customerName: '', sku: '', quantity: 1 });

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const data = await orderService.getOrders();
            setOrders(data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                customer: { name: newOrder.customerName },
                items: [{ sku: newOrder.sku, quantity: Number(newOrder.quantity) }]
            };
            await orderService.createOrder(payload);
            setShowModal(false);
            fetchOrders();
        } catch (e) {
            alert('Failed to create order');
        }
    };

    const handleAllocate = async (id) => {
        try {
            await orderService.allocateOrder(id);
            fetchOrders();
        } catch (e) {
            alert(e.response?.data?.message || 'Error');
        }
    };

    const handleShip = async (id) => {
        try {
            await orderService.shipOrder(id, 'FedEx');
            fetchOrders();
        } catch (e) {
            alert(e.response?.data?.message || 'Error');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                    <ShoppingBag className="mr-2" /> Outbound Orders
                </h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    <Plus size={16} className="mr-2" /> New Order
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {orders.map(order => (
                            <tr key={order._id}>
                                <td className="px-6 py-4 font-mono text-sm">{order.orderNumber}</td>
                                <td className="px-6 py-4">{order.customer?.name || 'Guest'}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs rounded-full font-bold
                                ${order.status === 'Created' ? 'bg-gray-100' : ''}
                                ${order.status === 'Allocated' ? 'bg-yellow-100 text-yellow-800' : ''}
                                ${order.status === 'Shipped' ? 'bg-green-100 text-green-800' : ''}
                            `}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    {order.items.length} Items ({order.items.map(i => i.sku).join(', ')})
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    {order.status === 'Created' && (
                                        <button onClick={() => handleAllocate(order._id)} className="text-blue-600 hover:text-blue-900 border border-blue-200 px-2 py-1 rounded inline-flex items-center">
                                            <PackageCheck size={14} className="mr-1" /> Allocate
                                        </button>
                                    )}
                                    {order.status === 'Allocated' && (
                                        <button onClick={() => handleShip(order._id)} className="text-green-600 hover:text-green-900 border border-green-200 px-2 py-1 rounded inline-flex items-center">
                                            <Truck size={14} className="mr-1" /> Ship
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Simple Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white p-6 rounded shadow-lg w-96">
                        <h2 className="text-lg font-bold mb-4">Create Manual Order</h2>
                        <form onSubmit={handleCreate}>
                            <input
                                className="w-full border p-2 mb-2 rounded"
                                placeholder="Customer Name"
                                value={newOrder.customerName}
                                onChange={e => setNewOrder({ ...newOrder, customerName: e.target.value })}
                            />
                            <input
                                className="w-full border p-2 mb-2 rounded"
                                placeholder="SKU"
                                value={newOrder.sku}
                                onChange={e => setNewOrder({ ...newOrder, sku: e.target.value })}
                            />
                            <input
                                className="w-full border p-2 mb-4 rounded"
                                type="number"
                                placeholder="Quantity"
                                value={newOrder.quantity}
                                onChange={e => setNewOrder({ ...newOrder, quantity: e.target.value })}
                            />
                            <div className="flex justify-end space-x-2">
                                <button type="button" onClick={() => setShowModal(false)} className="text-gray-500">Cancel</button>
                                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default OrdersDashboard;
