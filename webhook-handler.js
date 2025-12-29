/**
 * Webhook Handler for orders/updated
 * 
 * This handler receives webhooks from Shopify when an order is updated
 * and logs the shipping_address.address1 value for debugging.
 * 
 * To use this:
 * 1. Set up a backend server (Express, Next.js, etc.)
 * 2. Point the webhook URI to your server endpoint
 * 3. Use this handler to process incoming webhooks
 */

/**
 * Verify webhook authenticity using HMAC
 * @param {string} rawBody - Raw request body as string
 * @param {string} hmacHeader - X-Shopify-Hmac-Sha256 header value
 * @param {string} secret - Your webhook secret from Shopify
 * @returns {boolean} - True if webhook is authentic
 */
function verifyWebhook(rawBody, hmacHeader, secret) {
  const crypto = require('crypto');
  const hash = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('base64');
  return hash === hmacHeader;
}

/**
 * Process orders/updated webhook
 * @param {Object} orderData - The order data from the webhook payload
 */
function processOrderUpdate(orderData) {
  console.log('=== Order Updated Webhook Received ===');
  console.log('Order ID:', orderData.id);
  console.log('Order Name:', orderData.name);
  console.log('Updated At:', orderData.updated_at);
  
  // Extract and log shipping address
  if (orderData.shipping_address) {
    const shippingAddress = orderData.shipping_address;
    console.log('\n--- Shipping Address ---');
    console.log('Address Line 1 (address1):', shippingAddress.address1 || 'N/A');
    console.log('Address Line 2 (address2):', shippingAddress.address2 || 'N/A');
    console.log('City:', shippingAddress.city || 'N/A');
    console.log('Province:', shippingAddress.province || 'N/A');
    console.log('Zip:', shippingAddress.zip || 'N/A');
    console.log('Country:', shippingAddress.country || 'N/A');
    
    // Main focus: log address1 for debugging
    console.log('\n✅ SHIPPING ADDRESS ADDRESS1:', shippingAddress.address1 || 'NOT PROVIDED');
  } else {
    console.log('⚠️  No shipping address found in order data');
  }
  
  console.log('=== End of Webhook Processing ===\n');
}

/**
 * Express.js route handler example
 * Use this in your Express app: app.post('/webhooks/orders/updated', handleOrderUpdateWebhook)
 */
function handleOrderUpdateWebhook(req, res) {
  const hmacHeader = req.get('X-Shopify-Hmac-Sha256');
  const shop = req.get('X-Shopify-Shop-Domain');
  const topic = req.get('X-Shopify-Topic');
  
  console.log(`\n📦 Webhook received from ${shop}`);
  console.log(`Topic: ${topic}`);
  
  // Get raw body for verification
  const rawBody = JSON.stringify(req.body);
  
  // Verify webhook (in production, use your actual webhook secret)
  // const WEBHOOK_SECRET = process.env.SHOPIFY_WEBHOOK_SECRET;
  // if (!verifyWebhook(rawBody, hmacHeader, WEBHOOK_SECRET)) {
  //   console.error('❌ Webhook verification failed');
  //   return res.status(401).send('Unauthorized');
  // }
  
  // Process the order update
  try {
    processOrderUpdate(req.body);
    res.status(200).send('OK');
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).send('Internal Server Error');
  }
}

/**
 * Standalone function for testing or other frameworks
 * @param {Object} orderData - The order data from webhook
 */
function handleOrderUpdate(orderData) {
  processOrderUpdate(orderData);
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    handleOrderUpdateWebhook,
    handleOrderUpdate,
    processOrderUpdate,
    verifyWebhook
  };
}

// Example usage for testing
if (require.main === module) {
  // Example order data structure
  const exampleOrder = {
    id: 1234567890,
    name: "#1001",
    updated_at: "2025-01-15T10:30:00-05:00",
    shipping_address: {
      address1: "123 Main Street",
      address2: "Apt 4B",
      city: "New York",
      province: "NY",
      zip: "10001",
      country: "United States"
    }
  };
  
  console.log('Testing webhook handler with example data:\n');
  processOrderUpdate(exampleOrder);
}

