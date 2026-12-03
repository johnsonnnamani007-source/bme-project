"use server";

import { redirect } from "next/navigation";
import { requireShopAdmin } from "../../lib/supabase/admin";
import { isSiteContent } from "../../lib/site-content";

export async function saveSiteContent(formData: FormData) {
  const serializedContent = String(formData.get("contentJson") ?? "");
  if (!serializedContent || serializedContent.length > 100_000) {
    redirect("/admin/content?error=invalid");
  }

  let content: unknown;
  try {
    content = JSON.parse(serializedContent);
  } catch {
    redirect("/admin/content?error=invalid");
  }
  if (!isSiteContent(content)) redirect("/admin/content?error=invalid");

  const { supabase } = await requireShopAdmin({ writable: true });
  const { error } = await supabase.from("site_content").upsert({
    id: "public",
    content,
    updated_at: new Date().toISOString(),
  });

  if (error?.code === "42P01" || error?.code === "PGRST205") {
    redirect("/admin/content?setup=required");
  }
  if (error) throw new Error(`Unable to save site content: ${error.message}`);

  redirect("/admin/content?saved=1");
}
