import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from './supabase';

/* ─── helpers ────────────────────────────────────────────────────────── */

function uint8FromBase64(base64: string): Uint8Array {
  const raw = globalThis.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function fileToUint8(uri: string): Promise<Uint8Array> {
  const b64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return uint8FromBase64(b64);
}

function ext(uri: string): string {
  const m = uri.match(/\.(\w+)(\?|$)/);
  return m ? m[1].toLowerCase() : 'jpg';
}

function mimeFromExt(e: string): string {
  const map: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
    gif: 'image/gif', pdf: 'application/pdf', heic: 'image/heic',
  };
  return map[e] ?? 'application/octet-stream';
}

/* ─── pet photo ──────────────────────────────────────────────────────── */

/**
 * Opens the image picker, uploads the selected image to the `pet-photos`
 * bucket, and returns the public URL.
 */
export async function pickAndUploadPetPhoto(petId: string): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  if (result.canceled || !result.assets?.length) return null;

  const asset = result.assets[0];
  const e = ext(asset.uri);
  const path = `${petId}/photo.${e}`;
  const bytes = await fileToUint8(asset.uri);

  const { error } = await supabase.storage
    .from('pet-photos')
    .upload(path, bytes, {
      contentType: mimeFromExt(e),
      upsert: true,
    });
  if (error) throw error;

  const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
  // Bust cache by appending a timestamp
  return `${data.publicUrl}?t=${Date.now()}`;
}

/* ─── documents ──────────────────────────────────────────────────────── */

/**
 * Opens the image picker (camera or gallery) for a document scan,
 * uploads to the `pet-docs` private bucket, and returns the storage path.
 */
export async function pickAndUploadDocument(
  petId: string,
  kind: string,
): Promise<{ storagePath: string } | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: false,
    quality: 0.9,
  });
  if (result.canceled || !result.assets?.length) return null;

  const asset = result.assets[0];
  const e = ext(asset.uri);
  const filename = `${Date.now()}.${e}`;
  const storagePath = `${petId}/${kind}/${filename}`;
  const bytes = await fileToUint8(asset.uri);

  const { error } = await supabase.storage
    .from('pet-docs')
    .upload(storagePath, bytes, {
      contentType: mimeFromExt(e),
      upsert: false,
    });
  if (error) throw error;

  return { storagePath };
}

/**
 * Creates a time-limited signed URL for a private document.
 * @param storagePath  e.g. `<petId>/vaccination/16842930.jpg`
 * @param expiresInSec  defaults to 5 minutes
 */
export async function getSignedDocUrl(
  storagePath: string,
  expiresInSec = 300,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from('pet-docs')
    .createSignedUrl(storagePath, expiresInSec);
  if (error) throw error;
  return data.signedUrl;
}
