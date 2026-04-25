import React from "react";
import { base44 } from "@/api/base44Client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, Calendar, LogIn } from "lucide-react";
import { format } from "date-fns";

export default function Orders() {
  const [orders, setOrders] = React.useState([]);
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  const paymentNames = {
    apple_pay: "Apple Pay",
    cash_app: "Cash App",
    paypal: "PayPal",
    venmo: "Venmo"
  };

  const shippingNames = {
    standard: "Standard Shipping",
    express: "Express Shipping",
    priority: "Priority Overnight"
  };

  React.useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      const allOrders = await base44.entities.Order.list("-created_date");
      const userOrders = allOrders.filter(order => order.customer_email === currentUser.email);
      setOrders(userOrders);
    } catch (error) {
      setUser(null);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      processing: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      shipped: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      delivered: "bg-green-500/20 text-green-400 border-green-500/30",
      cancelled: "bg-red-500/20 text-red-400 border-red-500/30"
    };
    return colors[status] || colors.pending;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-purple-900/20 rounded-2xl h-40" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-12">
            <LogIn className="w-20 h-20 text-purple-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Sign In Required</h2>
            <p className="text-purple-300 mb-8">Please sign in to view your order history</p>
            <Button
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-xl"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-5xl font-bold text-white mb-12 text-center">My Orders</h1>

      {orders.length === 0 ? (
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-12">
            <Package className="w-20 h-20 text-purple-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">No Orders Yet</h2>
            <p className="text-purple-300">Your order history will appear here</p>
          </div>
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 card-glow"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-semibold text-white mb-2">
                    Order #{order.id.slice(0, 8)}
                  </h3>
                  <div className="flex items-center gap-2 text-purple-300">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(order.created_date), "MMM d, yyyy")}</span>
                  </div>
                </div>
                <Badge className={`${getStatusColor(order.status)} border text-sm px-4 py-2 mt-4 md:mt-0`}>
                  {(order.status || "pending").toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-3 mb-6">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-purple-200">
                    <span>{item.product_name} x {item.quantity}</span>
                    <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              {(order.payment_method || order.shipping_method || order.shipping_address) && (
                <div className="bg-purple-900/20 rounded-2xl p-4 mb-6 space-y-2">
                  {order.payment_method && (
                    <p className="text-sm text-purple-300">
                      <strong>Payment:</strong> {paymentNames[order.payment_method] || order.payment_method}
                    </p>
                  )}
                  {order.shipping_method && (
                    <p className="text-sm text-purple-300">
                      <strong>Shipping:</strong> {shippingNames[order.shipping_method] || order.shipping_method}
                    </p>
                  )}
                  {order.shipping_address && (
                    <p className="text-sm text-purple-300">
                      <strong>Ship To:</strong> {order.shipping_address}
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center pt-6 border-t border-purple-500/30">
                <span className="text-purple-300 font-medium">Total</span>
                <span className="text-3xl font-bold text-white">
                  ${order.total_amount?.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
