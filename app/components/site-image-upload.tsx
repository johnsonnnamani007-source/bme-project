"use client";

import { useState, type ChangeEvent } from "react";
import { createSupabaseBrowserClient } from "../../lib/supabase/client";

const imageTypes = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default function SiteImageUpload({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const extension = Object.entries(imageTypes).find(([mime]) => mime === file.type)?.[1];
    if (!extension || file.size > 10 * 1024 * 1024) {
      setMessage("Choose a JPG, PNG, or WebP image smaller than 10 MB.");
      input.value = "";
      return;
    }

    setUploading(true);
    setMessage("");
    try {
      const supabase = createSupabaseBrowserClient();
      const imagePath = `website/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from("bme-site-assets")
        .upload(imagePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (error) {
        console.error("Website image upload failed", {
          message: error.message,
          statusCode: error.statusCode,
        });
        setMessage("The image could not be uploaded. Check your admin access and try again.");
        return;
      }

      const { data } = supabase.storage.from("bme-site-assets").getPublicUrl(imagePath);
      onChange(data.publicUrl);
      setMessage("Image uploaded. Save and publish the page to use it.");
    } catch (error) {
      console.error("Website image upload failed", error);
      setMessage("The image could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="site-image-upload">
      {value && <img src={value} alt="Selected website image preview" />}
      <label className="site-image-upload-label">
        {uploading ? "Uploading image…" : "Upload an image"}
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={handleUpload} />
      </label>
      {message && <p className="admin-inline-status" role="status">{message}</p>}
    </div>
  );
}
