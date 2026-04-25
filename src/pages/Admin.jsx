import React from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Plus, Lock, LogIn } from "lucide-react";
import ProductForm from "../components/admin/ProductForm";
import ProductList from "../components/admin/ProductList";
import OrderList from "../components/admin/OrderList";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function Admin() {
  const [products, setProducts] = React.useState([]);
  const [orders, setOrders] = React.useState([]);
  const [showProductForm, setShowProductForm] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState(null);
  const [activeTab, setActiveTab] = React.useState("products");
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      if (currentUser.role === 'admin') {
        await loadData();
      }
    } catch (error) {
      setUser(null);
    }
    setLoading(false);
  };

  const loadData = async () => {
    try {
      const [productData, orderData] = await Promise.all([
        base44.entities.Product.list("-created_date"),
        base44.entities.Order.list("-created_date")
      ]);
      setProducts(productData);
      setOrders(orderData);
    } catch (error) {
      setProducts([]);
      setOrders([]);
    }
  };

  const handleSaveProduct = async (productData) => {
    try {
      if (editingProduct) {
        await base44.entities.Product.update(editingProduct.id, productData);
      } else {
        await base44.entities.Product.create(productData);
      }
      setShowProductForm(false);
      setEditingProduct(null);
      loadData();
    } catch (error) {
      alert("There was a problem saving this product. Please try again.");
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await base44.entities.Product.delete(productId);
        loadData();
      } catch (error) {
        alert("There was a problem deleting this product. Please try again.");
      }
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await base44.entities.Order.update(orderId, { status: newStatus });
      loadData();
    } catch (error) {
      alert("There was a problem updating this order. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse">
          <div className="bg-purple-900/20 rounded-2xl h-96" />
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-12">
            <Lock className="w-20 h-20 text-purple-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Employee Access Only</h2>
            <p className="text-purple-300 mb-8">Please sign in with your employee account to access the admin dashboard</p>
            <Button
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-xl"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Employee Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Logged in but not admin
  if (user.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-12">
            <Lock className="w-20 h-20 text-red-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">Access Denied</h2>
            <p className="text-purple-300 mb-4">You don't have permission to access the admin dashboard.</p>
            <p className="text-purple-400 text-sm">Only employees with admin privileges can access this area.</p>
          </div>
        </div>
      </div>
    );
  }

  // Admin user - show full dashboard
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-5xl font-bold text-white mb-2">Employee Dashboard</h1>
          <p className="text-purple-300">Welcome back, {user.full_name}! Manage your store inventory and orders</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 card-glow">
          <p className="text-purple-300 text-sm mb-2">Total Products</p>
          <p className="text-4xl font-bold text-white">{products.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 card-glow">
          <p className="text-purple-300 text-sm mb-2">Total Orders</p>
          <p className="text-4xl font-bold text-white">{orders.length}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-6 card-glow">
          <p className="text-purple-300 text-sm mb-2">Pending Orders</p>
          <p className="text-4xl font-bold text-white">
            {orders.filter(o => o.status === 'pending').length}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-purple-900/30 border border-purple-500/30 mb-8">
          <TabsTrigger value="products" className="data-[state=active]:bg-purple-600">
            Products ({products.length})
          </TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-purple-600">
            Orders ({orders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="mb-8">
            <Button
              onClick={() => {
                setEditingProduct(null);
                setShowProductForm(true);
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add New Product
            </Button>
          </div>

          {showProductForm && (
            <div className="mb-8">
              <ProductForm
                product={editingProduct}
                onSave={handleSaveProduct}
                onCancel={() => {
                  setShowProductForm(false);
                  setEditingProduct(null);
                }}
              />
            </div>
          )}

          <ProductList
            products={products}
            onEdit={handleEditProduct}
            onDelete={handleDeleteProduct}
          />
        </TabsContent>

        <TabsContent value="orders">
          <OrderList
            orders={orders}
            onUpdateStatus={handleUpdateOrderStatus}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
