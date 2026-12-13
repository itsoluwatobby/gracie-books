import { X, Phone, Mail, Calendar, Clock, AlertTriangle } from 'lucide-react';
import Button from '../ui/Button';
import { helper } from '../../utils/helper';

type ItemStatusBadge = { label: string; className: string };

type StockpileDetailsProps = {
  pile: StockPile;
  formatItemStatus: (orderId: string) => ItemStatusBadge;
  isItemOutOfStock: (bookId: string) => boolean;
  daysRemaining: number;
  onClose: () => void;
  onSendReminder: () => void;
  onMarkFulfilled: () => void;
  onCancelPile: () => void;
  isSendingReminder: boolean;
};

export default function StockpileDetails(
  {
    pile,
    formatItemStatus,
    isItemOutOfStock,
    daysRemaining,
    onClose,
    onSendReminder,
    onMarkFulfilled,
    onCancelPile,
    isSendingReminder,
  }: StockpileDetailsProps
) {
  const total = pile.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center px-6 py-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-xl sticky top-0">
          <div>
            <h3 className="text-lg font-bold text-white">{pile.customerName}'s Stockpile</h3>
            <p className="text-blue-100 text-sm">{pile.items.length} item{pile.items.length === 1 ? '' : 's'} · {helper.formatPrice(total)}</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Phone size={16} className="text-gray-400" /> {pile.customerPhone}
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Mail size={16} className="text-gray-400" /> {pile.customerEmail}
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar size={16} className="text-gray-400" /> Started {new Date(pile.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Clock size={16} className="text-gray-400" />
              {daysRemaining > 0 ? `${daysRemaining} day${daysRemaining === 1 ? '' : 's'} left` : 'Expired'} · Held until {new Date(pile.expiresAt).toLocaleDateString()}
            </div>
          </div>

          <div className="space-y-3">
            {pile.items.map((item) => {
              const badge = formatItemStatus(item.orderId);
              const outOfStock = isItemOutOfStock(item.book.id);
              return (
                <div key={item.id} className="flex items-center gap-4 border border-gray-200 rounded-lg p-4">
                  <div className="w-12 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                    <img
                      src={item.book.icon || item.book.coverImage}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="font-medium truncate">{item.book.title}</h4>
                    <p className="text-sm text-gray-500">Qty: {item.quantity} · Added {new Date(item.addedAt).toLocaleDateString()}</p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
                        {badge.label}
                      </span>
                      {badge.label !== 'Cancelled' && outOfStock && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          <AlertTriangle size={12} /> Out of stock
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="font-medium flex-shrink-0">
                    {helper.formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-2 border-t font-semibold">
            <span>Total held</span>
            <span>{helper.formatPrice(total)}</span>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <Button variant="outline" onClick={onSendReminder} isLoading={isSendingReminder}>
              Send Reminder
            </Button>
            <Button variant="outline" onClick={onMarkFulfilled}>
              Mark Fulfilled
            </Button>
            <Button variant="danger" onClick={onCancelPile}>
              Cancel Stockpile
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
