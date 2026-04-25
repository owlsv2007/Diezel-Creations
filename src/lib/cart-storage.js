const CART_STORAGE_KEY = "cart";

const getPrimaryImage = (item) => {
  if (item?.image_url) {
    return item.image_url;
  }

  if (Array.isArray(item?.image_urls)) {
    return item.image_urls.filter(Boolean)[0] || "";
  }

  return "";
};

const normalizeCartItem = (item) => {
  const quantity = Number(item?.quantity);
  const price = Number(item?.price);

  if (!item?.id || !Number.isFinite(price)) {
    return null;
  }

  return {
    id: item.id,
    name: item.name || "Product",
    price,
    image_url: getPrimaryImage(item),
    quantity: Math.max(1, Number.isFinite(quantity) ? Math.floor(quantity) : 1)
  };
};

export const loadCartItems = () => {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map(normalizeCartItem).filter(Boolean);
  } catch (error) {
    window.localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
};

export const saveCartItems = (items) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cartUpdated"));
};

export const clearCartItems = () => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(CART_STORAGE_KEY);
  window.dispatchEvent(new Event("cartUpdated"));
};

export const getCartItemCount = () => {
  return loadCartItems().reduce((sum, item) => sum + item.quantity, 0);
};

export const addCartItem = (product, quantity = 1) => {
  const items = loadCartItems();
  const existingItem = items.find((item) => item.id === product.id);
  const quantityToAdd = Math.max(1, Number(quantity) || 1);

  if (existingItem) {
    existingItem.quantity += quantityToAdd;
  } else {
    const nextItem = normalizeCartItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: getPrimaryImage(product),
      quantity: quantityToAdd
    });

    if (nextItem) {
      items.push(nextItem);
    }
  }

  saveCartItems(items);
  return items;
};
