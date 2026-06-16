"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { OrderStatus } from "@prisma/client";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Settings,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  Loader2,
  Palette,
  Phone,
  ChevronDown,
} from "lucide-react";
import {
  getProducts,
  getCategories,
  getOrders,
  getStoreSettings,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  createCategory,
  deleteCategory,
  updateStoreSettings,
  updateOrderStatus,
  deleteOrder,
} from "@/server/actions";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  imageUrl: string | null;
  categoryId: string;
  requiredQuantityForDiscount: number | null;
  discountAmount: number | null;
}

interface Category {
  id: string;
  name: string;
  imageUrl: string;
  _count: { products: number };
}

interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  totalAmount: number;
  status: string;
  items: unknown;
  createdAt: string;
}

type Tab = "products" | "orders" | "categories" | "settings";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<{ primaryColor: string; isWhatsAppRequired: boolean }>({
    primaryColor: "#EC4899",
    isWhatsAppRequired: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    imageUrl: "",
    categoryId: "",
    requiredQuantityForDiscount: "",
    discountAmount: "",
  });
  const [saving, setSaving] = useState(false);

  // Category form
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [catName, setCatName] = useState("");
  const [catImageUrl, setCatImageUrl] = useState("");

  // Settings form
  const [savingSettings, setSavingSettings] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [p, c, o, s] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders(),
        getStoreSettings(),
      ]);
      setProducts(p as Product[]);
      setCategories(c as Category[]);
      setOrders(o as unknown as Order[]);
      setSettings(s);
    } catch (err) {
      console.error("Failed to load admin data:", err);
      setError("Failed to load data. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Product CRUD
  function openEditProduct(product: Product) {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description ?? "",
      price: product.price.toString(),
      stockQuantity: product.stockQuantity.toString(),
      imageUrl: product.imageUrl ?? "",
      categoryId: product.categoryId,
      requiredQuantityForDiscount: product.requiredQuantityForDiscount?.toString() ?? "",
      discountAmount: product.discountAmount?.toString() ?? "",
    });
    setShowProductForm(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const data = {
      name: productForm.name,
      description: productForm.description || undefined,
      price: parseFloat(productForm.price),
      stockQuantity: parseInt(productForm.stockQuantity),
      imageUrl: productForm.imageUrl || undefined,
      categoryId: productForm.categoryId,
      requiredQuantityForDiscount: productForm.requiredQuantityForDiscount
        ? parseInt(productForm.requiredQuantityForDiscount)
        : undefined,
      discountAmount: productForm.discountAmount
        ? parseFloat(productForm.discountAmount)
        : undefined,
    };

    if (editingProduct) {
      await adminUpdateProduct(editingProduct.id, data);
    } else {
      await adminCreateProduct(data);
    }
    setShowProductForm(false);
    setEditingProduct(null);
    setSaving(false);
    loadData();
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("Delete this product?")) return;
    await adminDeleteProduct(id);
    loadData();
  }

  // Category CRUD
  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim()) return;
    await createCategory({ name: catName.trim(), imageUrl: catImageUrl.trim() || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400" });
    setCatName("");
    setCatImageUrl("");
    setShowCategoryForm(false);
    loadData();
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Delete this category and all its products?")) return;
    await deleteCategory(id);
    loadData();
  }

  // Order management
  async function handleUpdateOrderStatus(id: string, status: string) {
    await updateOrderStatus(id, status as OrderStatus);
    loadData();
  }

  async function handleDeleteOrder(id: string) {
    if (!confirm("Delete this order?")) return;
    await deleteOrder(id);
    loadData();
  }

  // Settings
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    await updateStoreSettings(settings);
    setSavingSettings(false);
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "products", label: "Products", icon: <Package className="h-4 w-4" /> },
    { key: "orders", label: "Orders", icon: <ShoppingBag className="h-4 w-4" /> },
    { key: "categories", label: "Categories", icon: <ChevronDown className="h-4 w-4" /> },
    { key: "settings", label: "Settings", icon: <Settings className="h-4 w-4" /> },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-500">{error}</p>
        <button
          onClick={loadData}
          className="rounded-lg bg-primary px-6 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-3xl font-bold text-foreground">Admin Panel</h1>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 rounded-xl bg-foreground/5 p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
              tab === t.key
                ? "bg-background text-foreground shadow-sm"
                : "text-foreground/50 hover:text-foreground/70"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {tab === "products" && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-foreground/50">{products.length} products</p>
            <Link
              href="/admin/products/new"
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-foreground/5">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-foreground/5 bg-foreground/3 text-left">
                  <th className="px-4 py-3 font-medium text-foreground/60">Product</th>
                  <th className="px-4 py-3 font-medium text-foreground/60">Price</th>
                  <th className="px-4 py-3 font-medium text-foreground/60">Stock</th>
                  <th className="px-4 py-3 font-medium text-foreground/60">Discount</th>
                  <th className="px-4 py-3 font-medium text-foreground/60">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-foreground/5 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-foreground/5">
                          {p.imageUrl && (
                            <Image src={p.imageUrl} alt={p.name} fill className="object-cover" sizes="40px" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{p.name}</p>
                          <p className="text-xs text-foreground/40 line-clamp-1">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-foreground/70">${p.price.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`font-medium ${p.stockQuantity < 10 ? "text-amber-600" : "text-foreground/70"}`}>
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground/50">
                      {p.requiredQuantityForDiscount
                        ? `${p.requiredQuantityForDiscount}+ → -$${p.discountAmount?.toFixed(2)}`
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/40 hover:bg-foreground/5 hover:text-foreground transition-colors"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/40 hover:bg-red-50 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === "orders" && (
        <div className="mt-6">
          <p className="mb-4 text-sm text-foreground/50">{orders.length} orders</p>
          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="rounded-xl border border-foreground/5 bg-background p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-foreground">{order.customerName}</p>
                    <p className="text-sm text-foreground/50">{order.customerPhone}</p>
                    {order.customerAddress && (
                      <p className="text-sm text-foreground/40">{order.customerAddress}</p>
                    )}
                    <p className="mt-1 text-xs text-foreground/40">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">${order.totalAmount.toFixed(2)}</p>
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      className="mt-1 rounded-lg border border-foreground/10 bg-background px-2 py-1 text-xs outline-none"
                    >
                      <option value="PENDING">Pending</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="SHIPPED">Shipped</option>
                      <option value="DELIVERED">Delivered</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteOrder(order.id)}
                  className="mt-3 text-xs text-red-400 hover:text-red-500 transition-colors"
                >
                  Delete Order
                </button>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="py-12 text-center text-foreground/30">No orders yet.</p>
            )}
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === "categories" && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-foreground/50">{categories.length} categories</p>
            <button
              onClick={() => setShowCategoryForm(true)}
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-3 rounded-xl border border-foreground/5 bg-background p-4 shadow-sm">
                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-foreground/5">
                  <Image src={cat.imageUrl} alt={cat.name} fill className="object-cover" sizes="48px" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{cat.name}</p>
                  <p className="text-xs text-foreground/40">{cat._count.products} products</p>
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-foreground/30 hover:bg-red-50 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {tab === "settings" && (
        <div className="mt-6 max-w-lg">
          <form onSubmit={handleSaveSettings} className="space-y-6 rounded-xl border border-foreground/5 bg-background p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground">Store Settings</h3>

            <div>
              <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground/70">
                <Palette className="h-4 w-4" />
                Primary Color
              </label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-foreground/10"
                />
                <input
                  type="text"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className="flex-1 rounded-xl border border-foreground/10 bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium text-foreground/70">
                <Phone className="h-4 w-4" />
                Require WhatsApp Number
              </label>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, isWhatsAppRequired: !settings.isWhatsAppRequired })}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  settings.isWhatsAppRequired ? "bg-primary" : "bg-foreground/15"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.isWhatsAppRequired ? "translate-x-5.5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-600 transition-colors disabled:opacity-50"
            >
              {savingSettings ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save Settings
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Product Form Modal */}
      <AnimatePresence>
        {showProductForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-background p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">
                  {editingProduct ? "Edit Product" : "New Product"}
                </h3>
                <button
                  onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/40 hover:bg-foreground/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Name *</label>
                  <input
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Description</label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    rows={2}
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/60">Price *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/60">Stock *</label>
                    <input
                      type="number"
                      value={productForm.stockQuantity}
                      onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                      className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Image URL</label>
                  <input
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Category *</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    required
                  >
                    <option value="" disabled>Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/60">Discount Qty</label>
                    <input
                      type="number"
                      value={productForm.requiredQuantityForDiscount}
                      onChange={(e) => setProductForm({ ...productForm, requiredQuantityForDiscount: e.target.value })}
                      placeholder="e.g. 3"
                      className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-foreground/60">Discount $</label>
                    <input
                      type="number"
                      step="0.01"
                      value={productForm.discountAmount}
                      onChange={(e) => setProductForm({ ...productForm, discountAmount: e.target.value })}
                      placeholder="e.g. 10.00"
                      className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-600 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {editingProduct ? "Update Product" : "Create Product"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Form Modal */}
      <AnimatePresence>
        {showCategoryForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowCategoryForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-background p-6 shadow-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">New Category</h3>
                <button
                  onClick={() => setShowCategoryForm(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-foreground/40 hover:bg-foreground/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form onSubmit={handleCreateCategory} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Name *</label>
                  <input
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/60">Image URL</label>
                  <input
                    value={catImageUrl}
                    onChange={(e) => setCatImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-foreground/10 bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-600 transition-colors"
                >
                  <Check className="h-4 w-4" />
                  Create Category
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
