import { CAN_WRITE_FILES } from './content';
import { PHOTO_BUCKET, supabase } from './supabase';

/** downscale large phone photos so the site stays fast (keeps GIFs untouched to preserve animation) */
async function downscale(file: File, maxSide: number, quality: number): Promise<Blob> {
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode failed'))), 'image/jpeg', quality));
}

const toDataURL = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

/** returns a value for Photo.src: a Supabase public URL (cloud), "photos/x.jpg" (dev files), or an embedded data: URL (browser draft) */
export async function uploadPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file');
  if (supabase) {
    const blob = await downscale(file, 1800, 0.86);
    const ext = blob === file ? (file.name.split('.').pop() ?? 'jpg').toLowerCase() : 'jpg';
    const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, {
      contentType: blob.type || file.type,
      cacheControl: '31536000',
    });
    if (error) throw new Error(/row-level security|403|Unauthorized/i.test(error.message) ? 'Not allowed — log in with an admin account.' : error.message);
    return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  if (CAN_WRITE_FILES) {
    const blob = await downscale(file, 1800, 0.86);
    const ext = blob === file ? file.name.split('.').pop() : 'jpg';
    const base = file.name.replace(/\.[^.]+$/, '');
    const res = await fetch(`/__admin/upload?name=${encodeURIComponent(`${base}.${ext}`)}`, { method: 'POST', body: blob, headers: { 'X-Birthday-Admin': '1' } });
    if (!res.ok) throw new Error(await res.text());
    return (await res.json()).src as string;
  }
  return toDataURL(await downscale(file, 1000, 0.8));
}
