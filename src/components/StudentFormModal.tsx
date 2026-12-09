import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import { compressImageToBlob } from '../utils/imageCompressor';
import type { Student, StudentInput } from '../types/student';

interface StudentFormModalProps {
  isOpen: boolean;
  editingStudent: Student | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: StudentInput) => Promise<void>;
}

export function StudentFormModal({
  isOpen,
  editingStudent,
  submitting,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [sid, setSid] = useState('');
  const [sname, setSname] = useState('');
  const [phone, setPhone] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageSizeKB, setImageSizeKB] = useState<number | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSid(editingStudent ? String(editingStudent.sid) : '');
      setSname(editingStudent?.sname ?? '');
      setPhone(editingStudent?.phone ?? '');
      setImage(editingStudent?.image ?? null);
      setImageFile(null);
      setPreviewUrl(editingStudent?.image ?? null);
      setImageSizeKB(null);
      setCompressing(false);
      setValidationError(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [isOpen, editingStudent]);

  if (!isOpen) return null;

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressing(true);
    setValidationError(null);
    try {
      const result = await compressImageToBlob(file, 800);
      setImageFile(result.blob);
      setPreviewUrl(result.previewUrl);
      setImageSizeKB(result.sizeKB);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ไม่สามารถประมวลผลรูปภาพได้';
      setValidationError(message);
    } finally {
      setCompressing(false);
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImageFile(null);
    setPreviewUrl(null);
    setImageSizeKB(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSid = sid.trim();
    if (!editingStudent && !/^\d{11}$/.test(trimmedSid)) {
      setValidationError('กรุณากรอกรหัสนักเรียนเป็นตัวเลข 11 หลัก (เช่น 69319010001)');
      return;
    }
    if (!sname.trim()) {
      setValidationError('กรุณากรอกชื่อ-นามสกุล');
      return;
    }
    if (!phone.trim()) {
      setValidationError('กรุณากรอกเบอร์โทรศัพท์');
      return;
    }
    setValidationError(null);
    await onSubmit({
      sid: Number(trimmedSid),
      sname,
      phone,
      image,
      imageFile,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {editingStudent ? `แก้ไขข้อมูลนักเรียน ${editingStudent.sid}` : 'เพิ่มข้อมูลนักเรียนใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting || compressing}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          {validationError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">
              {validationError}
            </div>
          )}

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              รูปภาพนักเรียน <span className="text-xs font-normal text-slate-400">(ลดขนาดอัตโนมัติไม่เกิน 800 KB)</span>
            </label>
            <div className="flex items-center gap-4">
              {previewUrl ? (
                <div className="relative h-20 w-20 shrink-0">
                  <img
                    src={previewUrl}
                    alt="ตัวอย่างรูปนักเรียน"
                    className="h-20 w-20 rounded-xl object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={submitting || compressing}
                    title="ลบรูปภาพ"
                    className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                  <ImagePlus className="h-7 w-7" />
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImageChange(e)}
                  disabled={submitting || compressing}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-emerald-700 hover:file:bg-emerald-100 file:cursor-pointer cursor-pointer"
                />
                {compressing && (
                  <p className="text-xs text-emerald-600">กำลังลดขนาดรูปภาพ...</p>
                )}
                {imageSizeKB !== null && !compressing && (
                  <p className="text-xs text-emerald-600">
                    พร้อมอัปโหลด (ขนาดหลังบีบอัด: {imageSizeKB} KB)
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="sid" className="block text-sm font-medium text-slate-700 mb-1.5">
              รหัสนักเรียน (11 หลัก) <span className="text-rose-500">*</span>
            </label>
            <input
              id="sid"
              type="text"
              inputMode="numeric"
              maxLength={11}
              value={sid}
              onChange={(e) => setSid(e.target.value.replace(/\D/g, '').slice(0, 11))}
              placeholder="เช่น 69319010001"
              disabled={submitting || Boolean(editingStudent)}
              autoFocus={!editingStudent}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-100 disabled:text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="sname" className="block text-sm font-medium text-slate-700 mb-1.5">
              ชื่อ-นามสกุล <span className="text-rose-500">*</span>
            </label>
            <input
              id="sname"
              type="text"
              value={sname}
              onChange={(e) => setSname(e.target.value)}
              placeholder="เช่น นายสมชาย ใจดี"
              disabled={submitting}
              autoFocus={Boolean(editingStudent)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
              เบอร์โทรศัพท์ <span className="text-rose-500">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="เช่น 0812345678"
              disabled={submitting}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting || compressing}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting || compressing}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'กำลังบันทึก...' : editingStudent ? 'บันทึกการแก้ไข' : 'เพิ่มข้อมูล'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
