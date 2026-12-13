/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from 'react';
import { X, Calendar, User, Package, MapPin, CreditCard, Trash2, Pencil, Plus, Printer } from 'lucide-react';
import Button from "../ui/Button";
import ConfirmModal from '../ui/ConfirmModal';
import toast from 'react-hot-toast';
import { orderService } from '../../services/order.service';
import { bookServices, userService, mailService } from '../../services';
import { OrderStatusEnum } from '../../utils/constants';
import { buildOrderReceiptHtml } from '../../utils/orderReceipt';
import useAuthContext from '../../context/useAuthContext';


type OrderDetailsProps = {
  order: Order;
  books: Book[];
  formatCurrency: (val: number) => string;
  setReload: React.Dispatch<React.SetStateAction<Reloads>>;
  setSelectedOrder: React.Dispatch<React.SetStateAction<Order | null>>;
}

export default function OrderDetails(
  {
    order,
    books,
    formatCurrency,
    setSelectedOrder,
    setReload,
  }: OrderDetailsProps
) {
  const { app } = useAuthContext() as AuthContextType;
  const [orderDetail, setOrderDetail] = useState<Order>(order);
  const [lastSavedStatus, setLastSavedStatus] = useState<OrderStatus>(order.status);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditingItems, setIsEditingItems] = useState(false);
  const [editedItems, setEditedItems] = useState<CartItem[]>(order.items);
  const [bookToAdd, setBookToAdd] = useState('');
  const [isSavingItems, setIsSavingItems] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { pending, processing, shipped, delivered, cancelled } = OrderStatusEnum;

  const getStatusColor = (status: string) => {

    switch (status) {
      case pending: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case processing: return 'bg-blue-100 text-blue-800 border-blue-200';
      case shipped: return 'bg-purple-100 text-purple-800 border-purple-200';
      case delivered: return 'bg-green-100 text-green-800 border-green-200';
      case cancelled: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const sendConfirmationEmail = async (confirmedOrder: Order) => {
    try {
      const customer = await userService.getUserById(confirmedOrder.userId);
      if (!customer?.email) return;

      await mailService.sendEmail({
        to: customer.email,
        subject: `Your order #${confirmedOrder.id} has been confirmed`,
        html: buildOrderReceiptHtml(confirmedOrder, app.name),
      });
      toast.success('Confirmation email sent to customer');
    } catch {
      toast.error('Order updated, but the confirmation email failed to send');
    }
  };

  const handleUpdate = async () => {
    if (isLoading || lastSavedStatus === orderDetail.status) return;
    const isConfirming = lastSavedStatus === pending && orderDetail.status === processing;
    const wasStockDeducted = [processing, shipped, delivered].includes(lastSavedStatus);
    const isStockDeducted = [processing, shipped, delivered].includes(orderDetail.status);

    if (!wasStockDeducted && isStockDeducted) {
      const outOfStockItems = orderDetail.items.filter((item) => {
        const book = books.find((b) => b.id === item.book.id);
        return !book || book.stockQuantity < item.quantity;
      });
      if (outOfStockItems.length) {
        toast.error(`Cannot confirm order — out of stock: ${outOfStockItems.map((item) => item.book.title).join(', ')}`);
        return;
      }
    }

    try {
      setIsLoading(true);
      const orderInfo = await orderService.updateOrder(order.id, { status: orderDetail.status });

      if (!orderInfo)
        throw Error("Error updating order status");
      else {
        setOrderDetail(orderInfo);
        if (!wasStockDeducted && isStockDeducted) {
          await bookServices.mutateBookStockQuantity(orderInfo.items, "deduct");
        } else if (wasStockDeducted && !isStockDeducted) {
          await bookServices.mutateBookStockQuantity(orderInfo.items, "revert");
        }
        setLastSavedStatus(orderInfo.status);
        setReload((prev) => (
          {
            ...prev,
            platform_reload: prev.platform_reload + 1,
            bookUpdate_reload: prev.bookUpdate_reload + 1,
          }),
        )
        toast.success("Order status updated");

        if (isConfirming) await sendConfirmationEmail(orderInfo);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false)
    }
  };

  const isDeletable = [pending, cancelled].includes(lastSavedStatus);

  const handleDelete = async () => {
    if (!isDeletable) return;
    try {
      setIsDeleting(true);
      await orderService.deleteOrder(order.id);
      toast.success('Order deleted');
      setReload((prev) => ({ ...prev, platform_reload: prev.platform_reload + 1 }));
      setSelectedOrder(null);
    } catch {
      toast.error('Failed to delete order');
    } finally {
      setIsDeleting(false);
    }
  };

  const editedTotal = editedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const updateItemQuantity = (bookId: string, quantity: number) => {
    if (quantity < 1) return;
    setEditedItems((prev) => prev.map((item) => (
      item.book.id === bookId ? { ...item, quantity } : item
    )));
  };

  const removeItem = (bookId: string) => {
    setEditedItems((prev) => prev.filter((item) => item.book.id !== bookId));
  };

  const addItem = () => {
    const book = books.find((b) => b.id === bookToAdd);
    if (!book) return;
    setEditedItems((prev) => [
      ...prev,
      { book, quantity: 1, price: book.price, status: 'pending', userId: order.userId },
    ]);
    setBookToAdd('');
  };

  const handleSaveItems = async () => {
    if (!editedItems.length) {
      toast.error('An order must have at least one item');
      return;
    }
    try {
      setIsSavingItems(true);
      const updated = await orderService.updateOrder(order.id, {
        items: editedItems,
        totalAmount: editedTotal,
      });
      if (updated) {
        setOrderDetail(updated);
        toast.success('Order items updated');
        setReload((prev) => ({ ...prev, platform_reload: prev.platform_reload + 1 }));
        setIsEditingItems(false);
      }
    } catch {
      toast.error('Failed to update order items');
    } finally {
      setIsSavingItems(false);
    }
  };

  const cancelEditItems = () => {
    setEditedItems(order.items);
    setBookToAdd('');
    setIsEditingItems(false);
  };

  const handlePrint = () => {
    // `window.open` always returns null when passed the 'noopener' feature (there's no
    // way to hand back a reference to a window with no opener relationship), so sever
    // the link manually afterward instead — same reverse-tabnabbing protection, but we
    // keep a usable reference to write the receipt into and call print() on.
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Pop-up blocked. Please allow pop-ups to print this order.');
      return;
    }
    printWindow.opener = null;
    printWindow.document.write(buildOrderReceiptHtml(orderDetail, app.name));
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const addableBooks = books.filter((book) => !editedItems.some((item) => item.book.id === book.id));

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold text-white">Order #{order.id}</h3>
            <p className="text-blue-100 mt-1">Order Details & Management</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedOrder(null)}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm flex items-center py-2"
          >
            <X className="w-5 h-5 mr-2" />
            Close
          </Button>
        </div>
      </div>

      <div className="p-8">
        {/* Order Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
            <div className="flex items-center mb-3">
              <User className="w-5 h-5 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">Customer</span>
            </div>
            <div className="text-lg font-bold text-blue-900">
              {order.shippingAddress.fullName || 'Unknown Customer'}
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
            <div className="flex items-center mb-3">
              <Calendar className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">Order Date</span>
            </div>
            <div className="text-lg font-bold text-green-900">
              {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </div>
            <div className="text-sm text-green-600 mt-1">
              {new Date(order.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
            <div className="flex items-center mb-3">
              <Package className="w-5 h-5 text-purple-600 mr-2" />
              <span className="text-sm font-medium text-purple-800">Status</span>
            </div>
            <select
              onChange={(e) => setOrderDetail((prev) => ({ ...prev, status: e.target.value as OrderStatus }))}
              className={`w-full border focus:outline-0 rounded-lg px-3 py-2 text-sm font-medium capitalize ${getStatusColor(orderDetail.status)}`}
              defaultValue={orderDetail.status}
            >
              <option value={pending}>Pending</option>
              <option value={processing}>Processing</option>
              <option value={shipped}>Shipped</option>
              <option value={delivered}>Delivered</option>
              <option value={cancelled}>Cancelled</option>
            </select>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-gray-50 rounded-xl p-6 mb-8">
          <div className="flex items-center mb-6">
            <Package className="w-6 h-6 text-gray-600 mr-3" />
            <h4 className="text-xl font-bold text-gray-900">Order Items</h4>
            <span className="ml-3 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
              {(isEditingItems ? editedItems : order.items).length} {(isEditingItems ? editedItems : order.items).length === 1 ? 'item' : 'items'}
            </span>
            <button
              onClick={() => (isEditingItems ? cancelEditItems() : setIsEditingItems(true))}
              className="ml-auto flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              <Pencil size={14} /> {isEditingItems ? 'Cancel Editing' : 'Edit Items'}
            </button>
          </div>

          <div className="space-y-4">
            {(isEditingItems ? editedItems : order.items).map((item, index) => (
              <div key={item.book.id ?? index} className="bg-white rounded-lg p-5 border border-gray-200 hover:shadow-md transition-shadow duration-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h5 className="font-bold text-gray-900 text-lg mb-2">{item.book.title}</h5>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      {isEditingItems ? (
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateItemQuantity(item.book.id, Number(e.target.value))}
                          className="w-20 border border-gray-300 rounded px-2 py-1"
                        />
                      ) : (
                        <span className="bg-gray-100 px-3 py-1 rounded-full">
                          Qty: {item.quantity}
                        </span>
                      )}
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                        {formatCurrency(item.book.price)} each
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(item.price * item.quantity)}
                    </div>
                    {isEditingItems && (
                      <button
                        onClick={() => removeItem(item.book.id)}
                        className="text-red-500 hover:text-red-700"
                        title="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isEditingItems && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={bookToAdd}
                  onChange={(e) => setBookToAdd(e.target.value)}
                  className="w-full sm:flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Add a book to this order...</option>
                  {addableBooks.map((book) => (
                    <option key={book.id} value={book.id}>{book.title} — {formatCurrency(book.price)}</option>
                  ))}
                </select>
                <Button variant="outline" onClick={addItem} disabled={!bookToAdd} className="w-full sm:w-auto">
                  <Plus size={16} className="inline -mt-0.5 mr-1" /> Add
                </Button>
              </div>

              <div className="flex justify-between items-center bg-white rounded-lg p-4 border border-gray-200">
                <span className="font-medium text-gray-700">New Total</span>
                <span className="text-xl font-bold text-gray-900">{formatCurrency(editedTotal)}</span>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={cancelEditItems}>Cancel</Button>
                <Button onClick={handleSaveItems} isLoading={isSavingItems}>Save Items</Button>
              </div>
            </div>
          )}
        </div>

        {/* Shipping Address */}
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 mb-8 border border-orange-200">
          <div className="flex items-center mb-4">
            <MapPin className="w-6 h-6 text-orange-600 mr-3" />
            <h4 className="text-xl font-bold text-orange-900">
              {order.fulfillmentMethod === 'stockpile' ? 'Pickup / Stockpile' : 'Shipping Address'}
            </h4>
          </div>
          <div className="bg-white rounded-lg p-5 border border-orange-200">
            <div className="space-y-2 text-gray-700">
              <div className='flex items-center justify-between'>
                <p className="font-semibold text-lg text-gray-900">{order.shippingAddress.fullName}</p>
                <p className="text-gray-600"><b>Contact:</b> {order.shippingAddress.phoneNumber}</p>
              </div>
              {order.fulfillmentMethod !== 'stockpile' && (
                <>
                  <p className="text-gray-600">{order.shippingAddress.address}</p>
                  <p className="text-gray-600">
                    {order.shippingAddress.city}, {order.shippingAddress.state}
                  </p>
                  <p className="text-gray-600 font-medium">{order.shippingAddress.country}</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Order Total */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <CreditCard className="w-6 h-6 text-green-100 mr-3" />
              <span className="text-xl font-bold text-white">Order Total</span>
            </div>
            <div className="text-3xl font-bold text-white">
              {formatCurrency(order.totalAmount)}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button
            variant="danger"
            className="px-6 py-3"
            onClick={() => setShowDeleteModal(true)}
            disabled={!isDeletable}
            title={isDeletable ? undefined : 'Only pending or cancelled orders can be deleted'}
          >
            <Trash2 size={16} className="inline -mt-0.5 mr-1.5" /> Delete Order
          </Button>
          <div className="flex space-x-4">
            <Button variant="outline" className="px-6 py-3" onClick={handlePrint}>
              <Printer size={16} className="inline -mt-0.5 mr-1.5" /> Print Order
            </Button>
            <Button
            onClick={handleUpdate}
            isLoading={isLoading}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
              Update Order
            </Button>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <ConfirmModal
          title="Delete this order?"
          message={`This permanently deletes order #${order.id}. This cannot be undone.`}
          confirmLabel="Yes, delete it"
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  )
}
