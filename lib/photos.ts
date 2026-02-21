import { supabase } from "./supabase";

export async function uploadClockInPhoto(
  userId: string,
  file: File,
): Promise<string | null> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("clock-in-photos")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (error) {
    console.error("Photo upload error:", error);
    return null;
  }

  const { data } = supabase.storage
    .from("clock-in-photos")
    .getPublicUrl(path);

  return data.publicUrl;
}

export function compressImage(file: File, maxWidth = 1200): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          resolve(new File([blob!], file.name, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.8,
      );
    };
    img.src = URL.createObjectURL(file);
  });
}
