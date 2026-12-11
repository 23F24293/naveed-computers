import express from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import { evaluateBuildCompatibility, type OrderStatus, type Product } from "@naveed/shared";
import { flushDb, getDb, initDb, logActivity, saveDb } from "./store";
import { requireAdmin, signToken, type AuthedRequest } from "./auth";

/** Products with this many units or fewer are "running low" (matches the admin UI). */
const LOW_STOCK_THRESHOLD = 5;

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));

/* ---------------- Public endpoints ---------------- */

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "naveed-computers-api", timestamp: new Date().toISOString() });
});

app.get("/storefront", (_req, res) => {
  const db = getDb();
  const published = db.products.filter((p) => p.status !== "DRAFT");
  const categories = db.categories.map((c) => {
    const items = published.filter((p) => p.category === c.slug);
    return {
      ...c,
      count: items.length,
      from: items.length ? Math.min(...items.map((i) => i.price)) : 0,
    };
  });
  res.json({
    categories,
    brands: db.brands,
    products: published,
    builds: db.builds,
    bundles: db.bundles.filter((b) => b.active),
    discounts: db.discounts.filter((d) => d.active),
    coupons: db.coupons.filter((c) => c.active),
    reviews: db.reviews.filter((r) => r.status === "APPROVED"),
    cities: db.cities.filter((c) => c.active),
    homepage: db.homepage,
    policies: db.policies,
    settings: db.settings,
  });
});

app.get("/products", (req, res) => {
  const db = getDb();
  let list = db.products.filter((p) => p.status !== "DRAFT");
  const { category, brand, q, inStock, onSale, condition, minPrice, maxPrice, sort } = req.query;
  if (category && typeof category === "string" && category !== "all") {
    list = list.filter((p) => p.category === category);
  }
  if (brand && typeof brand === "string") {
    list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }
  if (condition && typeof condition === "string" && condition !== "ALL") {
    list = list.filter((p) => p.condition === condition);
  }
  if (inStock === "true") list = list.filter((p) => p.stock > 0);
  if (onSale === "true") list = list.filter((p) => (p.compareAt && p.compareAt > p.price) || p.onSale);
  if (minPrice) list = list.filter((p) => p.price >= Number(minPrice));
  if (maxPrice) list = list.filter((p) => p.price <= Number(maxPrice));
  if (q && typeof q === "string") {
    const term = q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.highlights.some((h) => h.toLowerCase().includes(term))
    );
  }
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  res.json({ items: list, total: list.length });
});

app.get("/products/:slug", (req, res) => {
  const db = getDb();
  const product = db.products.find((p) => p.slug === req.params.slug && p.status !== "DRAFT");
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const reviews = db.reviews.filter((r) => r.target === product.slug && r.status === "APPROVED");
  const related = db.products.filter((p) => p.category === product.category && p.slug !== product.slug && p.status !== "DRAFT").slice(0, 4);
  res.json({ product, reviews, related });
});

app.get("/builds", (_req, res) => {
  res.json({ items: getDb().builds });
});

app.get("/builds/:slug", (req, res) => {
  const db = getDb();
  const build = db.builds.find((b) => b.slug === req.params.slug);
  if (!build) {
    res.status(404).json({ error: "Build not found" });
    return;
  }
  const reviews = db.reviews.filter((r) => r.target === build.slug && r.status === "APPROVED");
  res.json({ build, reviews });
});

app.post("/builder/check-compatibility", (req, res) => {
  const db = getDb();
  const slugs = req.body as Record<string, string | undefined>;
  const find = (slug?: string) => (slug ? db.products.find((p) => p.slug === slug) : undefined);
  const result = evaluateBuildCompatibility({
    cpu: find(slugs.cpu),
    motherboard: find(slugs.motherboard),
    gpu: find(slugs.gpu),
    ram: find(slugs.ram),
    storage: find(slugs.storage),
    psu: find(slugs.psu),
    pcCase: find(slugs.pcCase),
    cooler: find(slugs.cooler),
    monitor: find(slugs.monitor),
  });
  res.json(result);
});

app.post("/coupons/apply", (req, res) => {
  const schema = z.object({ code: z.string().min(1), subtotal: z.number().nonnegative() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid coupon payload" });
    return;
  }
  const db = getDb();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === parsed.data.code.trim().toUpperCase() && c.active);
  if (!coupon) {
    res.status(404).json({ error: "Coupon not found or inactive" });
    return;
  }
  if (parsed.data.subtotal < coupon.minOrder) {
    res.status(400).json({ error: `Minimum order Rs ${coupon.minOrder.toLocaleString("en-PK")} required` });
    return;
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    res.status(400).json({ error: "Coupon usage limit reached" });
    return;
  }
  const discount = coupon.type === "PERCENT" ? Math.round((parsed.data.subtotal * coupon.value) / 100) : coupon.value;
  res.json({ valid: true, coupon, discount });
});

app.post("/orders", (req, res) => {
  const schema = z.object({
    customerName: z.string().min(2),
    phone: z.string().min(7),
    email: z.string().optional(),
    city: z.string().min(2),
    address: z.string().min(5),
    paymentMethod: z.enum(["COD", "BANK_TRANSFER", "JAZZCASH"]).default("COD"),
    couponCode: z.string().optional(),
    notes: z.string().optional(),
    items: z
      .array(
        z.object({
          itemType: z.enum(["product", "build", "custom-build"]),
          itemSlug: z.string(),
          title: z.string(),
          price: z.number().int().positive(),
          qty: z.number().int().positive(),
        })
      )
      .min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check your order details", issues: parsed.error.issues });
    return;
  }

  const db = getDb();
  const d = parsed.data;
  const subtotal = d.items.reduce((s, i) => s + i.price * i.qty, 0);
  const cityMatch = db.cities.find((c) => c.city.toLowerCase() === d.city.toLowerCase());
  const freeThreshold = db.settings.freeDeliveryThreshold;
  const deliveryFee = subtotal >= freeThreshold ? 0 : cityMatch ? cityMatch.fee : 3000;

  let discount = 0;
  if (d.couponCode) {
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === d.couponCode!.toUpperCase() && c.active);
    if (coupon && subtotal >= coupon.minOrder && coupon.usedCount < coupon.usageLimit) {
      discount = coupon.type === "PERCENT" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
      coupon.usedCount += 1;
    }
  }

  const orderNum = `NC-${1043 + db.orders.length}`;
  const now = new Date().toISOString();
  const order = {
    id: `ord-${Date.now()}`,
    orderNumber: orderNum,
    customerName: d.customerName,
    phone: d.phone,
    email: d.email,
    city: d.city,
    address: d.address,
    paymentMethod: d.paymentMethod,
    codVerified: false,
    courier: d.city.toLowerCase().includes("peshawar") || d.city.toLowerCase().includes("nowshera") ? "Rider Dispatch" : "TCS",
    couponCode: d.couponCode,
    subtotal,
    deliveryFee,
    discount,
    total: Math.max(0, subtotal + deliveryFee - discount),
    status: "NEW" as OrderStatus,
    notes: d.notes,
    items: d.items,
    createdAt: now,
    updatedAt: now,
  };

  // Decrement stock for ordered products
  for (const item of d.items) {
    if (item.itemType === "product") {
      const prod = db.products.find((p) => p.slug === item.itemSlug);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.qty);
        if (prod.stock === 0) prod.status = "OUT_OF_STOCK";
      }
    }
  }

  db.orders.unshift(order);

  const existingCustomer = db.customers.find((c) => c.phone === d.phone);
  if (existingCustomer) {
    existingCustomer.ordersCount += 1;
    existingCustomer.totalSpent += order.total;
    existingCustomer.lastOrderAt = now.slice(0, 10);
  } else {
    db.customers.unshift({
      id: `cus-${Date.now()}`,
      name: d.customerName,
      phone: d.phone,
      email: d.email,
      city: d.city,
      ordersCount: 1,
      totalSpent: order.total,
      lastOrderAt: now.slice(0, 10),
    });
  }

  saveDb(db);
  res.status(201).json({ order });
});

app.get("/orders/track", (req, res) => {
  const { orderNumber, phone } = req.query;
  if (!orderNumber || typeof orderNumber !== "string") {
    res.status(400).json({ error: "Order number is required" });
    return;
  }
  const db = getDb();
  const order = db.orders.find((o) => {
    const matchNum = o.orderNumber.toUpperCase() === orderNumber.trim().toUpperCase();
    if (!phone || typeof phone !== "string" || !phone.trim()) return matchNum;
    const clean = (v: string) => v.replace(/\D/g, "");
    return matchNum && clean(o.phone).endsWith(clean(phone).slice(-7));
  });
  if (!order) {
    res.status(404).json({ error: "No matching order found. Check your Order ID and phone." });
    return;
  }
  res.json({ order });
});

app.post("/reviews", (req, res) => {
  const schema = z.object({
    target: z.string(),
    targetName: z.string(),
    author: z.string().min(2),
    city: z.string().min(2),
    rating: z.number().int().min(1).max(5),
    comment: z.string().min(5),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid review submission" });
    return;
  }
  const db = getDb();
  const rev = {
    id: `rev-${Date.now()}`,
    ...parsed.data,
    verified: false,
    status: "PENDING" as const,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  db.reviews.unshift(rev);
  saveDb(db);
  res.status(201).json({ review: rev });
});

/* ---------------- Admin Auth ---------------- */

app.post("/admin/auth/login", (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(4) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Valid email and password required" });
    return;
  }
  const db = getDb();
  const user = db.staff.find((s) => s.email.toLowerCase() === parsed.data.email.toLowerCase() && s.active);
  if (!user || parsed.data.password !== "naveed2026") {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  user.lastLogin = new Date().toISOString().replace("T", " ").slice(0, 16);
  saveDb(db);
  const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

/* ---------------- Admin Portal Endpoints ---------------- */

app.get("/admin/dashboard", requireAdmin(), (_req, res) => {
  const db = getDb();
  const revenueTotal = db.orders.filter((o) => o.status !== "RETURNED").reduce((s, o) => s + o.total, 0);
  const pendingCod = db.orders.filter((o) => o.paymentMethod === "COD" && !o.codVerified).length;
  // Hidden (DRAFT) products aren't for sale, so they don't need stock reminders.
  const lowStock = db.products.filter((p) => p.status !== "DRAFT" && p.stock <= LOW_STOCK_THRESHOLD);
  res.json({
    metrics: {
      revenueTotal,
      ordersCount: db.orders.length,
      pendingCod,
      lowStockCount: lowStock.length,
      activeProducts: db.products.filter((p) => p.status === "PUBLISHED").length,
      pendingReviews: db.reviews.filter((r) => r.status === "PENDING").length,
    },
    lowStock,
    recentOrders: db.orders.slice(0, 6),
    topProducts: db.products.slice(0, 5),
    logs: db.activityLogs.slice(0, 8),
  });
});

app.get("/admin/products", requireAdmin(), (_req, res) => {
  res.json({ items: getDb().products });
});

// Lightweight counts for the admin's stock badge and reminder banner.
app.get("/admin/stock-summary", requireAdmin(), (_req, res) => {
  const forSale = getDb().products.filter((p) => p.status !== "DRAFT");
  res.json({
    threshold: LOW_STOCK_THRESHOLD,
    outOfStock: forSale.filter((p) => p.stock <= 0).length,
    lowStock: forSale.filter((p) => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD).length,
  });
});

// Set the same stock quantity on many products (e.g. after a stock count).
app.post("/admin/products/bulk-stock", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const { ids, stock } = (req.body ?? {}) as { ids?: unknown; stock?: unknown };
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string") || typeof stock !== "number" || !Number.isInteger(stock) || stock < 0) {
    res.status(400).json({ error: "ids (string[]) and a whole-number stock of 0 or more are required" });
    return;
  }
  const db = getDb();
  const wanted = new Set(ids as string[]);
  let changed = 0;
  for (const p of db.products) {
    if (!wanted.has(p.id)) continue;
    p.stock = stock;
    // Drafts stay hidden; for-sale products follow their stock.
    if (p.status !== "DRAFT") p.status = stock > 0 ? "PUBLISHED" : "OUT_OF_STOCK";
    changed++;
  }
  saveDb(db);
  logActivity(req.user!.name, "PRODUCT_BULK_STOCK", `${changed} products`, `Set stock to ${stock}`);
  res.json({ changed, items: db.products });
});

app.post("/admin/products/bulk-delete", requireAdmin(["OWNER"]), (req: AuthedRequest, res) => {
  const { ids } = (req.body ?? {}) as { ids?: unknown };
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string")) {
    res.status(400).json({ error: "ids (string[]) is required" });
    return;
  }
  const db = getDb();
  const wanted = new Set(ids as string[]);
  const before = db.products.length;
  db.products = db.products.filter((p) => !wanted.has(p.id));
  const removed = before - db.products.length;
  saveDb(db);
  logActivity(req.user!.name, "PRODUCT_BULK_DELETE", `${removed} products`, "Removed from catalog");
  res.json({ removed, items: db.products });
});

app.post("/admin/products", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const body = req.body as Partial<Product>;
  if (!body.name || !body.category || typeof body.price !== "number") {
    res.status(400).json({ error: "Name, category, and numeric price are required" });
    return;
  }
  const slug =
    body.slug ||
    body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const product: Product = {
    id: `prd-${Date.now()}`,
    slug,
    sku: body.sku || `NC-${Date.now().toString().slice(-5)}`,
    name: body.name,
    brand: body.brand || "ASUS ROG",
    category: body.category,
    price: Math.round(body.price),
    compareAt: body.compareAt ? Math.round(body.compareAt) : undefined,
    stock: Number(body.stock ?? 0),
    condition: body.condition || "NEW",
    status: body.status || (Number(body.stock ?? 0) > 0 ? "PUBLISHED" : "OUT_OF_STOCK"),
    warranty: body.warranty || "1 Year Official Warranty",
    highlights: body.highlights || [],
    specs: body.specs || {},
    description: body.description || "",
    images: Array.isArray(body.images) ? body.images.filter((s): s is string => typeof s === "string") : [],
    rating: 5.0,
    reviewCount: 0,
    featured: Boolean(body.featured),
    onSale: Boolean(body.compareAt && body.compareAt > body.price),
  };
  db.products.unshift(product);
  logActivity(req.user!.name, "PRODUCT_CREATE", product.name, `Added at Rs ${product.price.toLocaleString("en-PK")}`);
  saveDb(db);
  res.status(201).json({ product });
});

// Bulk status change (e.g. publish many imported DRAFT products at once).
// Must be registered before "/admin/products/:id" style routes that could shadow it.
app.post("/admin/products/bulk-status", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const { ids, status } = (req.body ?? {}) as { ids?: unknown; status?: unknown };
  const allowed = ["PUBLISHED", "DRAFT", "OUT_OF_STOCK"] as const;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string") || !allowed.includes(status as (typeof allowed)[number])) {
    res.status(400).json({ error: "ids (string[]) and status (PUBLISHED | DRAFT | OUT_OF_STOCK) are required" });
    return;
  }
  const db = getDb();
  const wanted = new Set(ids as string[]);
  let changed = 0;
  for (const p of db.products) {
    if (wanted.has(p.id) && p.status !== status) {
      p.status = status as Product["status"];
      changed++;
    }
  }
  saveDb(db);
  logActivity(req.user!.name, "PRODUCT_BULK_STATUS", `${changed} products`, `Set status ${status}`);
  res.json({ changed, items: db.products });
});

app.put("/admin/products/:id", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id || p.slug === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  const prev = db.products[idx];
  const updated = { ...prev, ...req.body, id: prev.id };
  db.products[idx] = updated;
  logActivity(req.user!.name, "PRODUCT_UPDATE", updated.name, `Price Rs ${updated.price.toLocaleString("en-PK")} · Stock ${updated.stock}`);
  saveDb(db);
  res.json({ product: updated });
});

app.delete("/admin/products/:id", requireAdmin(["OWNER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const target = db.products.find((p) => p.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  db.products = db.products.filter((p) => p.id !== req.params.id);
  logActivity(req.user!.name, "PRODUCT_DELETE", target.name, "Removed from catalog");
  saveDb(db);
  res.json({ ok: true });
});

app.get("/admin/categories", requireAdmin(), (_req, res) => {
  const db = getDb();
  res.json({ categories: db.categories, brands: db.brands });
});

app.post("/admin/categories", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const { name, slug, slotLabel, description } = req.body;
  if (!name || !slug) {
    res.status(400).json({ error: "Name and slug required" });
    return;
  }
  db.categories.push({ name, slug, slotLabel: slotLabel || "SLOT", description: description || "" });
  logActivity(req.user!.name, "CATEGORY_CREATE", name, `Slug /${slug}`);
  saveDb(db);
  res.status(201).json({ categories: db.categories });
});

app.post("/admin/brands", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const { name, country } = req.body;
  if (!name) {
    res.status(400).json({ error: "Brand name required" });
    return;
  }
  db.brands.push({ slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: name.toUpperCase(), country: country || "Global", featured: true });
  logActivity(req.user!.name, "BRAND_CREATE", name, "Added brand");
  saveDb(db);
  res.status(201).json({ brands: db.brands });
});

app.get("/admin/builds", requireAdmin(), (_req, res) => res.json({ items: getDb().builds }));

app.post("/admin/builds", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const b = req.body;
  const build = {
    id: `bld-${Date.now()}`,
    slug: b.slug || b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: b.name,
    tier: b.tier || "Custom Tier",
    tagline: b.tagline || "",
    price: Number(b.price),
    compareAt: b.compareAt ? Number(b.compareAt) : undefined,
    cpu: b.cpu,
    gpu: b.gpu,
    ram: b.ram,
    storage: b.storage,
    motherboard: b.motherboard,
    psu: b.psu,
    pcCase: b.pcCase,
    cooler: b.cooler,
    inStock: b.inStock ?? true,
    featured: b.featured ?? true,
    warranty: b.warranty || "1 Year Build + Official Part Warranties",
    fps: b.fps || [
      { game: "Valorant", fps1080p: 300, fps1440p: 240, fps4k: 140 },
      { game: "GTA V", fps1080p: 140, fps1440p: 110, fps4k: 68 },
      { game: "Warzone", fps1080p: 120, fps1440p: 90, fps4k: 55 },
    ],
  };
  db.builds.unshift(build);
  logActivity(req.user!.name, "BUILD_CREATE", build.name, `Published build at Rs ${build.price.toLocaleString("en-PK")}`);
  saveDb(db);
  res.status(201).json({ build });
});

app.put("/admin/builds/:id", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.builds.findIndex((b) => b.id === req.params.id || b.slug === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Build not found" });
    return;
  }
  db.builds[idx] = { ...db.builds[idx], ...req.body, id: db.builds[idx].id };
  logActivity(req.user!.name, "BUILD_UPDATE", db.builds[idx].name, "Updated prebuilt configuration");
  saveDb(db);
  res.json({ build: db.builds[idx] });
});

app.get("/admin/discounts", requireAdmin(), (_req, res) => res.json({ items: getDb().discounts }));
app.post("/admin/discounts", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const rule = { id: `dsc-${Date.now()}`, ...req.body, active: req.body.active ?? true };
  db.discounts.unshift(rule);
  logActivity(req.user!.name, "DISCOUNT_CREATE", rule.title, `${rule.value}${rule.type === "PERCENT" ? "%" : " PKR"} off`);
  saveDb(db);
  res.status(201).json({ discount: rule });
});
app.put("/admin/discounts/:id", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.discounts.findIndex((d) => d.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  db.discounts[idx] = { ...db.discounts[idx], ...req.body };
  saveDb(db);
  res.json({ discount: db.discounts[idx] });
});

app.get("/admin/coupons", requireAdmin(), (_req, res) => res.json({ items: getDb().coupons }));
app.post("/admin/coupons", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const coupon = { id: `cpn-${Date.now()}`, usedCount: 0, active: true, ...req.body, code: String(req.body.code).toUpperCase() };
  db.coupons.unshift(coupon);
  logActivity(req.user!.name, "COUPON_CREATE", coupon.code, `Created coupon`);
  saveDb(db);
  res.status(201).json({ coupon });
});

app.get("/admin/bundles", requireAdmin(), (_req, res) => res.json({ items: getDb().bundles }));
app.post("/admin/bundles", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const bundle = {
    id: `bnd-${Date.now()}`,
    slug: String(req.body.title).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    active: true,
    ...req.body,
  };
  db.bundles.unshift(bundle);
  logActivity(req.user!.name, "BUNDLE_CREATE", bundle.title, `Bundle Rs ${bundle.bundlePrice}`);
  saveDb(db);
  res.status(201).json({ bundle });
});

app.get("/admin/orders", requireAdmin(), (_req, res) => res.json({ items: getDb().orders }));
app.get("/admin/orders/:id", requireAdmin(), (req, res) => {
  const order = getDb().orders.find((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  res.json({ order });
});
app.put("/admin/orders/:id", requireAdmin(), (req: AuthedRequest, res) => {
  const db = getDb();
  const idx = db.orders.findIndex((o) => o.id === req.params.id || o.orderNumber === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  const prev = db.orders[idx];
  const updated = { ...prev, ...req.body, updatedAt: new Date().toISOString() };
  db.orders[idx] = updated;
  logActivity(req.user!.name, "ORDER_UPDATE", updated.orderNumber, `Status: ${updated.status}${updated.trackingNumber ? ` · Tracking ${updated.trackingNumber}` : ""}`);
  saveDb(db);
  res.json({ order: updated });
});

app.get("/admin/customers", requireAdmin(), (_req, res) => res.json({ items: getDb().customers }));

app.get("/admin/reviews", requireAdmin(), (_req, res) => res.json({ items: getDb().reviews }));
app.put("/admin/reviews/:id", requireAdmin(), (req: AuthedRequest, res) => {
  const db = getDb();
  const rev = db.reviews.find((r) => r.id === req.params.id);
  if (!rev) {
    res.status(404).json({ error: "Review not found" });
    return;
  }
  rev.status = req.body.status;
  logActivity(req.user!.name, "REVIEW_MODERATION", rev.targetName, `Marked ${rev.status}`);
  saveDb(db);
  res.json({ review: rev });
});

app.get("/admin/homepage", requireAdmin(), (_req, res) => res.json({ homepage: getDb().homepage }));
app.put("/admin/homepage", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  db.homepage = { ...db.homepage, ...req.body };
  logActivity(req.user!.name, "HOMEPAGE_UPDATE", "Storefront Home", "Updated hero / stats / reels / FAQs");
  saveDb(db);
  res.json({ homepage: db.homepage });
});

app.get("/admin/policies", requireAdmin(), (_req, res) => res.json({ policies: getDb().policies }));
app.put("/admin/policies", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  db.policies = { ...db.policies, ...req.body };
  logActivity(req.user!.name, "POLICIES_UPDATE", "Info Pages", "Updated branches & policies");
  saveDb(db);
  res.json({ policies: db.policies });
});

app.get("/admin/cities", requireAdmin(), (_req, res) => res.json({ items: getDb().cities }));
app.put("/admin/cities", requireAdmin(["OWNER", "MANAGER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  db.cities = req.body.cities;
  logActivity(req.user!.name, "DELIVERY_UPDATE", "Shipping Matrix", "Updated delivery fees and COD limits");
  saveDb(db);
  res.json({ items: db.cities });
});

app.get("/admin/staff", requireAdmin(["OWNER", "MANAGER"]), (_req, res) => res.json({ items: getDb().staff }));
app.post("/admin/staff", requireAdmin(["OWNER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  const user = {
    id: `stf-${Date.now()}`,
    name: req.body.name,
    email: req.body.email,
    role: req.body.role || "STAFF",
    active: true,
    lastLogin: "Never",
  };
  db.staff.push(user);
  logActivity(req.user!.name, "STAFF_CREATE", user.name, `Added ${user.role}`);
  saveDb(db);
  res.status(201).json({ user });
});

app.get("/admin/settings", requireAdmin(), (_req, res) => res.json({ settings: getDb().settings, logs: getDb().activityLogs }));
app.put("/admin/settings", requireAdmin(["OWNER"]), (req: AuthedRequest, res) => {
  const db = getDb();
  db.settings = { ...db.settings, ...req.body };
  logActivity(req.user!.name, "SETTINGS_UPDATE", "Global Store Settings", "Updated store configuration");
  saveDb(db);
  res.json({ settings: db.settings });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Naveed Computers API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Could not load the store database:", err);
    process.exit(1);
  });

// Finish queued database writes before exiting.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    flushDb().finally(() => process.exit(0));
  });
}
