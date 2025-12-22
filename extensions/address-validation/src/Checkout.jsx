import '@shopify/ui-extensions/preact';
import {render} from "preact";
import {useEffect, useState} from "preact/hooks";

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const [address, setAddress] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  
  useEffect(() => {
    // Check if shippingAddress API is available
    if (!shopify.shippingAddress) {
      console.log("Shipping address API not available yet");
      return;
    }

    // Get initial address value
    const currentAddress = shopify.shippingAddress.value;
    console.log("Initial shipping address:", currentAddress);
    setAddress(currentAddress);
    
    // Subscribe to address changes for real-time updates
    // This works like a webhook but client-side - it fires whenever the address changes
    const unsubscribe = shopify.shippingAddress.subscribe((newAddress) => {
      console.log("Address updated via subscription:", newAddress);
      setAddress(newAddress);
    });
    
    setIsSubscribed(true);
    console.log("Subscribed to shipping address changes");
    
    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
        console.log("Unsubscribed from shipping address changes");
      }
    };
  }, []);

  // Log address details whenever it changes
  useEffect(() => {
    if (address) {
      const addressDetails = {
        address1: address.address1 || "",
        address2: address.address2 || "",
        city: address.city || "",
        provinceCode: address.provinceCode || "",
        zip: address.zip || "",
        countryCode: address.countryCode || "",
      };
      console.log("Current address object:", addressDetails);
    } else {
      console.log("No address available");
    }
  }, [address]);

  return (
    <s-banner>
      <s-heading>Validation</s-heading>
      <s-text>Extension is running! Check console for logs.</s-text>
      {address && address.address1 ? (
        <s-text>Address: {address.address1}</s-text>
      ) : (
        <s-text>No address entered yet {isSubscribed && "(listening for changes...)"}</s-text>
      )}
    </s-banner>
  );
}