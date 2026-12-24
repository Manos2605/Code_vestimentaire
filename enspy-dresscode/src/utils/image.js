// Réduit une photo avant l'envoi : un cliché de téléphone pèse souvent 4 à 10 Mo,
// ce qui est long sur un réseau 3G/4G. 1600 px sur le grand côté suffisent à l'analyse.
const MAX_SIDE = 1600;
const SKIP_UNDER_BYTES = 700 * 1024;
const API_MAX_BYTES = 5 * 1024 * 1024;
const API_TYPES = ["image/jpeg", "image/png", "image/webp"]; // formats acceptés par l'API

// Renvoie une image que l'API acceptera, ou null si le fichier est inutilisable.
export async function prepareImage(file) {
  const accepted = API_TYPES.includes(file.type) && file.size <= API_MAX_BYTES;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    if (accepted && file.size < SKIP_UNDER_BYTES) {
      bitmap.close?.();
      return file;
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (!blob || (accepted && blob.size >= file.size)) return accepted ? file : null;
    return new File([blob], "photo.jpg", { type: "image/jpeg" });
  } catch {
    return null; // fichier abîmé ou format illisible par ce navigateur (ex. HEIC)
  }
}
