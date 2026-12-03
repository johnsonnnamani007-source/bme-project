"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { updateShopProductImage } from "../actions/shop";
import { SHOP_PRODUCT_IMAGE_BUCKET } from "../../lib/shop-products";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type ShopImageUploadProps = {
  productId: string;
  imageUrl: string | null;
};

export default function ShopImageUpload({ productId, imageUrl }: ShopImageUploadProps) {
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setCurrentImageUrl(imageUrl);
  }, [imageUrl]);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const extension = Object.entries(imageTypes).find(([mime]) => mime === file.type)?.[1];
    if (!extension || file.size > 5 * 1024 * 1024) {
      setMessage("Use a JPG, PNG, or WebP image up to 5 MB.");
      input.value = "";
      return;
    }

    setUploading(true);
    setMessage("");
    const imagePath = `products/${productId}/${crypto.randomUUID()}.${extension}`;

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: uploadError } = await supabase.storage
        .from(SHOP_PRODUCT_IMAGE_BUCKET)
        .upload(imagePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        console.error("Shop product image upload failed", {
          message: uploadError.message,
          statusCode: uploadError.statusCode,
        });
        setMessage("The image could not be uploaded. Check your admin access and try again.");
        return;
      }

      const result = await updateShopProductImage(productId, imagePath);
      if (!result.ok) {
        const { error: cleanupError } = await supabase.storage
          .from(SHOP_PRODUCT_IMAGE_BUCKET)
          .remove([imagePath]);
        if (cleanupError) {
          console.error("Unattached shop product image could not be removed", {
            message: cleanupError.message,
            statusCode: cleanupError.statusCode,
          });
        }
        setMessage(result.message ?? "The image could not be saved.");
        return;
      }

      const { data: publicUrl } = supabase.storage
        .from(SHOP_PRODUCT_IMAGE_BUCKET)
        .getPublicUrl(imagePath);
      setCurrentImageUrl(publicUrl.publicUrl);
      setMessage(result.message ?? "Image updated.");
    } catch (error) {
      console.error("Shop product image upload failed", error);
      setMessage("The image could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="admin-image-control">
      {currentImageUrl
        ? <img className="admin-product-image" src={currentImageUrl} alt="Current product" />
        : <p className="admin-image-empty">No product photo uploaded.</p>}
      <label className="admin-upload-label">
        {uploading ? "Uploading image…" : "Upload product image"}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={handleUpload}
          aria-label="Upload product image"
        />
      </label>
      {message && <p className="admin-inline-status" role="status">{message}</p>}
    </div>
  );
}
