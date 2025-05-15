const pdf = require('html-pdf');

const generateInvoicePDF = (booking) => {
  return new Promise((resolve, reject) => {
    // Generate the HTML for the invoice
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
            }
            .invoice-details p {
              font-size: 14px;
              margin: 5px 0;
            }
            .pricing-table {
              width: 100%;
              margin-top: 20px;
              border-collapse: collapse;
            }
            .pricing-table th, .pricing-table td {
              border: 1px solid #ddd;
              padding: 12px;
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
              color: white;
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
            .total-price {
              text-align: right;
              font-size: 16px;
              font-weight: bold;
              color: #e74c3c;
              margin-top: 20px;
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
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Header -->
            <div class="invoice-header">
              <h1>Carnival Castle Private Theaters</h1>
              <p>4th floor, Garden View Enclave, Plot No.16, behind Pista House, Kondapur, Hyderabad, Telangana, 500084</p>
              <h3>Invoice - ${booking.orderId}</h3>
              <p>Booking Date: ${booking.date}</p>
            </div>

            <!-- Invoice Details -->
            <div class="invoice-details">
              <!-- Left side: User Details -->
              <div>
                <h3>User Details</h3>
                <p><strong>Name:</strong> ${booking.userName}</p>
                <p><strong>Email:</strong> ${booking.userEmail}</p>
                <p><strong>Phone:</strong> ${booking.userPhone}</p>
              </div>

              <!-- Right side: Booking Information -->
              <div>
                <h3>Booking Information</h3>
                <p><strong>Theatre Name:</strong> ${booking.theatreName}</p>
                <p><strong>Booking Time:</strong> ${booking.time}</p>
                <p><strong>Extra Persons Added:</strong> ${booking.extraAddedPersons}</p>
                <p><strong>No of Persons:</strong> ${booking.noOfPersons}</p>
                <p><strong>Status:</strong> <span class="status status-${booking.status.replace(' ', '-').toLowerCase()}">${booking.status}</span></p>
                <p><strong>Payment Type:</strong> ${booking.paymentType}</p>
                <p><strong>Cash Type:</strong> ${booking.cashType}</p>
                <p><strong>Advance Payment:</strong> Rs. ${booking.advancePayment}</p>
                <p><strong>Decoration:</strong> ${booking.decoration}</p>
                <p><strong>Booking Type:</strong> ${booking.type}</p>
                <p><strong>Occasion Name:</strong> ${booking.occasionName}</p>
                <p><strong>Occasion Price:</strong> Rs. ${booking.occasionPrice}</p>
                <p><strong>Person Name:</strong> ${booking.personName}</p>
              </div>
            </div>

            <!-- Pricing Table -->
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Theatre Price</td>
                  <td>Rs. ${booking.totalPrice - booking.totalExtraPersonPrice}</td>
                </tr>
                <tr>
                  <td>Extra Person Price</td>
                  <td>Rs. ${booking.extraPersonPrice}</td>
                </tr>
                <tr>
                  <td>Total Extra Person Price</td>
                  <td>Rs. ${booking.totalExtraPersonPrice}</td>
                </tr>
                <tr>
                  <td><strong>Total Price</strong></td>
                  <td><strong>Rs. ${booking.totalPrice}</strong></td>
                </tr>
                <tr>
                  <td>Advance Payment</td>
                  <td>Rs. ${booking.advancePayment}</td>
                </tr>
                <tr>
                  <td><strong>Remaining Amount</strong></td>
                  <td><strong>Rs. ${booking.totalPrice - booking.advancePayment}</strong></td>
                </tr>
              </tbody>
            </table>

            <!-- Product Information Table -->
            ${booking.products && booking.products.length > 0 ? `
            <h3>Product Details</h3>
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                ${booking.products.map(product => `
                <tr>
                  <td>${product.name}</td>
                  <td>${product.quantity}</td>
                  <td>Rs. ${product.price}</td>
                </tr>`).join('')}
              </tbody>
            </table>` : `
            <h3>Product Details</h3>
            <table class="pricing-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Null</td>
                  <td>Null</td>
                  <td>Null</td>
                </tr>
              </tbody>
            </table>`}

            <!-- Coupon Information (if exists) -->
            ${booking.couponCode ? ` 
            <div class="invoice-details">
              <h3>Coupon Information</h3>
              <p><strong>Coupon Code:</strong> ${booking.couponCode}</p>
              <p><strong>Coupon Amount:</strong> Rs. ${booking.couponAmount}</p>
            </div>` : ''}

            <!-- Total Price -->
            <div class="total-price">
              <p><strong>Remaining Amount: Rs. ${booking.totalPrice - booking.advancePayment}</strong></p>
            </div>

            <!-- Footer -->
            <div class="footer">
              <p><em>This computer-generated invoice does not require a stamp or signature.</em></p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Convert the HTML to a PDF file
    pdf.create(invoiceHTML, { format: 'A4' }).toBuffer((err, buffer) => {
      if (err) {
        reject(err);
      } else {
        resolve(buffer);  // Return the PDF as a Buffer
      }
    });
  });
};

module.exports = {
  generateInvoicePDF,
};
