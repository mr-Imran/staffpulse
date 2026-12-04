import axios from "axios";

/** Uploads an image file to imgbb and resolves to its hosted URL. */
export async function uploadImage(file) {
  const key = import.meta.env.VITE_IMGBB_KEY;
  if (!key) throw new Error("Image upload isn't configured (VITE_IMGBB_KEY).");
  const form = new FormData();
  form.append("image", file);
  const { data } = await axios.post(`https://api.imgbb.com/1/upload?key=${key}`, form);
  return data.data.display_url;
}
