/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from 'react';
import { Phone, Mail, PackageCheck, PackageX, Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { stockpileServices } from '../../services';
import { helper } from '../../utils/helper';
import { STOCKPILE_EXPIRY_WARNING_DAYS, OrderStatusEnum } from '../../utils/constants';
import ConfirmModal from '../ui/ConfirmModal';
import LoadingContent from '../ui/ContentLoading';
import StockpileDetails from './StockpileDetails';

const { processing, shipped, delivered, cancelled } = OrderStatusEnum;

const daysRemaining = (expiresAt: string) => {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
};

const urgencyClass = (days: number) => {
  if (days <= 0) return 'bg-red-100 text-red-800';
  if (days <= 3) return 'bg-red-100 text-red-800';
  if (days <= STOCKPILE_EXPIRY_WARNING_DAYS) return 'bg-amber-100 text-amber-800';
  return 'bg-green-100 text-green-800';
};

// An item only counts as "confirmed" once the admin has moved its order past pending —
// mirrors the same pending-until-confirmed rule applied to regular orders.
const itemStatusBadge = (status: OrderStatus | undefined) => {
  if (status === cancelled) return { label: 'Cancelled', className: 'bg-red-100 text-red-700' };
  if (status && [processing, shipped, delivered].includes(status)) {
    return { label: 'Confirmed', className: 'bg-green-100 text-green-700' };
  }
  return { label: 'Pending', className: 'bg-amber-100 text-amber-700' };
};

type ManageStockpilesProps = {
  orders: Order[];
  books: Book[];
};

export default function ManageStockpiles({ orders, books }: ManageStockpilesProps) {
  const orderStatusById = useMemo(
    () => new Map(orders.map((order) => [order.id, order.status])),
    [orders],
  );
  const isItemOutOfStock = (bookId: string) => {
    const book = books.find((b) => b.id === bookId);
    return !book || book.stockQuantity <= 0;
  };
  const [piles, setPiles] = useState<StockPile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);
  const [viewTarget, setViewTarget] = useState<StockPile | null>(null);
  const [cancelTarget, setCancelTarget] = useState<StockPile | null>(null);
  const [fulfillTarget, setFulfillTarget] = useState<StockPile | null>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setIsLoading(true);
        const result = await stockpileServices.getAllActivePiles();
        if (isMounted) setPiles(result);
      } catch (err: any) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [reload]);

  const displayedPiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return piles;
    return piles.filter((pile) =>
      pile.customerName.toLowerCase().includes(query) ||
      pile.customerEmail.toLowerCase().includes(query) ||
      pile.customerPhone.toLowerCase().includes(query)
    );
  }, [piles, searchQuery]);

  const handleSendReminder = async (pile: StockPile) => {
    try {
      setSendingReminderId(pile.id);
      await stockpileServices.sendReminderEmail(pile.id);
      toast.success(`Reminder sent to ${pile.customerName}`);
      setReload((prev) => prev + 1);
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || err.message || 'Failed to send reminder');
    } finally {
      setSendingReminderId(null);
    }
  };

  const handleClose = async (status: 'fulfilled' | 'cancelled') => {
    const target = status === 'fulfilled' ? fulfillTarget : cancelTarget;
    if (!target) return;
    try {
      setIsClosing(true);
      await stockpileServices.closePile(target.id, status);
      toast.success(status === 'fulfilled' ? 'Marked as fulfilled' : 'Stockpile cancelled');
      setPiles((prev) => prev.filter((p) => p.id !== target.id));
      setCancelTarget(null);
      setFulfillTarget(null);
    } catch {
      toast.error('Failed to update stockpile');
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold">Stockpiles</h2>
          {piles.length > 0 && (
            <span className="text-xs bg-blue-100 text-blue-700 font-medium px-2.5 py-1 rounded-full">
              {piles.length} active
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-grow min-w-[200px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, email or phone..."
            className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {isLoading ? (
          <LoadingContent />
        ) : error ? (
          <div className="py-10 text-center text-red-400">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expires</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days Left</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {!displayedPiles.length && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-500">
                      {piles.length ? 'No stockpiles match your search' : 'No active stockpiles'}
                    </td>
                  </tr>
                )}
                {displayedPiles.map((pile) => {
                  const remaining = daysRemaining(pile.expiresAt);
                  const total = pile.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
                  return (
                    <tr key={pile.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{pile.customerName}</div>
                        <div className="text-xs text-gray-500">{pile.customerPhone}</div>
                        <div className="text-xs text-gray-500">{pile.customerEmail}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          onClick={() => setViewTarget(pile)}
                          className="text-blue-700 hover:text-blue-900 hover:underline font-medium"
                        >
                          {pile.items.length} item{pile.items.length === 1 ? '' : 's'}
                        </button>
                        <div className="text-xs text-gray-400">{helper.formatPrice(total)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(pile.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(pile.expiresAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${urgencyClass(remaining)}`}>
                          {remaining > 0 ? `${remaining}d left` : 'Expired'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <div className="flex justify-end items-center gap-1 flex-wrap">
                          <button
                            onClick={() => setViewTarget(pile)}
                            className="p-2 text-gray-500 hover:text-blue-700"
                            title="View items"
                          >
                            <Eye size={16} />
                          </button>
                          <a
                            href={`tel:${pile.customerPhone}`}
                            className="p-2 text-gray-500 hover:text-blue-700"
                            title="Call customer"
                          >
                            <Phone size={16} />
                          </a>
                          <button
                            onClick={() => handleSendReminder(pile)}
                            disabled={sendingReminderId === pile.id}
                            className="p-2 text-gray-500 hover:text-blue-700 disabled:opacity-50"
                            title="Send email reminder"
                          >
                            <Mail size={16} />
                          </button>
                          <button
                            onClick={() => setFulfillTarget(pile)}
                            className="p-2 text-gray-500 hover:text-green-700"
                            title="Mark fulfilled"
                          >
                            <PackageCheck size={16} />
                          </button>
                          <button
                            onClick={() => setCancelTarget(pile)}
                            className="p-2 text-gray-500 hover:text-red-700"
                            title="Cancel stockpile"
                          >
                            <PackageX size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewTarget && (
        <StockpileDetails
          pile={viewTarget}
          formatItemStatus={(orderId) => itemStatusBadge(orderStatusById.get(orderId))}
          isItemOutOfStock={(bookId) => isItemOutOfStock(bookId)}
          daysRemaining={daysRemaining(viewTarget.expiresAt)}
          isSendingReminder={sendingReminderId === viewTarget.id}
          onClose={() => setViewTarget(null)}
          onSendReminder={() => handleSendReminder(viewTarget)}
          onMarkFulfilled={() => { setViewTarget(null); setFulfillTarget(viewTarget); }}
          onCancelPile={() => { setViewTarget(null); setCancelTarget(viewTarget); }}
        />
      )}

      {fulfillTarget && (
        <ConfirmModal
          title="Mark stockpile as fulfilled?"
          message={`This marks ${fulfillTarget.customerName}'s stockpile as picked up / delivered and removes it from the active list.`}
          confirmLabel="Mark Fulfilled"
          isLoading={isClosing}
          onConfirm={() => handleClose('fulfilled')}
          onCancel={() => setFulfillTarget(null)}
        />
      )}

      {cancelTarget && (
        <ConfirmModal
          title="Cancel this stockpile?"
          message={`This cancels ${cancelTarget.customerName}'s stockpile. This cannot be undone.`}
          confirmLabel="Yes, cancel it"
          isLoading={isClosing}
          onConfirm={() => handleClose('cancelled')}
          onCancel={() => setCancelTarget(null)}
        />
      )}
    </div>
  );
}
