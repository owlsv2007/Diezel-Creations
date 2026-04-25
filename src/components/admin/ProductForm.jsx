import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { getProductImages, withProductImages } from "@/lib/product-images";

export default function ProductForm({ product, onSave, onCancel }) {
  const [formData, setFormData] = React.useState(() => product || {
    name: "",
    description: "",
    category: "bows",
    price: 0,
    image_url: "",
    image_urls: [],
    in_stock: true,
    featured: false
  });
  const [imageUrls, setImageUrls] = React.useState(() => getProductImages(product));
  const [uploading, setUploading] = React.useState(false);

  React.useEffect(() => {
    const nextFormData = product || {
      name: "",
      description: "",
      category: "bows",
      price: 0,
      image_url: "",
      image_urls: [],
      in_stock: true,
      featured: false
    };

    setFormData(nextFormData);
    setImageUrls(getProductImages(nextFormData));
  }, [product]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedFiles = await Promise.all(
        files.map((file) => base44.integrations.Core.UploadFile({ file }))
      );
      const uploadedUrls = uploadedFiles.map(({ file_url }) => file_url).filter(Boolean);
      const nextImages = [...imageUrls, ...uploadedUrls];

      setImageUrls(nextImages);
      setFormData(withProductImages(formData, nextImages));
      e.target.value = "";
    } catch (error) {
      alert("Error uploading image. Please try again.");
    }
    setUploading(false);
  };

  const handleRemoveImage = (imageUrl) => {
    const nextImages = imageUrls.filter((url) => url !== imageUrl);
    setImageUrls(nextImages);
    setFormData(withProductImages(formData, nextImages));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const price = Number(formData.price);

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid product price.");
      return;
    }

    onSave(withProductImages({ ...formData, price }, imageUrls));
  };

  return (
    <Card className="bg-gradient-to-br from-purple-900/40 to-black/40 backdrop-blur-sm border border-purple-500/30">
      <CardHeader>
        <CardTitle className="text-white">
          {product ? "Edit Product" : "Add New Product"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-purple-300">Product Name *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="bg-purple-900/20 border-purple-500/30 text-white"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-purple-300">Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="bg-purple-900/20 border-purple-500/30 text-white"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-purple-300">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger className="bg-purple-900/20 border-purple-500/30 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bows">Bows</SelectItem>
                  <SelectItem value="hair_clips">Hair Clips</SelectItem>
                  <SelectItem value="headbands">Headbands</SelectItem>
                  <SelectItem value="scrunchies">Scrunchies</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-purple-300">Price ($) *</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.price}
                min="0"
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-purple-300">Product Photos</Label>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={uploading}
              className="bg-purple-900/20 border-purple-500/30 text-white"
            />
            {uploading && <p className="text-purple-400 text-sm">Uploading photos...</p>}
            {imageUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {imageUrls.map((imageUrl, index) => (
                  <div key={imageUrl} className="relative group">
                    <img
                      src={imageUrl}
                      alt={`Product preview ${index + 1}`}
                      className="w-full aspect-square object-cover rounded-lg border border-purple-500/30"
                    />
                    {index === 0 && (
                      <span className="absolute left-2 top-2 bg-purple-700/90 text-white text-xs px-2 py-1 rounded">
                        Main
                      </span>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveImage(imageUrl)}
                      className="absolute right-2 top-2 h-7 px-2 opacity-90"
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.in_stock}
                onCheckedChange={(checked) => setFormData({ ...formData, in_stock: checked })}
              />
              <Label className="text-purple-300">In Stock</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.featured}
                onCheckedChange={(checked) => setFormData({ ...formData, featured: checked })}
              />
              <Label className="text-purple-300">Featured</Label>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1 border-purple-500/30 text-purple-300">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-purple-600 hover:bg-purple-700 text-white">
              {product ? "Update" : "Create"} Product
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
