import React from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, ArrowLeft, Plus, Minus } from "lucide-react";
import { createPageUrl } from "@/utils";
import { addCartItem } from "@/lib/cart-storage";
import { getProductImages } from "@/lib/product-images";

export default function ProductDetails() {
  const navigate = useNavigate();
  const [product, setProduct] = React.useState(null);
  const [quantity, setQuantity] = React.useState(1);
  const [selectedImage, setSelectedImage] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    loadProduct();
  }, []);

  const loadProduct = async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    try {
      if (productId) {
        const products = await base44.entities.Product.list();
        const found = products.find(p => p.id === productId);
        setProduct(found);
        setSelectedImage(getProductImages(found)[0] || "");
      }
    } catch (error) {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    addCartItem(product, quantity);
    navigate(createPageUrl("Cart"));
  };

  const getCategoryLabel = (category) => {
    const labels = {
      bows: "Bows",
      hair_clips: "Hair Clips",
      headbands: "Headbands",
      scrunchies: "Scrunchies",
      other: "Other"
    };
    return labels[category] || category;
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

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-2xl text-purple-300">Product not found</p>
          <Button onClick={() => navigate(createPageUrl("Shop"))} className="mt-4 bg-purple-600">
            Back to Shop
          </Button>
        </div>
      </div>
    );
  }

  const productImages = getProductImages(product);
  const displayImage = selectedImage || productImages[0] || "";

  return (
    <div className="container mx-auto px-4 py-12">
      <Button
        variant="ghost"
        onClick={() => navigate(createPageUrl("Shop"))}
        className="mb-8 text-purple-300 hover:text-white hover:bg-purple-600/20"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Shop
      </Button>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-8 card-glow">
            {displayImage ? (
              <img
                src={displayImage}
                alt={product.name}
                className="w-full aspect-square object-cover rounded-2xl"
              />
            ) : (
              <div className="w-full aspect-square bg-gradient-to-br from-purple-800/40 to-pink-800/40 rounded-2xl flex items-center justify-center">
                <span className="text-8xl">✨</span>
              </div>
            )}
          </div>

          {productImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {productImages.map((imageUrl, index) => (
                <button
                  key={imageUrl}
                  type="button"
                  onClick={() => setSelectedImage(imageUrl)}
                  className={`aspect-square rounded-xl overflow-hidden border transition-all ${
                    imageUrl === displayImage
                      ? "border-pink-400 ring-2 ring-pink-400/50"
                      : "border-purple-500/30 hover:border-purple-300"
                  }`}
                  aria-label={`View product photo ${index + 1}`}
                >
                  <img
                    src={imageUrl}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="flex flex-col justify-center">
          <Badge className="w-fit mb-4 bg-purple-600/20 text-purple-300 border-purple-500/30">
            {getCategoryLabel(product.category)}
          </Badge>

          <h1 className="text-5xl font-bold text-white mb-4">{product.name}</h1>

          <div className="text-4xl font-bold text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text mb-6">
            ${product.price?.toFixed(2)}
          </div>

          {product.description && (
            <p className="text-purple-200 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>
          )}

          {product.in_stock ? (
            <>
              {/* Quantity Selector */}
              <div className="flex items-center gap-4 mb-8">
                <span className="text-purple-300 font-medium">Quantity:</span>
                <div className="flex items-center gap-3 bg-purple-900/30 border border-purple-500/30 rounded-xl p-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-purple-300 hover:text-white hover:bg-purple-600/30"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="text-white font-semibold w-12 text-center text-xl">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                    className="text-purple-300 hover:text-white hover:bg-purple-600/30"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Add to Cart Button */}
              <Button
                onClick={addToCart}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-lg py-6 rounded-xl shadow-lg shadow-purple-500/50 hover:shadow-purple-500/80 transition-all duration-300"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
            </>
          ) : (
            <Badge className="w-full py-4 text-center bg-red-900/20 text-red-400 border-red-500/30">
              Out of Stock
            </Badge>
          )}

          {/* Features */}
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 text-purple-300">
              <span className="text-2xl">✨</span>
              <span>Handmade with premium materials</span>
            </div>
            <div className="flex items-center gap-3 text-purple-300">
              <span className="text-2xl">💜</span>
              <span>Unique, one-of-a-kind design</span>
            </div>
            <div className="flex items-center gap-3 text-purple-300">
              <span className="text-2xl">🎀</span>
              <span>Made with love and care</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
