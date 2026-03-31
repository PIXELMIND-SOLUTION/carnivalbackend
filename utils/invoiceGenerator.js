const pdf = require('html-pdf');

const generateInvoicePDF = ({ booking, posOrder, orderedProducts, theatreData, occasionData, planData, productData, selectedProductData }) => {
  return new Promise((resolve, reject) => {
    // Prepare all products data with proper cake handling
    const bookingProducts = (booking.products || []).map(product => ({
      ...product,
      type: product.type || 'product',
      displayQuantity: product.type === 'cake' ? `${product.quantity}g` : product.quantity,
      totalPrice: product.type === 'cake' ? product.price : (product.price * (product.quantity || 1))
    }));
    
    const posProducts = orderedProducts?.map(op => ({
      name: op.stockName || 'N/A',
      quantity: op.quantity || 0,
      price: op.totalprice || 0,
      type: op.type || 'product',
      displayQuantity: op.quantity || 0,
      totalPrice: op.totalprice || 0
    })) || [];

    const allProducts = [...bookingProducts, ...posProducts];
    const hasProducts = allProducts.length > 0;

    // Format date and time
    const bookingDate = new Date(booking.logCreatedDate).toLocaleDateString();
    const bookingTime = booking.time || 'N/A';

    // Calculate totals
    const remainingAmount = booking.totalPrice - (booking.advancePayment || 0);
    const gstAmount = booking.gst ? (booking.subTotal * booking.gst / 100) : 0;

    const invoiceHTML = `
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body {
              font-family: 'Arial', sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f9f9f9;
              color: #333;
            }
            .container {
              max-width: 800px;
              margin: 0 auto;
              background-color: #fff;
              padding: 20px;
              box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            }
            .invoice-header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .invoice-header h1 {
              color: #2c3e50;
              font-size: 28px;
              margin: 0;
            }
            .invoice-header p {
              font-size: 14px;
              color: #7f8c8d;
              margin-top: 5px;
            }
            .invoice-header h3 {
              color: #e74c3c;
              margin: 10px 0;
              font-size: 18px;
            }
            .invoice-details {
              display: flex;
              flex-wrap: wrap;
              justify-content: space-between;
              margin-bottom: 20px;
            }
            .invoice-details div {
              width: 48%;
              margin-bottom: 15px;
            }
            .invoice-details h3 {
              font-size: 18px;
              color: #2c3e50;
              border-bottom: 1px solid #eee;
              padding-bottom: 5px;
            }
            .invoice-details p {
              font-size: 14px;
              margin: 5px 0;
            }
            .pricing-table {
              width: 100%;
              margin-top: 20px;
              border-collapse: collapse;
              font-size: 14px;
            }
            .pricing-table th, .pricing-table td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            .pricing-table th {
              background-color: #9b59b6;
              color: white;
            }
            .pricing-table tr:nth-child(even) {
              background-color: #f2f2f2;
            }
            .status {
              font-weight: bold;
              padding: 5px 10px;
              border-radius: 5px;
            }
            .status-booking-confirmed {
              color: #27ae60;
            }
            .status-pending {
              background-color: #f39c12;
            }
            .status-cancelled {
              background-color: #e74c3c;
            }
            .total-section {
              text-align: right;
              margin-top: 20px;
              font-size: 16px;
            }
            .total-price {
              font-weight: bold;
              color: #e74c3c;
            }
            .footer {
              text-align: center;
              font-size: 12px;
              color: #7f8c8d;
              margin-top: 40px;
              border-top: 1px solid #ddd;
              padding-top: 10px;
            }
            .footer em {
              font-style: italic;
            }
            .note-box {
              background-color: #f8f9fa;
              border-left: 4px solid #9b59b6;
              padding: 10px;
              margin: 20px 0;
            }
            .section-title {
              background-color: #f1f1f1;
              padding: 5px 10px;
              margin: 20px 0 10px 0;
              font-weight: bold;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="invoice-header">
              <h1>Carnival Castle Private Theaters</h1>
              <p>4th floor, Garden View Enclave, Plot No.16, behind Pista House, Kondapur, Hyderabad, Telangana, 500084</p>
              <h3>Invoice - ${booking.orderId}</h3>
              <p>Booking Date: ${bookingDate} | Time: ${bookingTime}</p>
            </div>

            <div class="invoice-details">
              <div>
                <h3>Customer Details</h3>
                <p><strong>Name:</strong> ${booking.userName}</p>
                <p><strong>Email:</strong> ${booking.userEmail}</p>
                <p><strong>Phone:</strong> ${booking.userPhone}</p>
                <p><strong>Person Name:</strong> ${booking.personName || 'N/A'}</p>
                <p><strong>Flavour:</strong> ${booking.flavour || 'N/A'}</p>
              </div>

              <div>
                <h3>Booking Information</h3>
                <p><strong>Status:</strong> <span class="status status-${booking.status?.replace(' ', '-').toLowerCase()}">${booking.status}</span></p>
                <p><strong>Payment Type:</strong> ${booking.paymentType}</p>
                <p><strong>Cash Type:</strong> ${booking.cashType}</p>
                <p><strong>Transaction ID:</strong> ${booking.transactionId || 'N/A'}</p>
                <p><strong>Transaction Status:</strong> ${booking.transactionStatus || 'N/A'}</p>
                <p><strong>Booking Type:</strong> ${booking.type}</p>
              </div>
            </div>

            <div class="section-title">Booking Details</div>
            <div class="invoice-details">
              <div>
                <p><strong>Theatre:</strong> ${booking.theatreName}</p>
                <p><strong>Slot Date:</strong> ${booking.date || 'N/A'}</p>
                <p><strong>Slot Time:</strong> ${booking.time || 'N/A'}</p>
              </div>
              <div>
                <p><strong>Occasion:</strong> ${booking.occasionName || 'N/A'}</p>
                <p><strong>No. of Persons:</strong> ${booking.noOfPersons}</p>
                <p><strong>Extra Persons:</strong> ${booking.extraAddedPersonsForTheatre || 0}</p>
                <p><strong>Coupon Code:</strong> ${booking.usedCouponCode || 'N/A'}</p>
              </div>
            </div>

            ${booking.noteDescription ? `
            <div class="note-box">
              <p><strong>Special Notes:</strong></p>
              <p>${booking.noteDescription}</p>
            </div>` : ''}

            <div class="section-title">Pricing Breakdown</div>
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Theatre Base Price</td>
                  <td>${booking.theatrePrice?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr>
                  <td>Extra Persons (${booking.extraAddedPersonsForTheatre || 0} x ${booking.extraPersonPrice?.toFixed(2) || '0.00'})</td>
                  <td>${booking.totalExtraPersonPrice?.toFixed(2) || '0.00'}</td>
                </tr>
                ${booking.couponAmount ? `
                <tr>
                  <td>Coupon Discount (${booking.usedCouponCode || 'N/A'})</td>
                  <td>-${booking.couponAmount?.toFixed(2) || '0.00'}</td>
                </tr>` : ''}
                <tr>
                  <td>Sub Total</td>
                  <td>${booking.subTotal?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr>
                  <td>GST (${booking.gst || 0}%)</td>
                  <td>${gstAmount?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr>
                  <td><strong>Total Price</strong></td>
                  <td><strong>${booking.totalPrice?.toFixed(2) || '0.00'}</strong></td>
                </tr>
                <tr>
                  <td>Advance Payment</td>
                  <td>-${booking.advancePayment?.toFixed(2) || '0.00'}</td>
                </tr>
                <tr>
                  <td><strong>Balance Due</strong></td>
                  <td><strong>${remainingAmount?.toFixed(2) || '0.00'}</strong></td>
                </tr>
              </tbody>
            </table>

            ${hasProducts ? `
            <div class="section-title">Products</div>
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${allProducts.map(product => `
                <tr>
                  <td>${product.name || 'N/A'}</td>
                  <td>${product.type === 'cake' ? (product.cakeType ? `Cake (${product.cakeType})` : 'Cake') : product.type || 'N/A'}</td>
                  <td>${product.displayQuantity}</td>
                  <td>₹${product.price?.toFixed(2) || '0.00'}</td>
                  <td>₹${product.totalPrice?.toFixed(2) || '0.00'}</td>
                </tr>`).join('')}
              </tbody>
            </table>` : ''}

            ${selectedProductData ? `
            <div class="section-title">Selected Product</div>
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${selectedProductData.name}</td>
                  <td>${selectedProductData.description}</td>
                  <td>₹${selectedProductData.price?.toFixed(2) || '0.00'}</td>
                </tr>
              </tbody>
            </table>` : ''}

            <div class="footer">
              <p><em>This computer-generated invoice does not require a stamp or signature.</em></p>
              <p>Thank you for choosing Carnival Castle!</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const options = {
      format: 'A4',
      border: {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      }
    };

    pdf.create(invoiceHTML, options).toBuffer((err, buffer) => {
      if (err) {
        console.error('Error generating PDF:', err);
        reject(err);
      } else {
        resolve(buffer);
      }
    });
  });
};

module.exports = {
  generateInvoicePDF
};