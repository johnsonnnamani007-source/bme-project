"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SHOP_PRODUCT_IMAGE_BUCKET } from "../../lib/shop-products";
import { requireShopAdmin } from "../../lib/supabase/admin";

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function saveShopProduct(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceNgn = Number(formData.get("priceNgn"));
  const sortOrder = Number(formData.get("sortOrder"));
  const active = formData.get("active") === "on";
  const slug = id ? String(formData.get("slug") ?? "") : makeSlug(name);

  if (
    (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))
    || !name
    || name.length > 100
    || description.length > 1000
    || !Number.isSafeInteger(priceNgn)
    || priceNgn < 1
    || priceNgn > 2147483647
    || !Number.isSafeInteger(sortOrder)
    || sortOrder < 0
    || sortOrder > 2147483647
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    redirect("/admin/shop?error=invalid");
  }

  const { supabase } = await requireShopAdmin({ writable: true });
  const product = {
    slug,
    name,
    description,
    price_ngn: priceNgn,
    sort_order: sortOrder,
    active,
    updated_at: new Date().toISOString(),
  };

  const result = id
    ? await supabase.from("shop_products").update(product).eq("id", id).select("id").maybeSingle()
    : await supabase.from("shop_products").insert(product).select("id").maybeSingle();

  if (result.error || !result.data) {
    console.error("Shop product save failed", {
      code: result.error?.code,
      message: result.error?.message,
    });
    redirect("/admin/shop?error=save");
  }

  revalidatePath("/shop");
  revalidatePath("/admin/shop");
  redirect("/admin/shop?saved=1");
}

export async function updateShopProductImage(
  productId: string,
  imagePath: string,
): Promise<{ ok: boolean; message?: string }> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
    return { ok: false, message: "That product could not be found." };
  }
  const pathPattern = new RegExp(
    `^products/${productId}/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(?:jpg|png|webp)$`,
    "i",
  );
  if (!pathPattern.test(imagePath)) {
    return { ok: false, message: "Choose a JPG, PNG, or WebP product image." };
  }

  const { supabase } = await requireShopAdmin({ writable: true });
  const { data: existingProduct, error: readError } = await supabase
    .from("shop_products")
    .select("image_path")
    .eq("id", productId)
    .maybeSingle();

  if (readError || !existingProduct) {
    console.error("Shop product image lookup failed", {
      code: readError?.code,
      message: readError?.message,
    });
    return { ok: false, message: "Could not find that product. Refresh the page and try again." };
  }

  const { error } = await supabase
    .from("shop_products")
    .update({ image_path: imagePath, updated_at: new Date().toISOString() })
    .eq("id", productId);

  if (error) {
    console.error("Shop product image update failed", {
      code: error.code,
      message: error.message,
    });
    return { ok: false, message: "The image uploaded, but it could not be attached to the product." };
  }

  let cleanupWarning = false;
  if (existingProduct.image_path && existingProduct.image_path !== imagePath) {
    const { error: cleanupError } = await supabase.storage
      .from(SHOP_PRODUCT_IMAGE_BUCKET)
      .remove([existingProduct.image_path]);
    if (cleanupError) {
      cleanupWarning = true;
      console.error("Replaced shop image could not be removed", {
        statusCode: cleanupError.statusCode,
        message: cleanupError.message,
      });
    }
  }

  revalidatePath("/shop");
  revalidatePath("/admin/shop");
  return {
    ok: true,
    message: cleanupWarning ? "Image updated. The previous image could not be removed." : "Image updated.",
  };
}
