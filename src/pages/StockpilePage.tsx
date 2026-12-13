/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, FileWarning, Clock } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { MetaTags } from '../components/layout/OGgraph';
import Button from '../components/ui/Button';
import useAuthContext from '../context/useAuthContext';
import { stockpileServices } from '../services';
import { helper } from '../utils/helper';
import { STOCKPILE_EXPIRY_WARNING_DAYS } from '../utils/constants';
import LoadingContent from '../components/ui/ContentLoading';

const daysRemaining = (expiresAt: string) => {
  const ms = new Date(expiresAt).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
};

const StockpilePage: React.FC = () => {
  const { user, isAuthenticated } = useAuthContext() as AuthContextType;
  const [pile, setPile] = useState<StockPile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;
    (async () => {
      try {
        setIsLoading(true);
        const result = await stockpileServices.getActivePileForUser(user.id!);
        if (isMounted) setPile(result);
      } catch (err: any) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [user]);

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
              {pile.items.map((item) => (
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
                  </div>
                  <div className="font-medium">
                    {helper.formatPrice(item.price * item.quantity)}
                  </div>
                </div>
              ))}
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
