export const SHOP_PRODUCT_IMAGE_BUCKET = "bme-products";

export const SHOP_PRODUCT_LOCAL_IMAGES: Record<string, string> = {
  "bme-shorts": "/images/apparel/shorts/black-front.jpg",
  "bme-hoodie": "/images/apparel/hoodies/black-logo-front.jpg",
};

export type ShopProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price_ngn: number;
  image_path: string | null;
  active: boolean;
  sort_order: number;
  updated_at: string;
};

export type ShopProductView = ShopProduct & {
  imageUrl: string | null;
};

export const starterShopProducts: ShopProductView[] = [
  {
    id: "starter-bme-shorts",
    slug: "bme-shorts",
    name: "BME Shorts",
    description: "",
    price_ngn: 10000,
    image_path: null,
    active: true,
    sort_order: 10,
    updated_at: "",
    imageUrl: SHOP_PRODUCT_LOCAL_IMAGES["bme-shorts"],
  },
  {
    id: "starter-bme-hoodie",
    slug: "bme-hoodie",
    name: "BME Hoodie",
    description: "",
    price_ngn: 20000,
    image_path: null,
    active: true,
    sort_order: 20,
    updated_at: "",
    imageUrl: SHOP_PRODUCT_LOCAL_IMAGES["bme-hoodie"],
  },
  {
    id: "starter-bme-polo-shirt",
    slug: "bme-polo-shirt",
    name: "BME Polo Shirt",
    description: "",
    price_ngn: 15000,
    image_path: null,
    active: true,
    sort_order: 30,
    updated_at: "",
    imageUrl: null,
  },
  {
    id: "starter-creatine",
    slug: "creatine",
    name: "Creatine",
    description: "",
    price_ngn: 50000,
    image_path: null,
    active: true,
    sort_order: 40,
    updated_at: "",
    imageUrl: null,
  },
];
