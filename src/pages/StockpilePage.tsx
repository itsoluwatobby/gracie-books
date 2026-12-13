/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, FileWarning, Clock, AlertTriangle } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { MetaTags } from '../components/layout/OGgraph';
import Button from '../components/ui/Button';
import useAuthContext from '../context/useAuthContext';
import useBooksContext from '../context/useBooksContext';
import { orderService, stockpileServices } from '../services';
import { helper } from '../utils/helper';
import { OrderStatusEnum, STOCKPILE_EXPIRY_WARNING_DAYS } from '../utils/constants';
import LoadingContent from '../components/ui/ContentLoading';

const { processing, shipped, delivered, cancelled } = OrderStatusEnum;

const daysRemaining = (expiresAt: string) => {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
};

// An item only counts as "confirmed" once the admin has moved its order past pending —
// same rule applied on the admin's Stockpiles view.
const itemStatusBadge = (status: OrderStatus | undefined) => {
  if (status === cancelled) return { label: 'Cancelled', className: 'bg-red-100 text-red-700' };
  if (status && [processing, shipped, delivered].includes(status)) {
    return { label: 'Confirmed', className: 'bg-green-100 text-green-700' };
  }
  return { label: 'Pending confirmation', className: 'bg-amber-100 text-amber-700' };
};

const StockpilePage: React.FC = () => {
  const { user, isAuthenticated } = useAuthContext() as AuthContextType;
  const { books } = useBooksContext() as BookContextType;
  const [pile, setPile] = useState<StockPile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    (async () => {
      try {
        setIsLoading(true);
        const [result, userOrders] = await Promise.all([
          stockpileServices.getActivePileForUser(user.id!),
          orderService.getOrders(user.id!),
        ]);
        if (isMounted) {
          setPile(result);
          setOrders(userOrders ?? []);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [user]);

  const orderStatusById = useMemo(
    () => new Map(orders.map((order) => [order.id, order.status])),
    [orders],
  );

  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="px-8 max-sm:p-4 mx-auto py-12 max-w-7xl">
          <div className="bg-white rounded-lg shadow-md p-8 text-center flex flex-col items-center gap-4">
            <h2 className="text-xl font-semibold mb-4">You need to be logged in to view your stockpile</h2>
            <Link to="/login?redirect=stockpile">
              <Button>Login to Your Account</Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const total = pile?.items.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;
  const remaining = pile ? daysRemaining(pile.expiresAt) : 0;
  const isUrgent = remaining <= STOCKPILE_EXPIRY_WARNING_DAYS;

  return (
    <Layout>
      <MetaTags title="My Stockpile" description="View the books you're holding in your stockpile." noindex />
      <div className="px-8 max-sm:p-4 mx-auto py-8 max-w-4xl">
        <h1 className="text-2xl md:text-3xl font-bold text-blue-900 mb-6">My Stockpile</h1>

        {isLoading ? (
          <LoadingContent />
        ) : error ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center flex flex-col items-center gap-4">
            <FileWarning color="red" size={30} />
            <p className="text-red-400 capitalize">{error}</p>
          </div>
        ) : !pile ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="flex justify-center mb-4">
              <PackageCheck size={64} className="text-gray-300" />
            </div>
            <h2 className="text-xl font-semibold mb-2">You don't have an active stockpile</h2>
            <p className="text-gray-600 mb-6">
              Choose "Add to my Stockpile" at checkout to start holding books with us.
            </p>
            <Link to="/books">
              <Button>Browse Books</Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className={`p-6 flex items-center justify-between flex-wrap gap-4 ${isUrgent ? 'bg-amber-50' : 'bg-blue-50'}`}>
              <div className="flex items-center gap-3">
                <Clock className={isUrgent ? 'text-amber-600' : 'text-blue-700'} />
                <div>
                  <p className="font-semibold">
                    {remaining > 0
                      ? `${remaining} day${remaining === 1 ? '' : 's'} left before this pile is released`
                      : 'This pile has passed its hold date'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Started {helper.formatTime(pile.createdAt)} · Held until {helper.formatTime(pile.expiresAt)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium px-3 py-1 rounded-full bg-white border border-gray-200">
                {pile.items.length} item{pile.items.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="divide-y">
              {pile.items.map((item) => {
                const status = orderStatusById.get(item.orderId);
                const badge = itemStatusBadge(status);
                const liveBook = books.find((b) => b.id === item.book.id);
                const isOutOfStock = !liveBook || liveBook.stockQuantity <= 0;
                const isPending = !status || ![processing, shipped, delivered, cancelled].includes(status);

                return (
                  <div key={item.id} className="p-6 flex items-center">
                    <div className="w-14 h-20 bg-gray-100 rounded overflow-hidden mr-4 flex-shrink-0">
                      <img
                        src={item.book.icon || item.book.coverImage}
                        alt={item.book.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-medium">{item.book.title}</h3>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity} · Added {helper.formatTime(item.addedAt)}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.className}`}>
                          {badge.label}
                        </span>
                        {isPending && isOutOfStock && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                            <AlertTriangle size={12} /> Currently out of stock
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="font-medium">
                      {helper.formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-6 border-t flex justify-between items-center font-semibold">
              <span>Total held</span>
              <span>{helper.formatPrice(total)}</span>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StockpilePage;
