// SAMPLE DATA — placeholder prices/specs until the API + admin portal are live.

export type Build = {
  slug: string;
  name: string;
  tier: string;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  price: number;
  compareAt?: number;
  fps: { game: string; fps: number }[];
};

export const builds: Build[] = [
  {
    slug: "striker-r5",
    name: "STRIKER",
    tier: "Entry 1080p",
    cpu: "Ryzen 5 5600",
    gpu: "RTX 3060 12GB",
    ram: "16GB DDR4",
    storage: "512GB NVMe",
    price: 165_000,
    compareAt: 180_000,
    fps: [
      { game: "Valorant", fps: 220 },
      { game: "GTA V", fps: 95 },
      { game: "Warzone", fps: 75 },
    ],
  },
  {
    slug: "viper-i5",
    name: "VIPER",
    tier: "High 1080p",
    cpu: "Core i5-14400F",
    gpu: "RTX 5060 8GB",
    ram: "32GB DDR5",
    storage: "1TB NVMe",
    price: 285_000,
    fps: [
      { game: "Valorant", fps: 340 },
      { game: "GTA V", fps: 140 },
      { game: "Warzone", fps: 115 },
    ],
  },
  {
    slug: "titan-r7",
    name: "TITAN",
    tier: "Ultra 1440p",
    cpu: "Ryzen 7 9700X",
    gpu: "RTX 5070 Ti 16GB",
    ram: "32GB DDR5",
    storage: "2TB NVMe",
    price: 620_000,
    compareAt: 650_000,
    fps: [
      { game: "Valorant", fps: 480 },
      { game: "GTA V", fps: 175 },
      { game: "Warzone", fps: 160 },
    ],
  },
  {
    slug: "nova-i9",
    name: "NOVA X",
    tier: "Extreme 4K",
    cpu: "Core Ultra 9 285K",
    gpu: "RTX 5090 32GB",
    ram: "64GB DDR5",
    storage: "4TB NVMe",
    price: 1_450_000,
    fps: [
      { game: "Valorant", fps: 600 },
      { game: "GTA V", fps: 190 },
      { game: "Warzone", fps: 210 },
    ],
  },
];

export type Product = {
  slug: string;
  brand: string;
  name: string;
  category: string;
  specs: string[];
  price: number;
  compareAt?: number;
  inStock: boolean;
};

export const deals: Product[] = [
  { slug: "asus-dual-rtx-5070", brand: "ASUS", name: "Dual GeForce RTX 5070", category: "Graphics Card", specs: ["12GB GDDR7", "2-fan"], price: 330_000, compareAt: 350_000, inStock: true },
  { slug: "ryzen-7-7800x3d", brand: "AMD", name: "Ryzen 7 7800X3D", category: "Processor", specs: ["8 cores", "AM5"], price: 128_000, compareAt: 142_000, inStock: true },
  { slug: "corsair-vengeance-32", brand: "Corsair", name: "Vengeance RGB 32GB", category: "Memory", specs: ["DDR5 6000", "2×16GB"], price: 38_500, compareAt: 44_000, inStock: true },
  { slug: "samsung-990-pro-2tb", brand: "Samsung", name: "990 PRO 2TB", category: "Storage", specs: ["NVMe Gen4", "7450 MB/s"], price: 52_000, compareAt: 58_000, inStock: false },
];

export const categories = [
  { slug: "graphics-cards", name: "Graphics Cards", count: 53, from: 45_000, icon: "gpu" },
  { slug: "processors", name: "Processors", count: 48, from: 18_500, icon: "cpu" },
  { slug: "memory", name: "Memory", count: 31, from: 6_500, icon: "ram" },
  { slug: "storage", name: "Storage", count: 40, from: 7_000, icon: "ssd" },
  { slug: "cases", name: "Cases & Cooling", count: 44, from: 9_500, icon: "case" },
  { slug: "monitors", name: "Monitors", count: 36, from: 27_500, icon: "monitor" },
] as const;

export const brands = ["NVIDIA", "AMD", "INTEL", "ASUS ROG", "MSI", "GIGABYTE", "CORSAIR", "NZXT", "SAMSUNG", "LIAN LI"];

export const faqs = [
  { q: "Are all products original?", a: "Yes. Every part is 100% original and comes with the brand or local distributor warranty shown on its page." },
  { q: "Do you offer Cash on Delivery?", a: "Yes, COD is available all over Pakistan. For very large orders we may ask for a partial advance by bank transfer — we confirm on call or WhatsApp first." },
  { q: "How long does delivery take?", a: "Peshawar: same or next day. Major cities (Lahore, Islamabad, Karachi): 2–4 working days. Rest of Pakistan: 3–6 working days." },
  { q: "Do you test custom builds before delivery?", a: "Every build is assembled, cable-managed and stress-tested before it is packed. You get a video of your PC running before dispatch." },
  { q: "What warranty do I get on a custom PC?", a: "Each part carries its own brand warranty, plus our workmanship support on the build itself." },
];
