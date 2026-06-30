/* js/api.js */

const MockAPI = {
  // Simulates dropshipping order placement (Stripe/Shopify mock)
  submitOrder: function(orderDetails) {
    return new Promise((resolve, reject) => {
      // Simulate network latency
      setTimeout(() => {
        if (!orderDetails.email || !orderDetails.name || !orderDetails.address) {
          reject({ success: false, message: "Missing required checkout information." });
          return;
        }

        // Generate mock order number
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        const orderId = `AUR-${randomNum}`;
        
        // Calculate estimated delivery: 7 days from now
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 7);
        const deliveryStr = deliveryDate.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });

        resolve({
          success: true,
          orderId: orderId,
          deliveryDate: deliveryStr,
          message: "Your order has been placed successfully!"
        });
      }, 1500); // 1.5 second delay to feel realistic
    });
  },

  // Simulates newsletter subscription
  subscribeNewsletter: function(email) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Basic email regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          reject({ success: false, message: "Please enter a valid email address." });
          return;
        }

        resolve({
          success: true,
          message: "Thank you for subscribing! Check your inbox for a 10% off code."
        });
      }, 800);
    });
  }
};
