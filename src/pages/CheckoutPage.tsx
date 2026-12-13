import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Truck, PackageCheck } from 'lucide-react';
import Layout from '../components/layout/Layout';
import { MetaTags } from '../components/layout/OGgraph';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import useAuthContext from '../context/useAuthContext';
import useCartContext from '../context/useCartContext';
import { nanoid } from 'nanoid';
import { mailService, orderService, stockpileServices } from '../services';
import { CURRENCY, STOCKPILE_HOLD_DAYS } from '../utils/constants';
import { helper } from '../utils/helper';
import { buildWhatsAppLink } from '../utils/whatsapp';
import { buildAdminOrderNotificationHtml } from '../utils/orderReceipt';
import toast from 'react-hot-toast';

const CheckoutPage: React.FC = () => {
  const { user, app } = useAuthContext();
  const { items, totalPrice, clearCart } = useCartContext();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>('ship');
  const [formData, setFormData] = useState<ShippingAddress>({
    fullName: '',
    // email: '',
    address: '',
    city: '',
    state: '',
    phoneNumber: '',
    country: '',
  });

  useEffect(() => {
    if (user) {
      if (user.shippingAddress) setFormData(user.shippingAddress);
      else {
        setFormData((prev) => (
          {
            ...prev,
            fullName: user.fullName!,
            phoneNumber: user.phoneNumber!,
          }
        ));
      }
    }
  }, [user])

  // if (!isAuthenticated) {
  //   return <Navigate to="/login?redirect=checkout" replace />;
  // }

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      const newOrder: Partial<Order> = {
        id: nanoid(),
        userId: user.id!,
        items: items,
        status: "pending",
        totalAmount: helper.roundPrice(totalPrice),
        currency: CURRENCY.NAIRA,
        fulfillmentMethod,
        shippingAddress: {
          fullName: formData.fullName,
          address: formData.address,
          state: formData.state,
          city: formData.city,
          phoneNumber: formData.phoneNumber,
          country: formData.country
        },
      };

      // Add to the stockpile first: if this fails, no order is created at all,
      // so a retry can't leave behind a duplicate order with nothing to show for it.
      if (fulfillmentMethod === 'stockpile') {
        await stockpileServices.addItemsToPile({
          userId: user.id!,
          customerName: formData.fullName,
          customerPhone: formData.phoneNumber,
          customerEmail: user.email!,
          orderId: newOrder.id!,
          items,
        });
      }

      const createdOrder = await orderService.addOrder(newOrder, user.id!);

      if (createdOrder && app.email) {
        try {
          await mailService.sendEmail({
            to: app.email,
            subject: `New order #${createdOrder.id} placed`,
            html: buildAdminOrderNotificationHtml(createdOrder, app.name),
          });
        } catch {
          // Non-fatal: the order itself already succeeded, so don't surface this as a checkout failure.
          console.error('Failed to send admin order-notification email');
        }
      }

      const bookList = items.map(item => `• ${item.book.title} x${item.quantity} — ${helper.formatPrice(item.book.price * item.quantity)}`).join('\n');
      const orderMessage = fulfillmentMethod === 'stockpile'
        ? `Hi! I just added to my stockpile 📦\n\nOrder ID: ${newOrder.id}\n\nItems:\n${bookList}\n\nTotal: ${helper.formatPrice(helper.roundPrice(totalPrice))}\n\nHeld for pickup — contact: ${formData.fullName}, ${formData.phoneNumber}`
        : `Hi! I just placed an order 🛍️\n\nOrder ID: ${newOrder.id}\n\nItems:\n${bookList}\n\nTotal: ${helper.formatPrice(helper.roundPrice(totalPrice))}\n\nShipping to: ${formData.fullName}, ${formData.address}, ${formData.city}, ${formData.state}, ${formData.country}\nPhone: ${formData.phoneNumber}`;

      clearCart();
      const whatsappLink = buildWhatsAppLink(app.socials?.whatsapp, orderMessage);
      const placedMessage = fulfillmentMethod === 'stockpile'
        ? 'Added to your stockpile! Redirecting you to WhatsApp...'
        : 'Order placed! Redirecting you to WhatsApp...';
      if (whatsappLink) {
        toast.success(placedMessage, { duration: 5000 });
        window.open(whatsappLink, '_blank');
      } else {
        toast.error('Order placed, but no WhatsApp number is configured yet.', { duration: 5000 });
      }
      navigate(fulfillmentMethod === 'stockpile' ? '/stockpile' : '/orders');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error(error?.message || 'Something went wrong placing your order. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate order summary
  const subtotal = totalPrice;
  const shipping = subtotal > 100 ? 0 : 5.99;
  // const tax = subtotal * 0.07; // 7% tax
  const total = subtotal + shipping;

  return (
    <Layout>
      <MetaTags title="Checkout" description="Complete your order securely." noindex />
      <div className="px-8 max-sm:p-4 mx-auto xl:px-16 py-8">
        <h1 className="text-2xl md:text-3xl font-bold text-blue-900 mb-8">Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Checkout Form */}
          <div className="flex-grow">
            <form id="checkout-form" onSubmit={handleSubmit}>
              {/* Fulfillment Method */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">How do you want your books?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('ship')}
                    className={`flex items-start gap-3 p-4 rounded-lg border-2 text-left transition-colors ${
                      fulfillmentMethod === 'ship' ? 'border-blue-700 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Truck className="h-5 w-5 text-blue-700 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Ship to my address</p>
                      <p className="text-sm text-gray-500">We deliver this order to you directly.</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFulfillmentMethod('stockpile')}
                    className={`flex items-start gap-3 p-4 rounded-lg border-2 text-left transition-colors ${
                      fulfillmentMethod === 'stockpile' ? 'border-blue-700 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <PackageCheck className="h-5 w-5 text-blue-700 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Add to my Stockpile</p>
                      <p className="text-sm text-gray-500">
                        We hold it for you (up to {STOCKPILE_HOLD_DAYS / 7} weeks) — keep adding to it and collect everything at once.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Shipping Information */}
              <div className="bg-white rounded-lg shadow-md p-6 flex flex-col gap-8">
                <div className="flex items-center mb-4">
                  <Truck className="h-5 w-5 text-blue-700 mr-2" />
                  <h2 className="text-lg font-semibold">
                    {fulfillmentMethod === 'stockpile' ? 'Contact Information' : 'Shipping Information'}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                  <Input
                    label="Full Name"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  />
                  {/* <Input
                    label="Email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  /> */}
                  <Input
                    type='numeric'
                    label="Phone number"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  />
                  {fulfillmentMethod === 'ship' && <>
                  <Input
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="md:col-span-2"
                    required
                    fullWidth
                  />
                  <Input
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  />
                  <Input
                    label="State/Province"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  />
                  <Input
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    required
                    fullWidth
                  />
                  </>}
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">Order Items</h2>
                <div className="divide-y">
                  {items.map((item) => (
                    <div key={item.book.id} className="py-4 flex items-center">
                      <div className="w-16 h-24 bg-gray-100 rounded overflow-hidden mr-4">
                        <img 
                          src={item.book.icon ? item.book.icon : item.book.coverImage} 
                          alt={item.book.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-grow">
                        <h3 className="font-medium">{item.book.title}</h3>
                        <p className="text-sm text-gray-500">Quantity: {item.quantity}</p>
                      </div>
                      <div className="font-medium">
                        {helper.formatPrice(item.book.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:hidden">
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                  <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal</span>
                      <span>{helper.formatPrice(subtotal)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping</span>
                      <span>{shipping === 0 ? 'To Calculated' : `${helper.formatPrice(shipping)}`}</span>
                    </div>
                    
                    {/* <div className="flex justify-between">
                      <span className="text-gray-600">Tax (7%)</span>
                      <span>{helper.formatPrice(tax)}</span>
                    </div> */}
                    
                    <div className="border-t pt-3 flex justify-between font-semibold">
                      <span>Total</span>
                      <span>{helper.formatPrice(total)}</span>
                    </div>
                  </div>

                  <Button 
                    type="submit"
                    fullWidth
                    isLoading={isLoading}
                  >
                    Place Order
                  </Button>

                  <div className="mt-4 text-xs text-gray-500 text-center">
                    By placing your order, you agree to our{' '}
                    <a href="/terms" className="text-blue-700 hover:text-blue-900">
                      Terms of Service
                    </a>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Order Summary - Desktop */}
          <div className="hidden lg:block lg:w-80">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{helper.formatPrice(subtotal)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span>{shipping === 0 ? 'To Calculated' : `${helper.formatPrice(shipping)}`}</span>
                </div>
                
                {/* <div className="flex justify-between">
                  <span className="text-gray-600">Tax (7%)</span>
                  <span>{helper.formatPrice(tax)}</span>
                </div> */}
                
                <div className="border-t pt-3 flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{helper.formatPrice(total)}</span>
                </div>
              </div>

              <Button 
                type="submit"
                form="checkout-form"
                fullWidth
                isLoading={isLoading}
              >
                Place Order
              </Button>

              <div className="mt-4 text-xs text-gray-500 text-center">
                By placing your order, you agree to our{' '}
                <a href="/terms" className="text-blue-700 hover:text-blue-900">
                  Terms of Service
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CheckoutPage;