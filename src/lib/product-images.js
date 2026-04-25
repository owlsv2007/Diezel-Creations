export const getProductImages = (product) => {
  const images = Array.isArray(product?.image_urls) ? product.image_urls : [];
  const legacyImage = product?.image_url ? [product.image_url] : [];

  return [...legacyImage, ...images]
    .filter(Boolean)
    .filter((url, index, allImages) => allImages.indexOf(url) === index);
};

export const getPrimaryProductImage = (product) => {
  return getProductImages(product)[0] || "";
};

export const withProductImages = (productData, imageUrls) => {
  const cleanImages = imageUrls.filter(Boolean);

  return {
    ...productData,
    image_url: cleanImages[0] || "",
    image_urls: cleanImages
  };
};
