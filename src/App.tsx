import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  GraduationCap,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { LoginForm } from './components/LoginForm';
import { StudentTable } from './components/StudentTable';
import { StudentFormModal } from './components/StudentFormModal';
import { printStudentCard } from './utils/printStudentCard';
import {
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from './services/studentService';
import type { Student, StudentInput } from './types/student';

interface Toast {
  type: 'success' | 'error';
  message: string;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setStudents([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3500);
  };

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลได้';
      showToast('error', `โหลดข้อมูลไม่สำเร็จ: ${message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      void fetchStudents();
    }
  }, [session, fetchStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        String(s.sid).includes(q) ||
        (s.sname ?? '').toLowerCase().includes(q) ||
        (s.phone ?? '').toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!submitting) {
      setIsModalOpen(false);
      setEditingStudent(null);
    }
  };

  const handleSubmit = async (input: StudentInput) => {
    setSubmitting(true);
    try {
      if (editingStudent) {
        const updated = await updateStudent(editingStudent.sid, input, editingStudent.image);
        setStudents((prev) =>
          prev.map((s) => (s.sid === updated.sid ? updated : s)),
        );
        showToast('success', `แก้ไขข้อมูล "${updated.sname}" เรียบร้อยแล้ว`);
      } else {
        const created = await createStudent(input);
        setStudents((prev) => [...prev, created]);
        showToast('success', `เพิ่มนักเรียน "${created.sname}" เรียบร้อยแล้ว`);
      }
      setIsModalOpen(false);
      setEditingStudent(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด';
      showToast('error', `บันทึกไม่สำเร็จ: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (student: Student) => {
    const confirmed = window.confirm(
      `ต้องการลบข้อมูลนักเรียน "${student.sname ?? `#${student.sid}`}" ใช่หรือไม่?`,
    );
    if (!confirmed) return;

    try {
      await deleteStudent(student.sid, student.image);
      setStudents((prev) => prev.filter((s) => s.sid !== student.sid));
      showToast('success', `ลบข้อมูล "${student.sname ?? `#${student.sid}`}" เรียบร้อยแล้ว`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาด';
      showToast('error', `ลบข้อมูลไม่สำเร็จ: ${message}`);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600 mb-3" />
        <p className="text-sm">กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</p>
      </div>
    );
  }

  if (!session) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                ระบบจัดการข้อมูลนักเรียน
              </h1>
              <p className="text-sm text-slate-500">
                เข้าสู่ระบบโดย <span className="font-medium text-slate-700">{session.user.email}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void fetchStudents()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              รีเฟรช
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              เพิ่มนักเรียน
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              ออกจากระบบ
            </button>
          </div>
        </header>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-xs ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Main Card */}
        <main className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 p-5">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหารหัส, ชื่อ, หรือเบอร์โทร..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="text-sm text-slate-500">
              ทั้งหมด <span className="font-semibold text-slate-900">{filteredStudents.length}</span> รายการ
            </div>
          </div>

          <StudentTable
            students={filteredStudents}
            loading={loading}
            onEdit={handleOpenEdit}
            onDelete={(student) => void handleDelete(student)}
            onPrint={printStudentCard}
          />
        </main>
      </div>

      <StudentFormModal
        isOpen={isModalOpen}
        editingStudent={editingStudent}
        submitting={submitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
