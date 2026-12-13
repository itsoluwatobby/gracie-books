import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { OrderStatusEnum } from '../../utils/constants';
import { bookServices, orderService } from '../../services';
import Button from '../ui/Button'
import ConfirmModal from '../ui/ConfirmModal';

// pending, processing, shipped, delivered, cancelled — in display priority order.
const STATUS_ORDER = Object.keys(OrderStatusEnum) as OrderStatus[];

type ManageOrdersProps = {
  orders: Order[];
  formatCurrency: (val: number) => string;
  setSelectedOrder: React.Dispatch<React.SetStateAction<Order | null>>;
  setReload: React.Dispatch<React.SetStateAction<Reloads>>;
}

export default function ManageOrders(
  {
    orders, formatCurrency, setSelectedOrder, setReload
  }: ManageOrdersProps
) {

  const { pending, processing, shipped, delivered, cancelled } = OrderStatusEnum;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [showResetModal, setShowResetModal] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Processing/shipped/delivered orders must be cancelled first (which reverts their
  // stock) before they're deletable — deleting them directly would skip that revert.
  const isOrderDeletable = (order: Order) => [pending, cancelled].includes(order.status);

  const handleDeleteOrder = async () => {
    if (!deleteTarget || !isOrderDeletable(deleteTarget)) return;
    try {
      setIsDeleting(true);
      await orderService.deleteOrder(deleteTarget.id);
      setReload((prev) => ({ ...prev, platform_reload: prev.platform_reload + 1, bookUpdate_reload: prev.bookUpdate_reload + 1 }));
      toast.success('Order deleted');
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete order');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetOrders = async () => {
    try {
      setIsResetting(true);
      const ordersWithDeductedStock = orders.filter((order) => [processing, shipped, delivered].includes(order.status));
      await Promise.all(
        ordersWithDeductedStock.map((order) => bookServices.mutateBookStockQuantity(order.items, "revert")),
      );
      const count = await orderService.clearAllOrders();
      setReload((prev) => ({ ...prev, platform_reload: prev.platform_reload + 1, bookUpdate_reload: prev.bookUpdate_reload + 1 }));
      toast.success(`Cleared ${count} order${count === 1 ? '' : 's'}`);
      setShowResetModal(false);
    } catch {
      toast.error('Failed to clear orders');
    } finally {
      setIsResetting(false);
    }
  };

  const displayedOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders
      .filter((order) => {
        if (statusFilter !== 'all' && order.status !== statusFilter) return false;
        if (!query) return true;
        return (
          order.id.toLowerCase().includes(query) ||
          (order.shippingAddress.fullName ?? '').toLowerCase().includes(query)
        );
      })
      .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  }, [orders, searchQuery, statusFilter]);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">Manage Orders</h2>
          {orders.length > 0 && (
            <span className="text-xs bg-blue-100 text-blue-700 font-medium px-2.5 py-1 rounded-full">
              {orders.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => setShowResetModal(true)}
            disabled={!orders.length}
          >
            <Trash2 size={16} className="inline -mt-0.5 mr-1.5" />
            Reset Orders
          </Button>
          <Button>Export Orders</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-grow min-w-[200px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID or customer..."
            className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="all">All status</option>
          {Object.values(OrderStatusEnum).map((status) => (
            <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {!displayedOrders.length && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-500">
                    {orders.length ? 'No orders match your search/filters' : 'No orders yet'}
                  </td>
                </tr>
              )}
              {displayedOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {order.shippingAddress.fullName || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      order.status === delivered ? 'bg-green-100 text-green-800' : 
                      order.status === shipped ? 'bg-blue-100 text-blue-800' : 
                      order.status === processing ? 'bg-yellow-100 text-yellow-800' :
                      order.status === cancelled ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      View
                    </Button>
                    <button
                      onClick={() => isOrderDeletable(order) && setDeleteTarget(order)}
                      disabled={!isOrderDeletable(order)}
                      className="p-2 text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:hover:text-gray-400 disabled:cursor-not-allowed"
                      title={isOrderDeletable(order) ? 'Delete order' : 'Only pending or cancelled orders can be deleted'}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showResetModal && (
        <ConfirmModal
          title="Reset all orders?"
          message={
            <>
              This will permanently delete all <strong>{orders.length}</strong> order{orders.length === 1 ? '' : 's'} from
              the database. This cannot be undone.
            </>
          }
          confirmLabel="Yes, clear all orders"
          isLoading={isResetting}
          onConfirm={handleResetOrders}
          onCancel={() => setShowResetModal(false)}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete this order?"
          message={`This permanently deletes order #${deleteTarget.id}. This cannot be undone.`}
          confirmLabel="Yes, delete it"
          isLoading={isDeleting}
          onConfirm={handleDeleteOrder}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  )
}