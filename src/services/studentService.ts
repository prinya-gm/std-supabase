import { supabase } from '../lib/supabase';
import type { Student, StudentInput, StudentUpdateInput } from '../types/student';

const STORAGE_BUCKET = 'student-images';

function extractStoragePath(publicUrl: string | null): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

export async function uploadStudentImage(sid: number, file: Blob): Promise<string> {
  const filePath = `${sid}-${Date.now()}.jpg`;
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`อัปโหลดรูปภาพไม่สำเร็จ: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

async function removeStorageImage(imageUrl: string | null): Promise<void> {
  const path = extractStoragePath(imageUrl);
  if (!path) return;
  await supabase.storage.from(STORAGE_BUCKET).remove([path]);
}

export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('student')
    .select('*')
    .order('sid', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }
  return data ?? [];
}

export async function createStudent(input: StudentInput): Promise<Student> {
  let imageUrl = input.image;
  if (input.imageFile) {
    imageUrl = await uploadStudentImage(input.sid, input.imageFile);
  }

  const { data, error } = await supabase
    .from('student')
    .insert({
      sid: input.sid,
      sname: input.sname.trim(),
      phone: input.phone.trim(),
      image: imageUrl,
    })
    .select()
    .single();

  if (error) {
    if (input.imageFile && imageUrl) {
      await removeStorageImage(imageUrl);
    }
    throw new Error(error.message);
  }
  return data;
}

export async function updateStudent(
  sid: number,
  input: StudentUpdateInput,
  previousImageUrl?: string | null,
): Promise<Student> {
  let imageUrl = input.image;
  if (input.imageFile) {
    imageUrl = await uploadStudentImage(sid, input.imageFile);
  }

  const { data, error } = await supabase
    .from('student')
    .update({
      sname: input.sname.trim(),
      phone: input.phone.trim(),
      image: imageUrl,
    })
    .eq('sid', sid)
    .select()
    .single();

  if (error) {
    if (input.imageFile && imageUrl) {
      await removeStorageImage(imageUrl);
    }
    throw new Error(error.message);
  }

  // ลบไฟล์รูปเก่าออกจาก Storage หากมีการเปลี่ยนรูปหรือลบรูปออก
  if (previousImageUrl && previousImageUrl !== imageUrl) {
    await removeStorageImage(previousImageUrl);
  }

  return data;
}

export async function deleteStudent(sid: number, imageUrl?: string | null): Promise<void> {
  const { error } = await supabase
    .from('student')
    .delete()
    .eq('sid', sid);

  if (error) {
    throw new Error(error.message);
  }

  if (imageUrl) {
    await removeStorageImage(imageUrl);
  }
}
