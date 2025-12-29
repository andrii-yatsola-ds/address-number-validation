import '@shopify/ui-extensions/preact';
import {render} from "preact";
import {useEffect, useState} from "preact/hooks";

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const [address, setAddress] = useState(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [houseNumber, setHouseNumber] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  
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

  // Function to check if address contains a house number
  function hasHouseNumber(address) {
    if (!address) return false;
    
    const address1 = (address.address1 || "").trim();
    const address2 = (address.address2 || "").trim();
    
    // Check if address1 or address2 contains a number
    // Pattern matches: numbers at start, end, or anywhere in the string
    // Examples: "123 Main St", "Main St 123", "Apartment 4B", "Unit 7"
    const houseNumberPattern = /\d+/;
    
    return houseNumberPattern.test(address1) || houseNumberPattern.test(address2);
  }

  // Function to add house number to address
  async function handleAddHouseNumber() {
    if (!houseNumber.trim() || !address) return;
    
    setIsValidating(true);
    
    try {
      // Get current address values
      const currentAddress1 = address.address1 || "";
      const updatedAddress1 = currentAddress1.trim() 
        ? `${houseNumber.trim()} ${currentAddress1.trim()}`
        : houseNumber.trim();
      
      // Update the shipping address
      if (shopify.applyShippingAddressChange) {
        const result = await shopify.applyShippingAddressChange({
          type: 'updateShippingAddress',
          address: {
            address1: updatedAddress1,
          },
        });
        
        if (result.type === 'success') {
          setHouseNumber("");
          console.log("Address updated successfully");
        } else {
          console.error("Error updating address:", result);
        }
      }
    } catch (error) {
      console.error("Error adding house number:", error);
    } finally {
      setIsValidating(false);
    }
  }

  // Check if address needs validation
  const needsHouseNumber = address && address.address1 && !hasHouseNumber(address);

  // Don't render anything if there's no address yet
  if (!address || !address.address1) {
    return null;
  }

  // Only show validation UI if house number is missing
  if (!needsHouseNumber) {
    return null;
  }

  // Get settings with default values
  const settings = shopify.settings?.value || {};
  const bannerMessage = String(settings.banner_message || "Your address should include a house/building number");
  const headingText = String(settings.heading_text || "Add your house/building number");
  const fieldLabel = String(settings.field_label || "House/Building Number");
  const fieldPlaceholder = String(settings.field_placeholder || "House/Building Number");
  const buttonText = String(settings.button_text || "Add to address");
  const examplesHeading = String(settings.examples_heading || "Examples of valid addresses:");
  
  // Parse example addresses from settings or use defaults
  const exampleAddressesText = String(settings.example_addresses || "123 Main Street\nApartment 4B, 15 Oak Avenue\nUnit 7, Building 10");
  const exampleAddresses = exampleAddressesText.split('\n').filter(line => line.trim());

  return (
    <s-stack gap="base">
      <s-banner tone="warning">
        <s-text>{bannerMessage}</s-text>
      </s-banner>
      
      <s-box>
        <s-stack gap="base">
          <s-heading>{headingText}</s-heading>
          
          <s-box>
            <s-stack gap="small" direction="inline">
              <s-text-field
                label={fieldLabel}
                placeholder={fieldPlaceholder}
                value={houseNumber}
                onInput={(e) => {
                  // @ts-ignore - value property exists on text field elements
                  const inputValue = e.target?.value || e.currentTarget?.value || "";
                  // Only allow numeric characters (0-9)
                  const numericValue = inputValue.replace(/\D/g, "");
                  setHouseNumber(numericValue);
                }}
              />
              <s-button
                variant="primary"
                loading={isValidating}
                onClick={handleAddHouseNumber}
                disabled={!houseNumber.trim()}
              >
                {buttonText}
              </s-button>
            </s-stack>
          </s-box>
          
          {exampleAddresses.length > 0 && (
            <s-box paddingBlockStart="base">
              <s-text type="small" color="subdued">
                {examplesHeading}
              </s-text>
              <s-unordered-list>
                {exampleAddresses.map((address, index) => (
                  <s-list-item key={index}>{address.trim()}</s-list-item>
                ))}
              </s-unordered-list>
            </s-box>
          )}
        </s-stack>
      </s-box>
    </s-stack>
  );
}