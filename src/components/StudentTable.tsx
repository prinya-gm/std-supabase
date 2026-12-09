import { Pencil, Trash2, Printer, Phone, User, Calendar } from 'lucide-react';
import type { Student } from '../types/student';

interface StudentTableProps {
  students: Student[];
  loading: boolean;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onPrint: (student: Student) => void;
}

function formatDate(dateString: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function StudentTable({ students, loading, onEdit, onDelete, onPrint }: StudentTableProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600 mb-3" />
        <p className="text-sm">กำลังโหลดข้อมูลนักเรียน...</p>
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <User className="h-12 w-12 text-slate-300 mb-3" />
        <p className="text-base font-medium text-slate-700">ไม่พบข้อมูลนักเรียน</p>
        <p className="text-sm text-slate-500 mt-1">ลองเพิ่มข้อมูลใหม่ หรือเปลี่ยนคำค้นหา</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <th className="py-3.5 px-5 w-20">รูปภาพ</th>
            <th className="py-3.5 px-5 w-40">รหัสนักเรียน (SID)</th>
            <th className="py-3.5 px-5">ชื่อ-นามสกุล</th>
            <th className="py-3.5 px-5">เบอร์โทรศัพท์</th>
            <th className="py-3.5 px-5">วันที่เพิ่มข้อมูล</th>
            <th className="py-3.5 px-5 text-right w-48">จัดการ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {students.map((student) => (
            <tr
              key={student.sid}
              className="hover:bg-emerald-50/40 transition-colors"
            >
              <td className="py-3.5 px-5">
                {student.image ? (
                  <img
                    src={student.image}
                    alt={student.sname ?? `นักเรียน ${student.sid}`}
                    className="h-10 w-10 rounded-full object-cover border border-slate-200 shadow-xs"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400 border border-slate-200">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </td>
              <td className="py-3.5 px-5 font-mono font-medium text-emerald-700">
                {student.sid}
              </td>
              <td className="py-3.5 px-5 font-medium text-slate-900">
                {student.sname || '-'}
              </td>
              <td className="py-3.5 px-5 text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {student.phone || '-'}
                </span>
              </td>
              <td className="py-3.5 px-5 text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(student.created_at)}
                </span>
              </td>
              <td className="py-3.5 px-5 text-right">
                <div className="inline-flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(student)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors cursor-pointer"
                    title="แก้ไข"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    แก้ไข
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(student)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer"
                    title="ลบ"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    ลบ
                  </button>
                  <button
                    type="button"
                    onClick={() => onPrint(student)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 transition-colors cursor-pointer"
                    title="พิมพ์บัตรนักเรียน"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    พิมพ์
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
