import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2 } from "lucide-react";
import { getPrimaryProductImage, getProductImages } from "@/lib/product-images";

export default function ProductList({ products, onEdit, onDelete }) {
  return (
    <div className="grid gap-4">
      {products.map((product) => {
        const primaryImage = getPrimaryProductImage(product);
        const imageCount = getProductImages(product).length;

        return (
        <Card key={product.id} className="bg-gradient-to-br from-purple-900/30 to-black/30 backdrop-blur-sm border border-purple-500/30 p-6">
          <div className="flex gap-6">
            <div className="relative shrink-0">
              {primaryImage ? (
                <img src={primaryImage} alt={product.name} className="w-24 h-24 object-cover rounded-xl" />
              ) : (
                <div className="w-24 h-24 bg-purple-800/40 rounded-xl flex items-center justify-center text-3xl">
                  ✨
                </div>
              )}
              {imageCount > 1 && (
                <Badge className="absolute -bottom-2 -right-2 bg-purple-600 text-white border-black">
                  {imageCount} photos
                </Badge>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-xl font-semibold text-white">{product.name}</h3>
                  <p className="text-purple-300 text-sm mt-1">{product.description}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEdit(product)}
                    className="text-purple-400 hover:text-purple-300 hover:bg-purple-600/20"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onDelete(product.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-600/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <span className="text-2xl font-bold text-purple-400">
                  ${product.price?.toFixed(2)}
                </span>
                <Badge className="bg-purple-600/20 text-purple-300 border-purple-500/30">
                  {product.category}
                </Badge>
                {product.featured && (
                  <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-500/30">
                    Featured
                  </Badge>
                )}
                <Badge className={product.in_stock ? "bg-green-600/20 text-green-400 border-green-500/30" : "bg-red-600/20 text-red-400 border-red-500/30"}>
                  {product.in_stock ? "In Stock" : "Out of Stock"}
                </Badge>
              </div>
            </div>
          </div>
        </Card>
        );
      })}
    </div>
  );
}
