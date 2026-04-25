import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addCartItem } from "@/lib/cart-storage";
import { getPrimaryProductImage } from "@/lib/product-images";

export default function ProductCard({ product }) {
  const primaryImage = getPrimaryProductImage(product);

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

  const addToCart = (e) => {
    e.preventDefault();
    addCartItem(product);
  };

  return (
    <Link to={`${createPageUrl("ProductDetails")}?id=${product.id}`}>
      <div className="group bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 rounded-2xl overflow-hidden hover:border-purple-400/60 transition-all duration-300 card-glow hover:scale-105">
        <div className="aspect-square overflow-hidden bg-gradient-to-br from-purple-800/20 to-pink-800/20">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl">
              ✨
            </div>
          )}
        </div>

        <div className="p-6">
          <Badge className="mb-3 bg-purple-600/20 text-purple-300 border-purple-500/30">
            {getCategoryLabel(product.category)}
          </Badge>

          <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-purple-300 transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between mt-4">
            <span className="text-2xl font-bold text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text">
              ${product.price?.toFixed(2)}
            </span>

            {product.in_stock && (
              <Button
                onClick={addToCart}
                size="sm"
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                <ShoppingCart className="w-4 h-4" />
              </Button>
            )}
          </div>

          {!product.in_stock && (
            <Badge className="w-full mt-3 justify-center bg-red-900/20 text-red-400 border-red-500/30">
              Out of Stock
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
