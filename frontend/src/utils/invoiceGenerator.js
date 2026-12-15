const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

/**
 * Opens a clean, print-ready GST Tax Invoice window for PDF download,
 * with automatic HTML file download fallback if popups are blocked.
 */
export const downloadGstInvoice = (order, user) => {
  if (!order) return;

  const invoiceNo = `SN-INV-${String(order._id || '').slice(-6).toUpperCase()}`;
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const shippingCost = Number(order.shippingPrice || 0);
  const grandTotal = Number(order.totalAmount || 0);
  const hasExplicitTax = Number(order.taxPrice || 0) > 0;

  // Derive taxable value & 18% GST breakdown matching exact paid amount
  const gstAmount = hasExplicitTax
    ? Number(order.taxPrice)
    : Number(((grandTotal - shippingCost) * (18 / 118)).toFixed(2));
  const taxableValue = Number((grandTotal - shippingCost - gstAmount).toFixed(2));
  const halfGst = Number((gstAmount / 2).toFixed(2));
  const otherHalfGst = Number((gstAmount - halfGst).toFixed(2));

  const itemsRows = (order.orderItems || [])
    .map((item, idx) => {
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.price || 0);
      const lineTotal = qty * unitPrice;
      const itemTaxable = Number((lineTotal / 1.18).toFixed(2));
      const itemGst = Number((lineTotal - itemTaxable).toFixed(2));

      return `
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; color: #64748b;">${idx + 1}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; font-weight: 600; color: #0f172a;">
            ${escapeHtml(item.name)}
            <div style="font-size: 11px; color: #64748b; font-weight: 400;">HSN: 8517 / Electronics (18% GST Incl.)</div>
          </td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${qty}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-align: right;">${formatINR(itemTaxable)}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-align: right;">${formatINR(itemGst)}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 700;">${formatINR(lineTotal)}</td>
        </tr>
      `;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Tax Invoice ${escapeHtml(invoiceNo)} - ShopNest Electronics</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      margin: 0;
      padding: 24px;
    }
    .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 32px;
    }
    .actions {
      max-width: 820px;
      margin: 0 auto 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      background: #0f172a;
      color: #ffffff;
      border: none;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn:hover { background: #1e293b; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .sheet { border: none; padding: 12px; }
      .actions { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Download PDF / Print Invoice</button>
  </div>

  <div class="sheet">
    <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 18px; margin-bottom: 20px;">
      <div>
        <div style="font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">
          Shop<span style="color: #4f46e5;">Nest</span> Electronics
        </div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">
          ShopNest Retail Pvt. Ltd. • Indore, Madhya Pradesh 452001, India
        </div>
        <div style="font-size: 12px; color: #475569; margin-top: 2px;">
          <strong>GSTIN:</strong> 23AABCS1429B1Z5 &nbsp;|&nbsp; <strong>Support:</strong> support@shopnest.in
        </div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #4f46e5;">
          Tax Invoice
        </div>
        <div style="font-size: 16px; font-weight: 800; margin-top: 2px; font-family: monospace;">
          ${escapeHtml(invoiceNo)}
        </div>
        <div style="font-size: 12px; color: #475569; margin-top: 4px;">Date: ${escapeHtml(orderDate)}</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 24px; font-size: 12px;">
      <div style="background: #f8fafc; padding: 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
        <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">
          Billed & Shipped To
        </div>
        <div style="font-weight: 700; font-size: 13px; margin-bottom: 3px;">${escapeHtml(user?.name || 'Valued Customer')}</div>
        <div style="color: #334155;">${escapeHtml(order.shippingAddress?.address)}</div>
        <div style="color: #334155;">${escapeHtml(order.shippingAddress?.city)} - ${escapeHtml(order.shippingAddress?.postalCode)}, ${escapeHtml(order.shippingAddress?.country || 'India')}</div>
        <div style="color: #334155; margin-top: 4px;"><strong>Phone:</strong> ${escapeHtml(order.shippingAddress?.phone)}</div>
        ${user?.email ? `<div style="color: #334155;"><strong>Email:</strong> ${escapeHtml(user.email)}</div>` : ''}
      </div>

      <div style="background: #f8fafc; padding: 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
        <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">
          Order & Payment Metadata
        </div>
        <div style="margin-bottom: 4px;"><strong>Order ID:</strong> <span style="font-family: monospace;">#${escapeHtml(order._id)}</span></div>
        <div style="margin-bottom: 4px;"><strong>Order Status:</strong> ${escapeHtml(order.status)}</div>
        <div style="margin-bottom: 4px;"><strong>Payment Method:</strong> Razorpay Online (${escapeHtml((order.paymentInfo?.status || 'paid').toUpperCase())})</div>
        ${
          order.paymentInfo?.razorpay_payment_id
            ? `<div><strong>Payment Ref:</strong> <span style="font-family: monospace;">${escapeHtml(order.paymentInfo.razorpay_payment_id)}</span></div>`
            : ''
        }
      </div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 20px;">
      <thead>
        <tr style="background: #0f172a; color: #ffffff; text-align: left;">
          <th style="padding: 10px 8px; border-radius: 6px 0 0 6px;">#</th>
          <th style="padding: 10px 8px;">Item Description</th>
          <th style="padding: 10px 8px; text-align: center;">Qty</th>
          <th style="padding: 10px 8px; text-align: right;">Taxable Value</th>
          <th style="padding: 10px 8px; text-align: right;">GST (18%)</th>
          <th style="padding: 10px 8px; text-align: right; border-radius: 0 6px 6px 0;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div style="display: flex; justify-content: flex-end;">
      <div style="width: 300px; font-size: 12px; background: #f8fafc; padding: 14px; border-radius: 10px; border: 1px solid #e2e8f0;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #64748b;">Taxable Subtotal:</span>
          <span>${formatINR(taxableValue)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #64748b;">CGST (9%):</span>
          <span>${formatINR(halfGst)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span style="color: #64748b;">SGST (9%):</span>
          <span>${formatINR(otherHalfGst)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #cbd5e1;">
          <span style="color: #64748b;">Shipping & Handling:</span>
          <span>${shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 15px; font-weight: 800; color: #0f172a;">
          <span>Grand Total Paid:</span>
          <span>${formatINR(grandTotal)}</span>
        </div>
      </div>
    </div>

    <div style="margin-top: 28px; padding-top: 14px; border-top: 1px dashed #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between;">
      <span>This is a computer-generated GST Tax Invoice and does not require a physical signature.</span>
      <span>Verified via ShopNest Electronics</span>
    </div>
  </div>
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=900,height=750');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
      printWin.print();
    }, 300);
    return;
  }

  // Fallback if browser blocked popups: trigger direct HTML file download
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invoiceNo}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
