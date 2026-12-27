import React, { useState, useEffect } from 'react';
import { checkoutService } from '../services/checkoutService';
import { ShoppingBag, FileText, CheckCircle2, Calendar, DollarSign, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const data = await checkoutService.getOrders();
        setOrders(data || []);
      } catch (err) {
        toast.error('Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const openInvoiceModal = async (orderId) => {
    try {
      setModalLoading(true);
      const data = await checkoutService.getOrderDetails(orderId);
      setSelectedOrder(data.order);
      setSelectedInvoice(data.invoice);
    } catch (err) {
      toast.error('Failed to load invoice details');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Your Orders & Receipts</h1>
        <p className="text-gray-500 mt-1">View past autonomous checkout purchases & invoices</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-gray-200">
          <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-800">No Orders Yet</h3>
          <p className="text-gray-500 mt-1">Scan items using your Smart Bag to complete your first checkout!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0 hover:border-brand-300 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <span className="font-mono font-bold text-gray-900 text-lg">{order.orderNumber}</span>
                  <span className="bg-emerald-100 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-semibold flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{order.orderStatus}</span>
                  </span>
                </div>

                <p className="text-xs text-gray-500">
                  Date: {new Date(order.createdAt).toLocaleString()} • Bag ID: <span className="font-mono text-gray-700">{order.bagId}</span>
                </p>

                <p className="text-sm text-gray-600">
                  {order.items?.length || 0} item(s): {order.items?.map(i => i.name).join(', ')}
                </p>
              </div>

              <div className="flex items-center space-x-6 sm:space-x-8 self-end sm:self-center">
                <div className="text-right">
                  <p className="text-xs text-gray-400">Total Charged</p>
                  <p className="text-xl font-bold text-brand-600">${order.totalAmount?.toFixed(2)}</p>
                </div>

                <button
                  onClick={() => openInvoiceModal(order._id)}
                  className="bg-gray-100 hover:bg-brand-50 hover:text-brand-600 text-gray-700 p-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center space-x-1"
                >
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Receipt</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice Receipt Modal */}
      {selectedOrder && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-100 pb-4 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-extrabold text-gray-900">Tax Invoice</h3>
                <p className="text-xs text-gray-500 font-mono mt-0.5">{selectedInvoice.invoiceNumber}</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold">
                {selectedInvoice.status}
              </span>
            </div>

            {/* Customer Details */}
            <div className="bg-gray-50 p-4 rounded-xl text-xs space-y-1">
              <p><strong>Customer:</strong> {selectedInvoice.customerName}</p>
              <p><strong>Email:</strong> {selectedInvoice.customerEmail}</p>
              <p><strong>Payment Method:</strong> {selectedInvoice.paymentMethod}</p>
              <p><strong>Date:</strong> {new Date(selectedInvoice.createdAt).toLocaleString()}</p>
            </div>

            {/* Item Breakdown */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Item Breakdown</h4>
              <ul className="divide-y divide-gray-100">
                {selectedInvoice.items?.map((item, idx) => (
                  <li key={idx} className="py-2.5 flex justify-between text-sm">
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs font-mono text-gray-400">Tag: {item.rfidTag}</p>
                    </div>
                    <p className="font-semibold text-gray-800">${item.price?.toFixed(2)}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Subtotal & Total */}
            <div className="border-t border-gray-100 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${selectedInvoice.subtotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax (5%)</span>
                <span>${selectedInvoice.tax?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-gray-900 border-t border-gray-200 pt-2">
                <span>Total Paid</span>
                <span className="text-brand-600">${selectedInvoice.totalAmount?.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => window.print()}
                className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 px-4 py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center space-x-1.5"
              >
                <span>🖨️ Print / Save PDF Invoice</span>
              </button>

              <button
                onClick={() => { setSelectedOrder(null); setSelectedInvoice(null); }}
                className="bg-brand-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-brand-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
