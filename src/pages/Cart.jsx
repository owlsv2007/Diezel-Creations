import React from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, ShoppingBag, ArrowRight, LogIn, CreditCard, Truck, CheckCircle2, ExternalLink } from "lucide-react";
import { createPageUrl } from "@/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { buildPaymentUrl, isPaymentMethodConfigured, paymentMethods } from "@/lib/payment-links";
import { clearCartItems, loadCartItems, saveCartItems } from "@/lib/cart-storage";

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = React.useState([]);
  const [showCheckout, setShowCheckout] = React.useState(false);
  const [user, setUser] = React.useState(null);
  const [customerInfo, setCustomerInfo] = React.useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: ""
  });
  const [shippingMethod, setShippingMethod] = React.useState("standard");
  const [paymentMethod, setPaymentMethod] = React.useState("paypal");
  const [checkoutResult, setCheckoutResult] = React.useState(null);
  const [isProcessing, setIsProcessing] = React.useState(false);

  const shippingOptions = {
    standard: { name: "Standard Shipping", cost: 5.99, days: "5-7 business days" },
    express: { name: "Express Shipping", cost: 12.99, days: "2-3 business days" },
    priority: { name: "Priority Overnight", cost: 24.99, days: "1 business day" }
  };

  const configuredPaymentOptions = Object.entries(paymentMethods).filter(([method]) =>
    isPaymentMethodConfigured(method)
  );
  const configuredPaymentKeys = configuredPaymentOptions.map(([method]) => method);
  const configuredPaymentSignature = configuredPaymentKeys.join("|");
  const hasConfiguredPaymentMethods = configuredPaymentKeys.length > 0;
  const hasSelectedPaymentMethod = configuredPaymentKeys.includes(paymentMethod);
  const firstConfiguredPaymentMethod = configuredPaymentKeys[0];

  React.useEffect(() => {
    loadCart();
    loadUser();
  }, []);

  React.useEffect(() => {
    if (!hasConfiguredPaymentMethods) {
      return;
    }

    if (!hasSelectedPaymentMethod) {
      setPaymentMethod(firstConfiguredPaymentMethod);
    }
  }, [configuredPaymentSignature, firstConfiguredPaymentMethod, hasConfiguredPaymentMethods, hasSelectedPaymentMethod]);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setCustomerInfo({
        name: currentUser.full_name || "",
        email: currentUser.email || "",
        phone: "",
        street: "",
        city: "",
        state: "",
        zipCode: ""
      });
    } catch (error) {
      setUser(null);
    }
  };

  const loadCart = () => {
    setCart(loadCartItems());
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    const updatedCart = cart.map((item) =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    );
    setCart(updatedCart);
    saveCartItems(updatedCart);
  };

  const removeItem = (itemId) => {
    const updatedCart = cart.filter((item) => item.id !== itemId);
    setCart(updatedCart);
    saveCartItems(updatedCart);
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getShippingCost = () => {
    return shippingOptions[shippingMethod].cost;
  };

  const getTotal = () => {
    return getSubtotal() + getShippingCost();
  };

  const formatPhoneNumber = (value) => {
    const phoneNumber = value.replace(/\D/g, "");
    if (phoneNumber.length <= 3) {
      return phoneNumber;
    }
    if (phoneNumber.length <= 6) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  const handlePhoneChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setCustomerInfo({ ...customerInfo, phone: formatted });
  };

  const handleProceedToCheckout = () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setShowCheckout(true);
  };

  const handleContinueToPayment = () => {
    if (checkoutResult?.paymentUrl) {
      window.location.assign(checkoutResult.paymentUrl);
    }
  };

  const handleCheckout = async () => {
    if (
      !customerInfo.name ||
      !customerInfo.email ||
      !customerInfo.street ||
      !customerInfo.city ||
      !customerInfo.state ||
      !customerInfo.zipCode
    ) {
      alert("Please fill in all required fields before placing your order.");
      return;
    }

    if (!hasConfiguredPaymentMethods || !isPaymentMethodConfigured(paymentMethod)) {
      alert("No payment methods are configured yet. Add one first, then try checkout again.");
      return;
    }

    const fullAddress = `${customerInfo.street}, ${customerInfo.city}, ${customerInfo.state} ${customerInfo.zipCode}`;

    setIsProcessing(true);
    try {
      const order = await base44.entities.Order.create({
        customer_name: customerInfo.name,
        customer_email: customerInfo.email,
        customer_phone: customerInfo.phone,
        shipping_address: fullAddress,
        shipping_method: shippingMethod,
        shipping_cost: getShippingCost(),
        payment_method: paymentMethod,
        total_amount: getTotal(),
        items: cart.map((item) => ({
          product_id: item.id,
          product_name: item.name,
          quantity: item.quantity,
          price: item.price
        }))
      });

      const orderNumber = order.id.slice(0, 8);
      const paymentUrl = buildPaymentUrl({
        method: paymentMethod,
        amount: getTotal(),
        orderId: orderNumber,
        customerName: customerInfo.name
      });

      try {
        const itemsList = cart
          .map((item) => `${item.name} x ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`)
          .join("\n");

        await base44.integrations.Core.SendEmail({
          from_name: "Diezel Creations Store",
          to: "thediezelcreations@gmail.com",
          subject: `New Order #${orderNumber} - $${getTotal().toFixed(2)}`,
          body: `New order received!\n\nOrder #${orderNumber}\n\nCustomer: ${customerInfo.name}\nEmail: ${customerInfo.email}\nPhone: ${customerInfo.phone || "N/A"}\nAddress: ${fullAddress}\n\nShipping: ${shippingOptions[shippingMethod].name} ($${getShippingCost().toFixed(2)})\nPayment Method: ${paymentMethods[paymentMethod].name}\nPayment Link: ${paymentUrl || "Not configured"}\n\nItems:\n${itemsList}\n\nSubtotal: $${getSubtotal().toFixed(2)}\nShipping: $${getShippingCost().toFixed(2)}\nTotal: $${getTotal().toFixed(2)}`
        });
      } catch (emailError) {
        console.error("Order email notification failed", emailError);
      }

      clearCartItems();
      setCart([]);
      setShowCheckout(false);
      setCheckoutResult({
        orderNumber,
        customerEmail: customerInfo.email,
        paymentMethodName: paymentMethods[paymentMethod].name,
        paymentUrl,
        totalAmount: getTotal()
      });
    } catch (error) {
      alert("There was a problem placing the order. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (checkoutResult) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-2xl mx-auto">
          <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-10 text-center card-glow">
            <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-white mb-4">Order Created</h1>
            <p className="text-purple-200 text-lg mb-8">
              Order #{checkoutResult.orderNumber} is ready. The next step is to complete payment with {checkoutResult.paymentMethodName}.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mb-8 text-left">
              <div className="bg-black/30 border border-purple-500/20 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-purple-400 mb-2">Total</p>
                <p className="text-2xl font-bold text-white">${checkoutResult.totalAmount.toFixed(2)}</p>
              </div>
              <div className="bg-black/30 border border-purple-500/20 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-purple-400 mb-2">Payment</p>
                <p className="text-lg font-semibold text-white">{checkoutResult.paymentMethodName}</p>
              </div>
              <div className="bg-black/30 border border-purple-500/20 rounded-2xl p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-purple-400 mb-2">Email</p>
                <p className="text-sm font-medium text-white break-all">{checkoutResult.customerEmail}</p>
              </div>
            </div>

            {checkoutResult.paymentUrl ? (
              <p className="text-purple-300 mb-8">
                When you are ready, continue to {checkoutResult.paymentMethodName} to finish the payment.
              </p>
            ) : (
              <p className="text-yellow-300 mb-8">
                This order was saved, but the selected payment method is not fully configured yet. You can still view the order and follow up manually.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {checkoutResult.paymentUrl && (
                <Button
                  onClick={handleContinueToPayment}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-xl"
                >
                  Continue to Payment
                  <ExternalLink className="w-5 h-5 ml-2" />
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => navigate(createPageUrl("Orders"))}
                className="border-purple-500/30 text-purple-200 bg-black/20 hover:bg-purple-900/30 px-8 py-6 text-lg rounded-xl"
              >
                View My Orders
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-12">
            <ShoppingBag className="w-20 h-20 text-purple-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h2>
            <p className="text-purple-300 mb-8">Add some beautiful accessories to your cart!</p>
            <Button
              onClick={() => navigate(createPageUrl("Shop"))}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-xl"
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-5xl font-bold text-white mb-12 text-center">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 card-glow"
            >
              <div className="flex gap-6">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-xl"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-800/40 to-pink-800/40 rounded-xl flex items-center justify-center text-3xl">
                    *
                  </div>
                )}

                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-white mb-2">{item.name}</h3>
                  <p className="text-2xl font-bold text-purple-400 mb-4">
                    ${item.price?.toFixed(2)}
                  </p>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-purple-900/30 border border-purple-500/30 rounded-lg p-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-purple-300 hover:text-white"
                      >
                        -
                      </Button>
                      <span className="text-white font-semibold w-8 text-center">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-purple-300 hover:text-white"
                      >
                        +
                      </Button>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(item.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold text-white">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 card-glow sticky top-24">
            <h2 className="text-2xl font-bold text-white mb-6">Order Summary</h2>

            {!showCheckout ? (
              <>
                <div className="space-y-4 mb-6 pb-6 border-b border-purple-500/30">
                  <div className="flex justify-between text-purple-300">
                    <span>Subtotal</span>
                    <span>${getSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-purple-300">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                  <div className="flex justify-between text-2xl font-bold text-white">
                    <span>Total</span>
                    <span>${getSubtotal().toFixed(2)}+</span>
                  </div>
                </div>

                <Button
                  onClick={handleProceedToCheckout}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-6 text-lg rounded-xl group"
                >
                  {!user ? (
                    <>
                      <LogIn className="w-5 h-5 mr-2" />
                      Sign In to Checkout
                    </>
                  ) : (
                    <>
                      Proceed to Checkout
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="space-y-6">
                <div className="bg-black/20 border border-purple-500/20 rounded-2xl p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-purple-400 mb-2">Checkout</p>
                  <p className="text-sm text-purple-200">
                    Customers place the order here, then continue to the selected payment app to finish checkout.
                  </p>
                </div>

                <div className="space-y-3">
                  <Input
                    placeholder="Your Name *"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    className="bg-purple-900/20 border-purple-500/30 text-white"
                  />
                  <Input
                    type="email"
                    placeholder="Email *"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                    className="bg-purple-900/20 border-purple-500/30 text-white"
                  />
                  <Input
                    placeholder="Phone (123) 456-7890"
                    value={customerInfo.phone}
                    onChange={handlePhoneChange}
                    maxLength={14}
                    className="bg-purple-900/20 border-purple-500/30 text-white"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-purple-300 font-semibold">Shipping Address *</Label>
                  <Input
                    placeholder="Street Address *"
                    value={customerInfo.street}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, street: e.target.value })}
                    className="bg-purple-900/20 border-purple-500/30 text-white"
                  />
                  <Input
                    placeholder="City *"
                    value={customerInfo.city}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, city: e.target.value })}
                    className="bg-purple-900/20 border-purple-500/30 text-white"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      placeholder="State *"
                      value={customerInfo.state}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, state: e.target.value })}
                      className="bg-purple-900/20 border-purple-500/30 text-white"
                    />
                    <Input
                      placeholder="Zip Code *"
                      value={customerInfo.zipCode}
                      onChange={(e) => setCustomerInfo({ ...customerInfo, zipCode: e.target.value })}
                      className="bg-purple-900/20 border-purple-500/30 text-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-purple-300 mb-2">
                    <Truck className="w-5 h-5" />
                    <Label className="text-base font-semibold">Shipping Method</Label>
                  </div>
                  <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                    {Object.entries(shippingOptions).map(([key, option]) => (
                      <div key={key} className="flex items-center space-x-3 bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 cursor-pointer hover:bg-purple-900/30">
                        <RadioGroupItem value={key} id={key} />
                        <Label htmlFor={key} className="flex-1 cursor-pointer text-white">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold">{option.name}</p>
                              <p className="text-sm text-purple-400">{option.days}</p>
                            </div>
                            <span className="font-bold text-purple-300">${option.cost.toFixed(2)}</span>
                          </div>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-purple-300 mb-2">
                    <CreditCard className="w-5 h-5" />
                    <Label className="text-base font-semibold">Payment Method</Label>
                  </div>

                  {hasConfiguredPaymentMethods ? (
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                      {configuredPaymentOptions.map(([key, option]) => (
                        <div key={key} className="flex items-center space-x-3 bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 cursor-pointer hover:bg-purple-900/30">
                          <RadioGroupItem value={key} id={key} />
                          <Label htmlFor={key} className="flex-1 cursor-pointer text-white font-semibold">
                            {option.name}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4">
                      <p className="text-red-200 text-sm">
                        No payment methods are configured yet. Add a payment handle or checkout URL first.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-purple-500/30">
                  <div className="flex justify-between text-purple-300">
                    <span>Subtotal</span>
                    <span>${getSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-purple-300">
                    <span>Shipping ({shippingOptions[shippingMethod].name})</span>
                    <span>${getShippingCost().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-bold text-white pt-3 border-t border-purple-500/30">
                    <span>Total</span>
                    <span>${getTotal().toFixed(2)}</span>
                  </div>
                </div>

                <Button
                  onClick={handleCheckout}
                  disabled={isProcessing || !hasConfiguredPaymentMethods}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-6 text-lg rounded-xl"
                >
                  {isProcessing ? "Preparing Checkout..." : `Place Order - $${getTotal().toFixed(2)}`}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
