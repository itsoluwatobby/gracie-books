import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Copy, Check, MessageCircle, AlertTriangle } from 'lucide-react';
import { GetStatusIcon } from './StatusIcons';
import { getStatusColor, getStatusText } from './helpers';
import { helper } from '../../utils/helper';
import { buildWhatsAppLink } from '../../utils/whatsapp';
import useAuthContext from '../../context/useAuthContext';
import useBooksContext from '../../context/useBooksContext';
import toast from 'react-hot-toast';

interface OrderItemProps {
  order: Order;
}

const OrderItem: React.FC<OrderItemProps> = ({ order }) => {
  const { app } = useAuthContext();
  const { books } = useBooksContext() as BookContextType;
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const isPending = order.status === 'pending';

  const buildOrderMessage = () => {
    const bookList = order.items.map(item => `• ${item.book.title} x${item.quantity} — ${helper.formatPrice(item.book.price * item.quantity)}`).join('\n');
    const { fullName, address, city, state, country, phoneNumber } = order.shippingAddress;
    return `Hi! I just placed an order 🛍️\n\nOrder ID: ${order.id}\n\nItems:\n${bookList}\n\nTotal: ${helper.formatPrice(order.totalAmount)}\n\nShipping to: ${fullName}, ${address}, ${city}, ${state}, ${country}\nPhone: ${phoneNumber}`;
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(buildOrderMessage());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDMRedirect = () => {
    const whatsappLink = buildWhatsAppLink(app.socials?.whatsapp, buildOrderMessage());
    if (whatsappLink) window.open(whatsappLink, '_blank');
    else toast.error('No WhatsApp number is configured yet.');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4 hover:shadow-lg transition-shadow duration-200">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <div className="text-xs text-gray-500 mb-0.5">Order ID</div>
          <div className="font-medium text-sm flex items-center gap-1.5">
            <span className="truncate max-w-[120px]">#{order.id}</span>
            <button onClick={handleCopyMessage} className="flex-shrink-0 text-gray-400 hover:text-blue-600 transition-colors" title="Copy order message">
              {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-0.5">Order Date</div>
          <div className="font-medium text-sm">{helper.formatTime(order.createdAt)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-0.5">Total Amount</div>
          <div className="font-medium text-sm">{helper.formatPrice(order.totalAmount)}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-0.5">Status</div>
          <div className="flex items-center space-x-2">
            <GetStatusIcon status={order.status} />
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
              {getStatusText(order.status)}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <h3 className="font-medium mb-3">Items ({order.items.length})</h3>
        <div className="space-y-4">
          {order.items.map((item, index) => {
            const liveBook = books.find((b) => b.id === item.book.id);
            const isOutOfStock = !liveBook || liveBook.stockQuantity <= 0;
            return (
              <div key={index} className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className="bg-gray-100 w-14 h-12 flex items-center justify-center rounded-sm mr-4">
                    {
                      !failedImages.has(item.book?.id) && (item.book?.coverImage || item.book?.icon) ?
                        <img
                          src={failedImages.has(item.book?.id) ? item.book?.icon : item.book?.coverImage}
                          alt={item.book?.title}
                          onError={() => setFailedImages(prev => new Set(prev).add(item.book?.id))}
                          className="w-full h-full object-cover rounded-sm"
                        />
                      :
                        <Package className="text-gray-500" />
                    }
                  </div>
                  <div>
                    <h4 className="font-medium">{item.book.title}</h4>
                    <div className="text-sm text-gray-500">Qty: {item.quantity}</div>
                    {isPending && isOutOfStock && (
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-full mt-1">
                        <AlertTriangle size={12} /> Currently out of stock
                      </div>
                    )}
                  </div>
                </div>
                <div className="font-medium">
                  {helper.formatPrice(item.price)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyMessage}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            title="Copy order message"
          >
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Message'}
          </button>

          {order.status === 'pending' && (
            <button
              onClick={handleDMRedirect}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-green-600 border border-green-200 rounded-lg hover:bg-green-50 transition-colors duration-200"
              title="Send order via WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
              Send via WhatsApp
            </button>
          )}
        </div>

        <Link
          to={`/orders/${order.id}`}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors duration-200"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
};

export default OrderItem;