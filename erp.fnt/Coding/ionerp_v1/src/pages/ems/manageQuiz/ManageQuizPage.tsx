import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useManageQuizService } from "../../../services/ems/manageQuizService";
import { LocalStorageHelper } from "../../../utils/localStorageHelper";
import { toast } from "react-toastify";
import FixedAddQuizPage from "./FixedAddQuizPage";

// ─── Types ────────────────────────────────────────────────────────────────────
interface QuizRow {
  quiz_id: number;
  quiz_title: string;
  quiz_date: string | null;
  start_time: string | null;
  duration: string | null;
  status: number;
  question_count: number;
  student_count: number;
  started_count: number;
  section_name?: string;
  topic_name?: string;
  total_marks?: number;
}

interface CurriculumOption { id: number; label: string; }
interface TermOption { id: number; label: string; }
interface CourseOption { id: number; label: string; }

const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

// ─── Simple DataTable ─────────────────────────────────────────────────────────
function SimpleTable({ data, columns }: {
  data: any[];
  columns: { key: string; label: string; render?: (row: any, i: number) => React.ReactNode }[];
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(row => columns.some(col => String(row[col.key] ?? "").toLowerCase().includes(q)));
  }, [data, search, columns]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const pageData = filtered.slice(start, start + pageSize);

  useEffect(() => { setPage(1); }, [search, pageSize, data]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <span>Show</span>
          <select value={pageSize} onChange={e => setPageSize(Number(e.target.value))}
            style={{ border: "1px solid #ccc", borderRadius: 3, padding: "2px 4px", fontSize: 13 }}>
            {ITEMS_PER_PAGE_OPTIONS.map(n => <option key={n}>{n}</option>)}
          </select>
          <span>entries</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <span>Search:</span>
          <input value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: "1px solid #ccc", borderRadius: 3, padding: "3px 6px", fontSize: 13, width: 180 }} />
        </div>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#e9eef2" }}>
              {columns.map(col => (
                <th key={col.key} style={{ border: "1px solid #dee2e6", padding: "8px 10px", textAlign: "left", fontWeight: 600, whiteSpace: "nowrap" }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ border: "1px solid #dee2e6", padding: "20px", textAlign: "center", color: "#888" }}>
                  No data available in table
                </td>
              </tr>
            ) : (
              pageData.map((row, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                  {columns.map(col => (
                    <td key={col.key} style={{ border: "1px solid #dee2e6", padding: "7px 10px" }}>
                      {col.render ? col.render(row, start + i) : (row[col.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, fontSize: 13 }}>
        <span>
          {total === 0 ? "Showing 0 to 0 of 0 entries" : `Showing ${start + 1} to ${Math.min(start + pageSize, total)} of ${total} entries`}
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: "3px 10px", border: "1px solid #ccc", borderRadius: 3, background: page === 1 ? "#f0f0f0" : "#fff", cursor: page === 1 ? "default" : "pointer", fontSize: 13 }}>
            Previous
          </button>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            style={{ padding: "3px 10px", border: "1px solid #ccc", borderRadius: 3, background: page === totalPages ? "#f0f0f0" : "#fff", cursor: page === totalPages ? "default" : "pointer", fontSize: 13 }}>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
const ManageQuizPage: React.FC = () => {
  const authState = LocalStorageHelper.getObject<any>("auth_state");
  const userId = useRef<number>((authState as any)?.user_id ?? (authState as any)?.id ?? 1).current;
  const svc = useManageQuizService();

  // ── Cascading filter state ─────────────────────────────────────────────
  const [curriculums, setCurriculums] = useState<CurriculumOption[]>([]);
  const [terms, setTerms] = useState<TermOption[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);

  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");

  // ── Data state ─────────────────────────────────────────────────────────
  const [quizzes, setQuizzes] = useState<QuizRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [metaLoading, setMetaLoading] = useState(true);

  // ── Modal state ────────────────────────────────────────────────────────
  const [showAddModal, setShowAddModal] = useState(false);

  // ── Load curriculums on mount ──────────────────────────────────────────
  useEffect(() => {
    setMetaLoading(true);
    svc.getMetaCurriculums().then((data: any) => {
      const arr = Array.isArray(data) ? data : (data?.data ?? []);
      setCurriculums(arr.map((x: any) => ({
        id: x.academic_batch_id,
        label: x.academic_batch_desc || `${x.academic_year} - Batch ${x.academic_batch_id}`,
      })));
    }).catch(() => {}).finally(() => setMetaLoading(false));
  }, []);

  // ── Load terms when curriculum changes ─────────────────────────────────
  useEffect(() => {
    setSelectedTerm(""); setSelectedCourse(""); setTerms([]); setCourses([]); setQuizzes([]);
    if (!selectedCurriculum) return;
    svc.getMetaTerms(Number(selectedCurriculum)).then((data: any) => {
      const arr = Array.isArray(data) ? data : [];
      setTerms(arr.map((x: any) => ({ id: x.semester_id, label: `${x.semester} - ${x.semester_desc}` })));
    }).catch(() => {});
  }, [selectedCurriculum]);

  // ── Load courses when term changes ─────────────────────────────────────
  useEffect(() => {
    setSelectedCourse(""); setCourses([]); setQuizzes([]);
    if (!selectedTerm) return;
    svc.getMetaCourses(Number(selectedCurriculum), Number(selectedTerm)).then((data: any) => {
      const arr = Array.isArray(data) ? data : [];
      setCourses(arr.map((x: any) => ({ id: x.crs_id, label: `${x.crs_code} - ${x.crs_title}` })));
    }).catch(() => {});
  }, [selectedTerm]);

  // ── Fetch quizzes when course selected ─────────────────────────────────
  useEffect(() => {
    if (!selectedCourse) { setQuizzes([]); return; }
    fetchQuizzes();
  }, [selectedCourse]);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await svc.getQuizList({ crs_id: Number(selectedCourse), created_by: userId });
      setQuizzes(Array.isArray(data) ? data : []);
    } catch { toast.error("Failed to load quizzes."); }
    finally { setLoading(false); }
  }, [selectedCourse, userId]);

  const handleDelete = async (q: QuizRow) => {
    if (!window.confirm(`Delete quiz "${q.quiz_title}"? This action cannot be undone.`)) return;
    try {
      await svc.deleteQuiz(q.quiz_id);
      toast.success("Quiz deleted!");
      fetchQuizzes();
    } catch (err: any) { toast.error(err?.response?.data?.message || "Failed to delete quiz."); }
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    fetchQuizzes();
    toast.success("Quiz created successfully!");
  };

  const fmtDate = (v: string | null) => {
    if (!v) return "—";
    const d = new Date(v);
    return isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  // ── Styles ─────────────────────────────────────────────────────────────
  const selectStyle: React.CSSProperties = {
    border: "1px solid #ccc", borderRadius: 3, padding: "5px 8px", fontSize: 13, width: "100%", background: "#fff"
  };
  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: "#333", marginBottom: 3, display: "block" };

  // ── Table columns ──────────────────────────────────────────────────────
  const columns = [
    { key: "_check", label: "☐", render: () => <input type="checkbox" /> },
    { key: "_sl", label: "Sl No.", render: (_: any, i: number) => i + 1 },
    {
      key: "quiz_title", label: "Quiz Name (Total Marks)",
      render: (row: any) => (
        <span style={{ fontWeight: 500 }}>
          {row.quiz_title}
          {row.total_marks != null && <span style={{ color: "#888", fontSize: 11, marginLeft: 4 }}>({row.total_marks} Marks)</span>}
        </span>
      )
    },
    { key: "_sections", label: "Section(s)", render: (row: any) => row.section_name || "—" },
    { key: "_topics", label: "Topic(s)", render: (row: any) => row.topic_name || "—" },
    { key: "quiz_date", label: "Quiz Date", render: (row: any) => fmtDate(row.quiz_date) },
    {
      key: "start_time", label: "Start Time",
      render: (row: any) => row.start_time || row.quiz_time || "—",
    },
    {
      key: "duration", label: "Duration (Hrs)",
      render: (row: any) => row.duration || "—",
    },
    {
      key: "question_count", label: "Quiz Questions",
      render: (row: any) => (
        <span style={{ background: "#dbeafe", color: "#1e40af", padding: "2px 8px", borderRadius: 3, fontSize: 12, fontWeight: 600 }}>
          {row.question_count ?? 0}
        </span>
      ),
    },
    {
      key: "_viewStudents", label: "View Students",
      render: (row: any) => (
        <span style={{ background: "#d1fae5", color: "#065f46", padding: "2px 8px", borderRadius: 3, fontSize: 12, fontWeight: 600 }}>
          {row.student_count ?? 0}
        </span>
      ),
    },
    {
      key: "_action", label: "Action",
      render: (row: any) => (
        <button onClick={() => handleDelete(row)}
          style={{ background: "#e74c3c", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>
          Delete
        </button>
      ),
    },
    {
      key: "status", label: "Status",
      render: (row: any) => (
        <span style={{
          fontSize: 11, padding: "2px 8px", borderRadius: 3,
          background: row.status === 1 ? "#d4edda" : "#f8d7da",
          color: row.status === 1 ? "#155724" : "#721c24",
          border: `1px solid ${row.status === 1 ? "#c3e6cb" : "#f5c6cb"}`,
          fontWeight: 600
        }}>
          {row.status === 1 ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "4px 4px 0 0", fontWeight: 600, fontSize: 14 }}>
        Manage Quiz
      </div>

      <div style={{ border: "1px solid #ddd", borderTop: "none", background: "#fff", padding: 16 }}>
        {/* ── Filter Row ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Curriculum: <span style={{ color: "red" }}>*</span></label>
            {metaLoading ? (
              <select style={selectStyle} disabled><option>Loading...</option></select>
            ) : (
              <select style={selectStyle} value={selectedCurriculum} onChange={e => setSelectedCurriculum(e.target.value)}>
                <option value="">Select Curriculum</option>
                {curriculums.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            )}
          </div>
          <div>
            <label style={labelStyle}>Term: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} disabled={!selectedCurriculum || terms.length === 0}>
              <option value="">Select Term</option>
              {terms.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Course: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} disabled={!selectedTerm || courses.length === 0}>
              <option value="">Select Course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <button
            onClick={() => { if (!selectedCourse) { toast.warn("Please select a Course first."); return; } setShowAddModal(true); }}
            style={{ background: "#2980b9", color: "#fff", border: "none", borderRadius: 4, padding: "7px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", alignSelf: "end", marginTop: 19 }}>
            + Add Quiz
          </button>
        </div>

        {/* ── Loading indicator ── */}
        {loading && (
          <div style={{ textAlign: "center", padding: "20px 0", color: "#888", fontSize: 13 }}>Loading quizzes...</div>
        )}

        {/* ── Table ── */}
        {!loading && <SimpleTable data={quizzes} columns={columns as any} />}
      </div>

      {/* ═══ MODAL — Add Quiz ═══ */}
      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 8, width: "90%", maxWidth: 800, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 8px 32px rgba(0,0,0,0.25)" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "8px 8px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Create New Quiz</span>
              <button onClick={() => setShowAddModal(false)} style={{ background: "none", border: "none", color: "#fff", fontSize: 20, cursor: "pointer", lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: 20 }}>
              <FixedAddQuizPage
                onSuccess={handleAddSuccess}
                onCancel={() => setShowAddModal(false)}
                initialBatchId={selectedCurriculum ? Number(selectedCurriculum) : undefined}
                initialSemesterId={selectedTerm ? Number(selectedTerm) : undefined}
                initialCourseId={selectedCourse ? Number(selectedCourse) : undefined}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageQuizPage;
