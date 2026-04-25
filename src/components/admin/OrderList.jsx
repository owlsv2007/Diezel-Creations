
import React from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function OrderList({ orders, onUpdateStatus }) {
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

  const shippingNames = {
    standard: "Standard Shipping",
    express: "Express Shipping",
    priority: "Priority Overnight"
  };

  const paymentNames = {
    apple_pay: "Apple Pay",
    paypal: "PayPal",
    venmo: "Venmo",
    cash_app: "Cash App"
  };

  return (
    <div className="grid gap-6">
      {orders.map((order) => (
        <Card key={order.id} className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Order #{order.id.slice(0, 8)}
              </h3>
              <p className="text-purple-300">
                {order.customer_name} • {order.customer_email}
              </p>
              {order.customer_phone && (
                <p className="text-purple-300 text-sm">📞 {order.customer_phone}</p>
              )}
              <p className="text-purple-400 text-sm">
                {format(new Date(order.created_date), "MMM d, yyyy 'at' h:mm a")}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Select value={order.status || "pending"} onValueChange={(value) => onUpdateStatus(order.id, value)}>
                <SelectTrigger className="w-40 bg-purple-900/20 border-purple-500/30 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Badge className={`${getStatusColor(order.status)} border justify-center`}>
                {(order.status || "pending").toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            {order.items?.map((item, index) => (
              <div key={index} className="flex justify-between text-purple-200">
                <span>{item.product_name} × {item.quantity}</span>
                <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {order.shipping_address && (
            <div className="bg-purple-900/20 rounded-lg p-3 mb-4">
              <p className="text-purple-300 text-sm">
                <strong>Shipping Address:</strong><br />
                {order.shipping_address}
              </p>
              {order.shipping_method && (
                <p className="text-purple-400 text-sm mt-2">
                  <strong>Shipping Method:</strong> {shippingNames[order.shipping_method] || order.shipping_method} 
                  {order.shipping_cost && ` ($${order.shipping_cost.toFixed(2)})`}
                </p>
              )}
              {order.payment_method && (
                <p className="text-purple-400 text-sm mt-1">
                  <strong>Payment Method:</strong> {paymentNames[order.payment_method] || order.payment_method}
                </p>
              )}
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-purple-500/30">
            <span className="text-purple-300 font-medium">Total</span>
            <span className="text-2xl font-bold text-white">
              ${order.total_amount?.toFixed(2)}
            </span>
          </div>
        </Card>
      ))}

      {orders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-2xl text-purple-300">No orders yet</p>
        </div>
      )}
    </div>
  );
}
