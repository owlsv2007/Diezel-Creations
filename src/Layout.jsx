import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ShoppingCart, Home, Store, Package, Settings, LogIn, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { getCartItemCount } from "@/lib/cart-storage";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [cartCount, setCartCount] = React.useState(0);
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    loadUser();
    
    setCartCount(getCartItemCount());

    const handleCartUpdate = () => {
      setCartCount(getCartItemCount());
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  };

  const handleLogout = async () => {
    await base44.auth.logout(window.location.href);
    setUser(null);
  };

  const isActive = (pageName) => {
    return location.pathname === createPageUrl(pageName);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-950 to-black">
      <style>{`
        :root {
          --primary-purple: #9333EA;
          --accent-purple: #C084FC;
          --dark-purple: #581C87;
          --light-purple: #E9D5FF;
        }
        
        .nav-link {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .nav-link:hover {
          transform: translateY(-2px);
        }

        .glow-text {
          text-shadow: 0 0 20px rgba(147, 51, 234, 0.5);
        }

        .card-glow {
          box-shadow: 0 0 30px rgba(147, 51, 234, 0.2);
        }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-black/80 border-b border-purple-500/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3 group">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68e438e9cdf5a16c1c3630ea/636a8803a_Image_20251006_222055_712.jpg"
                alt="Diezel Creations"
                className="h-16 object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <Link 
                to={createPageUrl("Home")}
                className={`nav-link flex items-center gap-2 px-4 py-2 rounded-lg ${
                  isActive("Home") 
                    ? "bg-purple-600 text-white" 
                    : "text-purple-300 hover:text-white hover:bg-purple-600/20"
                }`}
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
              <Link 
                to={createPageUrl("Shop")}
                className={`nav-link flex items-center gap-2 px-4 py-2 rounded-lg ${
                  isActive("Shop") 
                    ? "bg-purple-600 text-white" 
                    : "text-purple-300 hover:text-white hover:bg-purple-600/20"
                }`}
              >
                <Store className="w-4 h-4" />
                Shop
              </Link>
              {user && (
                <>
                  <Link 
                    to={createPageUrl("Orders")}
                    className={`nav-link flex items-center gap-2 px-4 py-2 rounded-lg ${
                      isActive("Orders") 
                        ? "bg-purple-600 text-white" 
                        : "text-purple-300 hover:text-white hover:bg-purple-600/20"
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Orders
                  </Link>
                  {user.role === 'admin' && (
                    <Link 
                      to={createPageUrl("Admin")}
                      className={`nav-link flex items-center gap-2 px-4 py-2 rounded-lg ${
                        isActive("Admin") 
                          ? "bg-purple-600 text-white" 
                          : "text-purple-300 hover:text-white hover:bg-purple-600/20"
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      Admin
                    </Link>
                  )}
                </>
              )}
            </nav>

            <div className="flex items-center gap-3">
              <Link to={createPageUrl("Cart")}>
                <Button className="relative bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white">
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-pink-500 text-white border-2 border-black">
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="bg-purple-900/50 hover:bg-purple-800/50 text-white border border-purple-500/30">
                      <User className="w-5 h-5 mr-2" />
                      {user.full_name}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-black/95 border-purple-500/30">
                    <DropdownMenuItem onClick={handleLogout} className="text-purple-300 cursor-pointer">
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button 
                  onClick={() => base44.auth.redirectToLogin(window.location.href)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                >
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Navigation */}
          <nav className="md:hidden flex items-center justify-around mt-4 pt-4 border-t border-purple-500/20">
            <Link 
              to={createPageUrl("Home")}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg ${
                isActive("Home") ? "text-purple-400" : "text-purple-300"
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </Link>
            <Link 
              to={createPageUrl("Shop")}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg ${
                isActive("Shop") ? "text-purple-400" : "text-purple-300"
              }`}
            >
              <Store className="w-5 h-5" />
              <span className="text-xs">Shop</span>
            </Link>
            {user && (
              <>
                <Link 
                  to={createPageUrl("Orders")}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg ${
                    isActive("Orders") ? "text-purple-400" : "text-purple-300"
                  }`}
                >
                  <Package className="w-5 h-5" />
                  <span className="text-xs">Orders</span>
                </Link>
                {user.role === 'admin' && (
                  <Link 
                    to={createPageUrl("Admin")}
                    className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg ${
                      isActive("Admin") ? "text-purple-400" : "text-purple-300"
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                    <span className="text-xs">Admin</span>
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-200px)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-black/90 border-t border-purple-500/20 mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-purple-300">
            <p className="text-lg font-semibold glow-text">Diezel Creations</p>
            <p className="text-sm mt-2">Handmade hair accessories with love ✨</p>
            <p className="text-xs mt-4 text-purple-400/60">© {new Date().getFullYear()} Diezel Creations. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
