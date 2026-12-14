/**
 * Dynamically loads the official Razorpay Checkout SDK script
 * @returns {Promise<boolean>} Resolves to true when the script is loaded, false otherwise
 */
export const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    // Agar script pehle se loaded hai toh dubara append nahi karenge
    if (document.getElementById('razorpay-sdk')) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.id = 'razorpay-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => {
      resolve(true);
    };

    script.onerror = () => {
      console.error('Failed to load Razorpay SDK');
      resolve(false);
    };

    document.body.appendChild(script);
  });
};

export default loadRazorpayScript;
