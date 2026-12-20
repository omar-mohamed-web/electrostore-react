export const FLOW = ["Pending", "Processing", "Shipped", "Delivered"];
export const CATEGORIES = ["Phones", "Laptops", "Accessories", "Wearables"];
export const STATUS_COLORS = { Pending: "#d97706", Processing: "#2563eb", Shipped: "#7c3aed", Delivered: "#16a34a" };
export const money = (n) => "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

// Client-side rules for the product form (regular expressions). PHP repeats them server-side.
const RE = {
  productName: /^[\p{L}\p{N} .'\-+/()]{2,100}$/u,
  price: /^\d+(\.\d{1,2})?$/,
  stock: /^\d{1,6}$/,
  url: /^https?:\/\/\S{3,480}$/i,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
};
export const RULES = {
  email: (v) => (RE.email.test(v.trim()) ? "" : "Enter a valid email address."),
  name: (v) => (RE.productName.test(v.trim()) ? "" : "Name must be 2-100 characters."),
  price: (v) => (RE.price.test(String(v).trim()) && Number(v) > 0 ? "" : "Price must be a positive number (max 2 decimals)."),
  stock: (v) => (RE.stock.test(String(v).trim()) ? "" : "Stock must be a whole number, 0 or more."),
  image: (v) => (v.trim() === "" || RE.url.test(v.trim()) ? "" : "Image must be an http(s) link."),
};
