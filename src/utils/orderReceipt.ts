import { helper } from "./helper";
import { buildEmailButton, buildEmailShell, escapeHtml } from "./emailTemplate";
import { PageRoutes } from "./pageRoutes";

const buildItemsTableHtml = (order: Order): string => {
  const itemsRows = order.items.map((item) => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #e5e7eb;">${escapeHtml(item.book.title)}</td>
      <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${helper.formatPrice(item.price)}</td>
      <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;">${helper.formatPrice(item.price * item.quantity)}</td>
    </tr>
  `).join('');

  return `
    <table style="width:100%; border-collapse:collapse;">
      <thead>
        <tr style="background:#eff6ff;">
          <th style="padding:8px; text-align:left; color:#1e40af; font-size:13px;">Item</th>
          <th style="padding:8px; text-align:center; color:#1e40af; font-size:13px;">Qty</th>
          <th style="padding:8px; text-align:right; color:#1e40af; font-size:13px;">Price</th>
          <th style="padding:8px; text-align:right; color:#1e40af; font-size:13px;">Subtotal</th>
        </tr>
      </thead>
      <tbody>${itemsRows}</tbody>
    </table>
  `;
};

const buildContactSectionHtml = (order: Order): string => order.fulfillmentMethod === 'stockpile'
  ? `
    <h3 style="margin:0 0 4px; font-size:16px; color:#1e40af;">Pickup / Stockpile</h3>
    <p style="margin-top:0; color:#4b5563; line-height:1.6;">
      ${escapeHtml(order.shippingAddress.fullName)}<br/>
      Phone: ${escapeHtml(order.shippingAddress.phoneNumber)}
    </p>
  `
  : `
    <h3 style="margin:0 0 4px; font-size:16px; color:#1e40af;">Shipping To</h3>
    <p style="margin-top:0; color:#4b5563; line-height:1.6;">
      ${escapeHtml(order.shippingAddress.fullName)}<br/>
      ${escapeHtml(order.shippingAddress.address)}<br/>
      ${escapeHtml(order.shippingAddress.city)}, ${escapeHtml(order.shippingAddress.state)}, ${escapeHtml(order.shippingAddress.country)}<br/>
      Phone: ${escapeHtml(order.shippingAddress.phoneNumber)}
    </p>
  `;

// Shared by the order-confirmation email and the admin's "Print Order" button,
// so both always show the exact same receipt.
export const buildOrderReceiptHtml = (order: Order, storeName: string): string => {
  const bodyHtml = `
    <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 600; color: #1e40af;">
      Order Receipt
    </h2>
    <p style="margin: 0 0 20px; font-size: 16px; line-height: 1.6; color: #4b5563;">
      Hi ${escapeHtml(order.shippingAddress.fullName)}, thanks for your order! Here's a summary:
    </p>

    <p style="margin: 0 0 4px; font-size: 14px; color: #6b7280;"><strong>Order ID:</strong> #${escapeHtml(order.id)}</p>
    <p style="margin: 0 0 4px; font-size: 14px; color: #6b7280;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
    <p style="margin: 0 0 20px; font-size: 14px; color: #6b7280;"><strong>Status:</strong> ${escapeHtml(order.status.charAt(0).toUpperCase() + order.status.slice(1))}</p>

    ${buildItemsTableHtml(order)}

    <div style="text-align:right; margin: 16px 0 24px; font-size:18px; font-weight:bold; color:#1f2937;">
      Total: ${helper.formatPrice(order.totalAmount)}
    </div>

    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />

    ${buildContactSectionHtml(order)}

    <p style="margin: 24px 0 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
      Thank you for shopping with ${escapeHtml(storeName)}.
    </p>
  `;

  return buildEmailShell({
    appName: storeName,
    documentTitle: `Order Receipt #${order.id}`,
    subtitle: 'Order Confirmation',
    bodyHtml,
  });
};

// Sent to the store's configured admin/contact email the moment a customer places
// an order, so the admin doesn't have to keep refreshing the dashboard to notice it.
export const buildAdminOrderNotificationHtml = (order: Order, storeName: string): string => {
  const dashboardLink = `${window.location.origin}${PageRoutes.dashboard}?section=orders`;

  const bodyHtml = `
    <h2 style="margin: 0 0 16px; font-size: 22px; font-weight: 600; color: #1e40af;">
      New Order Placed
    </h2>
    <p style="margin: 0 0 20px; font-size: 16px; line-height: 1.6; color: #4b5563;">
      ${escapeHtml(order.shippingAddress.fullName)} just ${order.fulfillmentMethod === 'stockpile' ? 'added to a stockpile' : 'placed an order'} — it's awaiting your review.
    </p>

    <p style="margin: 0 0 4px; font-size: 14px; color: #6b7280;"><strong>Order ID:</strong> #${escapeHtml(order.id)}</p>
    <p style="margin: 0 0 4px; font-size: 14px; color: #6b7280;"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
    <p style="margin: 0 0 20px; font-size: 14px; color: #6b7280;"><strong>Status:</strong> ${escapeHtml(order.status.charAt(0).toUpperCase() + order.status.slice(1))}</p>

    ${buildItemsTableHtml(order)}

    <div style="text-align:right; margin: 16px 0 24px; font-size:18px; font-weight:bold; color:#1f2937;">
      Total: ${helper.formatPrice(order.totalAmount)}
    </div>

    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />

    ${buildContactSectionHtml(order)}

    ${buildEmailButton('View in Admin Dashboard', dashboardLink)}
  `;

  return buildEmailShell({
    appName: storeName,
    documentTitle: `New Order #${order.id}`,
    subtitle: 'Admin Notification',
    bodyHtml,
  });
};
