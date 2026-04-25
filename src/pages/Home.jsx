import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import ProductCard from "../components/shop/ProductCard";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    try {
      const products = await base44.entities.Product.filter({ featured: true }, "-created_date", 6);
      setFeaturedProducts(products);
    } catch (error) {
      setFeaturedProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full relative overflow-hidden">
      {/* Decorative floating accessories */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-20">
        <div className="absolute top-20 left-10 text-6xl animate-float" style={{animationDelay: '0s'}}>🎀</div>
        <div className="absolute top-40 right-20 text-5xl animate-float" style={{animationDelay: '1s'}}>✨</div>
        <div className="absolute bottom-40 left-20 text-7xl animate-float" style={{animationDelay: '2s'}}>💜</div>
        <div className="absolute top-60 right-40 text-6xl animate-float" style={{animationDelay: '1.5s'}}>🎀</div>
        <div className="absolute bottom-20 right-10 text-5xl animate-float" style={{animationDelay: '0.5s'}}>👑</div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 via-transparent to-pink-600/20" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm border border-purple-500/30 rounded-full px-6 py-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-purple-300 text-sm font-medium">Handmade with Love</span>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent leading-tight">
              Elevate Your Style
            </h1>
            
            <p className="text-xl md:text-2xl text-purple-200 mb-8 leading-relaxed">
              Discover unique, handcrafted hair accessories that make you shine
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={createPageUrl("Shop")}>
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-6 text-lg rounded-full shadow-lg shadow-purple-500/50 hover:shadow-purple-500/80 transition-all duration-300 group">
                  Shop Now
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-black/40 backdrop-blur-sm relative">
        {/* Decorative elements */}
        <div className="absolute top-10 right-10 text-4xl opacity-30">🎀</div>
        <div className="absolute bottom-10 left-10 text-4xl opacity-30">✨</div>
        
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Shop By Category</h2>
            <p className="text-purple-300">Find the perfect accessory for your style</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Bows", category: "bows", emoji: "🎀" },
              { name: "Hair Clips", category: "hair_clips", emoji: "✨" },
              { name: "Headbands", category: "headbands", emoji: "👑" },
              { name: "Scrunchies", category: "scrunchies", emoji: "💫" }
            ].map((cat) => (
              <Link 
                key={cat.category}
                to={`${createPageUrl("Shop")}?category=${cat.category}`}
                className="group"
              >
                <div className="bg-gradient-to-br from-purple-900/50 to-black/50 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-8 text-center hover:border-purple-400/60 transition-all duration-300 card-glow hover:scale-105">
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                    {cat.emoji}
                  </div>
                  <h3 className="text-xl font-semibold text-white">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {(loading || featuredProducts.length > 0) && (
        <section className="py-20 relative">
          {/* More decorative elements */}
          <div className="absolute top-20 left-20 text-5xl opacity-20">💜</div>
          <div className="absolute bottom-20 right-20 text-5xl opacity-20">🎀</div>
          
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                <h2 className="text-4xl font-bold text-white">Featured Collection</h2>
                <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              </div>
              <p className="text-purple-300">Our most popular handmade accessories</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-purple-900/20 rounded-2xl h-80" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            <div className="text-center mt-12">
              <Link to={createPageUrl("Shop")}>
                <Button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-6 text-lg rounded-full">
                  View All Products
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="py-20 bg-black/40 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-white mb-12">Why Choose Diezel Creations?</h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8">
                <div className="text-5xl mb-4">💜</div>
                <h3 className="text-xl font-semibold text-white mb-3">Handmade with Love</h3>
                <p className="text-purple-300">Each piece is carefully crafted with attention to detail</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8">
                <div className="text-5xl mb-4">✨</div>
                <h3 className="text-xl font-semibold text-white mb-3">Unique Designs</h3>
                <p className="text-purple-300">One-of-a-kind accessories you won't find anywhere else</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/20 rounded-2xl p-8">
                <div className="text-5xl mb-4">🌟</div>
                <h3 className="text-xl font-semibold text-white mb-3">Premium Quality</h3>
                <p className="text-purple-300">Made to last with the finest materials</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
