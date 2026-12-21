export function photoError(file: Pick<File, "type" | "size">) {
  if (!file.size || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Choose a JPEG, PNG or WebP image.";
  }
  if (file.size > 5 * 1024 * 1024) return "Choose an image up to 5 MB.";
}
