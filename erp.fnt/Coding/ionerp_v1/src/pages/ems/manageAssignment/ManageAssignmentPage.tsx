import React, { useState, useEffect, useCallback, useMemo } from "react";
import axiosInstance from "../../../utils/api";
import { LocalStorageHelper } from "../../../utils/localStorageHelper";
import { loginData } from "../../login/loginModel";
import { toast } from "react-toastify";

// ─── API route constants ───────────────────────────────────────────────────────
const API = {
  options: "/api/v1/manage-assignment/assignment/meta/options",
  students: "/api/v1/manage-assignment/assignment/meta/students",
  bloomLevels: "/api/v1/manage-assignment/assignment/meta/bloom-levels",
  list: "/api/v1/manage-assignment/assignment/list",
  create: "/api/v1/manage-assignment/assignment/create",
  detail: (id: number) => `/api/v1/manage-assignment/assignment/${id}`,
  update: (id: number) => `/api/v1/manage-assignment/assignment/${id}`,
  delete: (id: number) => `/api/v1/manage-assignment/assignment/${id}`,
  share: (id: number) => `/api/v1/manage-assignment/assignment/${id}/share`,
  review: (mapId: number) => `/api/v1/manage-assignment/assignment/review/${mapId}`,
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface Assignment {
  lms_assignment_id: number;
  assignment_name: string;
  additional_info: string | null;
  crs_id: number | null;
  due_date: string | null;
  issue_date: string | null;
  status: number;
  created_by: number;
  created_date: string;
  shared_students_count: number;
  section_name?: string;
  topic_name?: string;
}

interface StudentSubmission {
  map_assignment_student_id: number;
  ssd_id: number;
  student_usn: string;
  file_name: string | null;
  file_path: string | null;
  seen_on: string | null;
  accept_rework_flag: number | null;
  secured_marks: number | null;
  remark: string | null;
}

interface BatchOption { academic_batch_id: number; academic_batch_code: string; academic_batch_desc: string; }
interface SemesterOption { semester_id: number; semester: number; semester_desc: string; }
interface CourseOption { crs_id: number; crs_code: string; crs_title: string; }
interface SectionMeta { section_id: number; section: string; }
interface BloomLevel { bloom_id: number; bloom_name: string; bloom_code: string; }
interface StudentOption { student_id: number; usno: string; name: string; first_name: string; last_name: string; }

type ModalMode = "add" | "edit" | "share" | "review" | null;

const REVIEW_FLAG_LABEL: Record<number, string> = { 0: "Pending", 1: "Approved", 2: "Rework" };
const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

const fmtDate = (v: string | null) => {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const defaultForm = {
  assignment_name: "",
  additional_info: "",
  academic_batch_id: "",
  semester_id: "",
  crs_id: "",
  issue_date: "",
  due_date: "",
  bloom_ids: [] as number[],
};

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

  const selectStyle: React.CSSProperties = { border: "1px solid #ccc", borderRadius: 3, padding: "2px 4px", fontSize: 13 };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
          <span>Show</span>
          <select value={pageSize} onChange={e => setPageSize(Number(e.target.value))} style={selectStyle}>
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
const ManageAssignmentPage: React.FC = () => {
  const authState = LocalStorageHelper.getObject<loginData>("auth_state");
  const userId = React.useRef<number>((authState as any)?.user_id ?? (authState as any)?.id ?? 1).current;

  // ── Cascading dropdowns ────────────────────────────────────────────────
  const [batches, setBatches] = useState<BatchOption[]>([]);
  const [semesters, setSemesters] = useState<SemesterOption[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [sectionsMeta, setSectionsMeta] = useState<SectionMeta[]>([]);
  const [bloomLevels, setBloomLevels] = useState<BloomLevel[]>([]);

  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  // ── Data state ────────────────────────────────────────────────────────
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [activeView, setActiveView] = useState<"list" | "submissions">("list");
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

  // ── Modal state ───────────────────────────────────────────────────────
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  // ── Share ─────────────────────────────────────────────────────────────
  const [shareStudents, setShareStudents] = useState<StudentOption[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<number>>(new Set());
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [shareFilter, setShareFilter] = useState({ academic_batch_id: "", semester_id: "", section: "" });

  // ── Review state ──────────────────────────────────────────────────────
  const [reviewRow, setReviewRow] = useState<StudentSubmission | null>(null);
  const [reviewForm, setReviewForm] = useState({ secured_marks: 0, remark: "", action: "approve" as "approve" | "rework" | "pending" });

  // ── Load meta on mount ────────────────────────────────────────────────
  useEffect(() => {
    axiosInstance.get(API.options)
      .then((r: any) => {
        const d = r.data?.data;
        setBatches(Array.isArray(d?.academic_batches) ? d.academic_batches : []);
        setSemesters(Array.isArray(d?.semesters) ? d.semesters : []);
        setCourses(Array.isArray(d?.courses) ? d.courses : []);
        setSectionsMeta(Array.isArray(d?.sections) ? d.sections : []);
      }).catch(() => {});

    axiosInstance.get(API.bloomLevels)
      .then((r: any) => { const d = r.data?.data; setBloomLevels(Array.isArray(d) ? d : []); })
      .catch(() => {});
  }, []);

  // ── Filter semesters/courses by selected batch ────────────────────────
  const filteredSemesters = useMemo(() =>
    selectedBatch ? semesters.filter(s => String(s.semester_id).startsWith("") || true) : semesters,
    [semesters, selectedBatch]
  );
  const filteredCourses = useMemo(() =>
    selectedBatch ? courses.filter(c => !selectedBatch || true) : courses,
    [courses, selectedBatch]
  );
  const filteredSections = useMemo(() =>
    sectionsMeta.filter(s =>
      (!selectedBatch || String((s as any).academic_batch_id) === selectedBatch) &&
      (!selectedSemester || String((s as any).semester_id) === selectedSemester)
    ),
    [sectionsMeta, selectedBatch, selectedSemester]
  );

  // ── Reset downstream dropdowns on change ─────────────────────────────
  const handleBatchChange = (val: string) => {
    setSelectedBatch(val); setSelectedSemester(""); setSelectedCourse(""); setSelectedSection("");
    setAssignments([]);
  };
  const handleSemesterChange = (val: string) => {
    setSelectedSemester(val); setSelectedCourse(""); setSelectedSection(""); setAssignments([]);
  };
  const handleCourseChange = (val: string) => { setSelectedCourse(val); setSelectedSection(""); setAssignments([]); };
  const handleSectionChange = (val: string) => { setSelectedSection(val); };

  // ── Fetch assignments when filters change ─────────────────────────────
  useEffect(() => {
    if (!selectedCourse) { setAssignments([]); return; }
    fetchAssignments();
  }, [selectedBatch, selectedSemester, selectedCourse, selectedSection]);

  const fetchAssignments = useCallback(async () => {
    try {
      const params: any = { created_by: userId };
      if (selectedBatch) params.academic_batch_id = Number(selectedBatch);
      if (selectedSemester) params.semester_id = Number(selectedSemester);
      if (selectedCourse) params.crs_id = Number(selectedCourse);
      const r = await axiosInstance.get<{ data: { items: Assignment[] } }>(API.list, { params });
      const items = r.data?.data?.items;
      setAssignments(Array.isArray(items) ? items : []);
    } catch { toast.error("Failed to load assignments"); }
  }, [userId, selectedBatch, selectedSemester, selectedCourse]);

  // ── Fetch submissions ─────────────────────────────────────────────────
  const fetchSubmissions = useCallback(async (id: number) => {
    try {
      const r = await axiosInstance.get<{ data: { shared_students: StudentSubmission[] } }>(API.detail(id));
      const d = r.data?.data?.shared_students;
      setSubmissions(Array.isArray(d) ? d : []);
    } catch { toast.error("Failed to load submissions"); }
  }, []);

  const loadShareStudents = useCallback(async () => {
    setLoadingStudents(true);
    try {
      const params: any = {};
      if (shareFilter.academic_batch_id) params.academic_batch_id = Number(shareFilter.academic_batch_id);
      if (shareFilter.semester_id) params.semester_id = Number(shareFilter.semester_id);
      if (shareFilter.section) params.section = shareFilter.section;
      const r = await axiosInstance.get<{ data: { items: StudentOption[] } }>(API.students, { params });
      setShareStudents(Array.isArray(r.data?.data?.items) ? r.data.data.items : []);
    } catch { toast.error("Failed to load students"); }
    finally { setLoadingStudents(false); }
  }, [shareFilter]);

  // ── Handlers ──────────────────────────────────────────────────────────
  const closeModal = () => { setModalMode(null); setForm(defaultForm); setReviewRow(null); setShareStudents([]); setSelectedStudentIds(new Set()); };

  const openAdd = () => {
    if (!selectedCourse) { toast.warn("Please select a Course first."); return; }
    setForm({
      ...defaultForm,
      academic_batch_id: selectedBatch,
      semester_id: selectedSemester,
      crs_id: selectedCourse,
    });
    setSelectedAssignment(null); setModalMode("add");
  };

  const openEdit = async (a: Assignment) => {
    try {
      const r = await axiosInstance.get<{ data: { assignment: any; bloom_ids: number[] } }>(API.detail(a.lms_assignment_id));
      const d = r.data?.data;
      setForm({
        assignment_name: d?.assignment?.assignment_name ?? a.assignment_name,
        additional_info: d?.assignment?.additional_info ?? "",
        academic_batch_id: String(d?.assignment?.academic_batch_id ?? selectedBatch),
        semester_id: String(d?.assignment?.semester_id ?? selectedSemester),
        crs_id: String(d?.assignment?.crs_id ?? selectedCourse),
        issue_date: d?.assignment?.issue_date?.substring(0, 10) ?? "",
        due_date: d?.assignment?.due_date?.substring(0, 10) ?? "",
        bloom_ids: Array.isArray(d?.bloom_ids) ? d.bloom_ids : [],
      });
    } catch {
      setForm({ assignment_name: a.assignment_name, additional_info: a.additional_info ?? "", academic_batch_id: selectedBatch, semester_id: selectedSemester, crs_id: String(a.crs_id ?? selectedCourse), issue_date: a.issue_date?.substring(0, 10) ?? "", due_date: a.due_date?.substring(0, 10) ?? "", bloom_ids: [] });
    }
    setSelectedAssignment(a); setModalMode("edit");
  };

  const openShare = (a: Assignment) => {
    setSelectedAssignment(a); setShareFilter({ academic_batch_id: selectedBatch, semester_id: selectedSemester, section: "" });
    setSelectedStudentIds(new Set()); setShareStudents([]); setModalMode("share");
  };

  const openSubmissions = (a: Assignment) => { setSelectedAssignment(a); setActiveView("submissions"); fetchSubmissions(a.lms_assignment_id); };

  const openReview = (row: StudentSubmission) => {
    setReviewRow(row);
    setReviewForm({ secured_marks: row.secured_marks ?? 0, remark: row.remark ?? "", action: row.accept_rework_flag === 1 ? "approve" : "rework" });
    setModalMode("review");
  };

  const handleSaveAssignment = async () => {
    if (!form.assignment_name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        assignment_name: form.assignment_name.trim(),
        additional_info: form.additional_info || null,
        academic_batch_id: form.academic_batch_id ? Number(form.academic_batch_id) : null,
        semester_id: form.semester_id ? Number(form.semester_id) : null,
        crs_id: form.crs_id ? Number(form.crs_id) : null,
        issue_date: form.issue_date || null,
        due_date: form.due_date || null,
        bloom_ids: form.bloom_ids,
        clo_ids: [], student_ids: [],
        status: 1, assess_attain_flag: 0,
        created_by: userId, modified_by: userId,
      };
      if (modalMode === "add") {
        await axiosInstance.post(API.create, payload);
        toast.success("Assignment created successfully!");
      } else if (modalMode === "edit" && selectedAssignment) {
        await axiosInstance.put(API.update(selectedAssignment.lms_assignment_id), { ...payload, modified_by: userId });
        toast.success("Assignment updated successfully!");
      }
      closeModal(); fetchAssignments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save assignment");
    } finally { setSaving(false); }
  };

  const handleShare = async () => {
    if (!selectedAssignment || selectedStudentIds.size === 0) { toast.warning("Please select at least one student"); return; }
    setSaving(true);
    try {
      await axiosInstance.post(API.share(selectedAssignment.lms_assignment_id), { student_ids: Array.from(selectedStudentIds), created_by: userId });
      toast.success("Assignment shared with students!");
      closeModal(); fetchAssignments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to share assignment");
    } finally { setSaving(false); }
  };

  const handleDelete = async (a: Assignment) => {
    if (!window.confirm(`Delete "${a.assignment_name}"?`)) return;
    try {
      await axiosInstance.delete(API.delete(a.lms_assignment_id));
      toast.success("Assignment deleted"); fetchAssignments();
    } catch (err: any) { toast.error(err?.response?.data?.message || "Failed to delete assignment"); }
  };

  const handleReviewSave = async () => {
    if (!reviewRow) return;
    setSaving(true);
    try {
      await axiosInstance.post(API.review(reviewRow.map_assignment_student_id), { action: reviewForm.action, secured_marks: reviewForm.secured_marks, remark: reviewForm.remark, modified_by: userId });
      toast.success("Review saved successfully!");
      closeModal();
      if (selectedAssignment) fetchSubmissions(selectedAssignment.lms_assignment_id);
    } catch (err: any) { toast.error(err?.response?.data?.message || "Failed to save review"); }
    finally { setSaving(false); }
  };

  const toggleStudent = (id: number) =>
    setSelectedStudentIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  // ── Styles ────────────────────────────────────────────────────────────
  const selectStyle: React.CSSProperties = { border: "1px solid #ccc", borderRadius: 3, padding: "5px 8px", fontSize: 13, width: "100%", background: "#fff" };
  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: "#333", marginBottom: 3, display: "block" };
  const inputStyle: React.CSSProperties = { width: "100%", border: "1px solid #ccc", borderRadius: 3, padding: "6px 10px", fontSize: 13, boxSizing: "border-box" };

  // ── Table columns ─────────────────────────────────────────────────────
  const assignmentColumns = [
    { key: "_check", label: "☐", render: () => <input type="checkbox" /> },
    { key: "_sl", label: "Sl No.", render: (_: any, i: number) => i + 1 },
    {
      key: "assignment_name", label: "Assignment Name",
      render: (row: any) => (
        <span style={{ color: "#2980b9", cursor: "pointer", fontWeight: 500 }} onClick={() => openSubmissions(row)}>
          {row.assignment_name}
        </span>
      )
    },
    { key: "_sections", label: "Section(s)", render: (row: any) => row.section_name || "—" },
    { key: "_topics", label: "Topic(s)", render: (row: any) => row.topic_name || "—" },
    { key: "issue_date", label: "Issue Date", render: (row: any) => fmtDate(row.issue_date) },
    { key: "due_date", label: "Due Date", render: (row: any) => fmtDate(row.due_date) },
    {
      key: "_viewStudents", label: "View Students",
      render: (row: any) => (
        <button onClick={() => openSubmissions(row)}
          style={{ background: "#17a589", color: "#fff", border: "none", borderRadius: 3, padding: "3px 10px", cursor: "pointer", fontSize: 12 }}>
          Students ({row.shared_students_count ?? 0})
        </button>
      ),
    },
    {
      key: "_action", label: "Action",
      render: (row: any) => (
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => openEdit(row)} style={{ background: "#2980b9", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>Edit</button>
          <button onClick={() => openShare(row)} style={{ background: "#27ae60", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>Share</button>
          <button onClick={() => handleDelete(row)} style={{ background: "#e74c3c", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>Delete</button>
        </div>
      ),
    },
    {
      key: "status", label: "Status",
      render: (row: any) => (
        <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 3, background: row.status === 1 ? "#d4edda" : "#f8d7da", color: row.status === 1 ? "#155724" : "#721c24", border: `1px solid ${row.status === 1 ? "#c3e6cb" : "#f5c6cb"}`, fontWeight: 600 }}>
          {row.status === 1 ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  const submissionColumns = [
    { key: "_sl", label: "Sl No.", render: (_: any, i: number) => i + 1 },
    { key: "student_usn", label: "USN" },
    { key: "_file", label: "File", render: (row: any) => row.file_name ? <span style={{ color: "#2980b9", fontSize: 12 }}>📎 {row.file_name}</span> : <span style={{ color: "#888", fontSize: 12 }}>Not Submitted</span> },
    { key: "secured_marks", label: "Marks", render: (row: any) => row.secured_marks !== null ? <strong style={{ color: "#27ae60" }}>{row.secured_marks}</strong> : "—" },
    {
      key: "_status", label: "Review Status",
      render: (row: any) => {
        const f = row.accept_rework_flag ?? 0;
        const colors = [{ bg: "#fff3cd", color: "#856404", border: "#ffc107" }, { bg: "#d4edda", color: "#155724", border: "#c3e6cb" }, { bg: "#f8d7da", color: "#721c24", border: "#f5c6cb" }];
        const c = colors[f] ?? colors[0];
        return <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 3, background: c.bg, color: c.color, border: `1px solid ${c.border}`, fontWeight: 600 }}>{REVIEW_FLAG_LABEL[f] ?? "Pending"}</span>;
      }
    },
    { key: "_action", label: "Action", render: (row: any) => row.file_name ? <button onClick={() => openReview(row)} style={{ background: "#2c3e50", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 11 }}>Review</button> : <span style={{ color: "#888", fontSize: 12 }}>—</span> },
  ];

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "4px 4px 0 0", fontWeight: 600, fontSize: 14 }}>
        Manage Assignment
      </div>

      <div style={{ border: "1px solid #ddd", borderTop: "none", background: "#fff", padding: 16 }}>
        {/* ── Filter Row ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Curriculum: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedBatch} onChange={e => handleBatchChange(e.target.value)}>
              <option value="">Select Curriculum</option>
              {batches.map(b => <option key={b.academic_batch_id} value={b.academic_batch_id}>{b.academic_batch_desc}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Term: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedSemester} onChange={e => handleSemesterChange(e.target.value)} disabled={!selectedBatch}>
              <option value="">Select Term</option>
              {filteredSemesters.map(s => <option key={s.semester_id} value={s.semester_id}>{s.semester} - {s.semester_desc}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Course: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedCourse} onChange={e => handleCourseChange(e.target.value)} disabled={!selectedSemester}>
              <option value="">Select Course</option>
              {filteredCourses.map(c => <option key={c.crs_id} value={c.crs_id}>{c.crs_code} - {c.crs_title}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Section: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedSection} onChange={e => handleSectionChange(e.target.value)} disabled={!selectedCourse}>
              <option value="">Select Section</option>
              {filteredSections.map(s => <option key={s.section_id} value={s.section_id}>{s.section}</option>)}
            </select>
          </div>
          <button onClick={openAdd}
            style={{ background: "#2980b9", color: "#fff", border: "none", borderRadius: 4, padding: "7px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap" }}>
            + Add Assignment
          </button>
        </div>

        {/* ── Breadcrumb (when viewing submissions) ── */}
        {activeView === "submissions" && selectedAssignment && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, fontSize: 13 }}>
            <button onClick={() => setActiveView("list")} style={{ background: "none", border: "none", color: "#2980b9", cursor: "pointer", fontWeight: 600, padding: 0 }}>Assignment List</button>
            <span style={{ color: "#ccc" }}>/</span>
            <span style={{ color: "#2c3e50", fontWeight: 600 }}>{selectedAssignment.assignment_name} — Submissions</span>
          </div>
        )}

        {/* ── Table / Submissions ── */}
        {activeView === "list" && <SimpleTable data={assignments} columns={assignmentColumns as any} />}
        {activeView === "submissions" && selectedAssignment && (
          <div>
            <div style={{ background: "#eaf0fb", border: "1px solid #c5d3eb", borderRadius: 6, padding: "12px 16px", marginBottom: 12 }}>
              <p style={{ fontWeight: 700, color: "#1a3a6b", fontSize: 13, margin: "0 0 4px 0" }}>{selectedAssignment.assignment_name}</p>
              <p style={{ fontSize: 12, color: "#456", margin: 0 }}>Due: {fmtDate(selectedAssignment.due_date)} · Shared with {selectedAssignment.shared_students_count} student(s)</p>
            </div>
            <SimpleTable data={submissions} columns={submissionColumns as any} />
          </div>
        )}
      </div>

      {/* ═══ MODAL — Add / Edit ═══ */}
      {(modalMode === "add" || modalMode === "edit") && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 520, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 1 }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{modalMode === "add" ? "Create Assignment" : "Edit Assignment"}</span>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={labelStyle}>Assignment Name <span style={{ color: "red" }}>*</span></label>
                <input style={inputStyle} value={form.assignment_name} onChange={e => setForm({ ...form, assignment_name: e.target.value })} placeholder="e.g. React Hooks Assignment" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={labelStyle}>Issue Date</label>
                  <input type="date" style={inputStyle} value={form.issue_date} onChange={e => setForm({ ...form, issue_date: e.target.value })} />
                </div>
                <div>
                  <label style={labelStyle}>Due Date</label>
                  <input type="date" style={inputStyle} value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Description / Instructions</label>
                <textarea rows={3} style={{ ...inputStyle, resize: "none" }} value={form.additional_info} onChange={e => setForm({ ...form, additional_info: e.target.value })} placeholder="Describe the assignment requirements..." />
              </div>
              {bloomLevels.length > 0 && (
                <div>
                  <label style={labelStyle}>Bloom's Taxonomy Levels</label>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {bloomLevels.map(b => (
                      <label key={b.bloom_id} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, cursor: "pointer" }}>
                        <input type="checkbox" checked={form.bloom_ids.includes(b.bloom_id)}
                          onChange={() => {
                            const ids = form.bloom_ids.includes(b.bloom_id) ? form.bloom_ids.filter(id => id !== b.bloom_id) : [...form.bloom_ids, b.bloom_id];
                            setForm({ ...form, bloom_ids: ids });
                          }} />
                        {b.bloom_name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div style={{ padding: "10px 20px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end", gap: 8, position: "sticky", bottom: 0 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={handleSaveAssignment} disabled={!form.assignment_name.trim() || saving}
                style={{ padding: "6px 14px", background: "#2980b9", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 13, opacity: (!form.assignment_name.trim() || saving) ? 0.6 : 1 }}>
                {saving ? "Saving..." : modalMode === "add" ? "Create Assignment" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL — Share ═══ */}
      {modalMode === "share" && selectedAssignment && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 500, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)", maxHeight: "90vh", display: "flex", flexDirection: "column" }}>
            <div style={{ background: "#27ae60", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Share — {selectedAssignment.assignment_name}</span>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 16, overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <div>
                  <label style={labelStyle}>Batch</label>
                  <select style={selectStyle} value={shareFilter.academic_batch_id} onChange={e => setShareFilter(f => ({ ...f, academic_batch_id: e.target.value }))}>
                    <option value="">All</option>
                    {batches.map(b => <option key={b.academic_batch_id} value={b.academic_batch_id}>{b.academic_batch_code}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Semester</label>
                  <select style={selectStyle} value={shareFilter.semester_id} onChange={e => setShareFilter(f => ({ ...f, semester_id: e.target.value }))}>
                    <option value="">All</option>
                    {filteredSemesters.map(s => <option key={s.semester_id} value={s.semester_id}>Sem {s.semester}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Section</label>
                  <select style={selectStyle} value={shareFilter.section} onChange={e => setShareFilter(f => ({ ...f, section: e.target.value }))}>
                    <option value="">All</option>
                    {["A", "B", "C", "D"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <button onClick={loadShareStudents} disabled={loadingStudents}
                style={{ background: "#2c3e50", color: "#fff", border: "none", borderRadius: 3, padding: "7px 14px", cursor: "pointer", fontSize: 13, opacity: loadingStudents ? 0.6 : 1 }}>
                {loadingStudents ? "Loading..." : "🔍 Search Students"}
              </button>
              {shareStudents.length === 0 && !loadingStudents && (
                <p style={{ textAlign: "center", color: "#888", fontSize: 13 }}>No students found. Click Search.</p>
              )}
              {shareStudents.length > 0 && (
                <div style={{ border: "1px solid #ddd", borderRadius: 3, maxHeight: 200, overflowY: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead style={{ background: "#f8f9fa", position: "sticky", top: 0 }}>
                      <tr>
                        <th style={{ padding: 8, width: 32 }}>
                          <input type="checkbox" checked={shareStudents.length > 0 && shareStudents.every(s => selectedStudentIds.has(s.student_id))}
                            onChange={() => {
                              const all = shareStudents.every(s => selectedStudentIds.has(s.student_id));
                              setSelectedStudentIds(all ? new Set() : new Set(shareStudents.map(s => s.student_id)));
                            }} />
                        </th>
                        <th style={{ padding: 8, textAlign: "left", fontSize: 12, fontWeight: 600 }}>Name</th>
                        <th style={{ padding: 8, textAlign: "left", fontSize: 12, fontWeight: 600 }}>USN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shareStudents.map(s => (
                        <tr key={s.student_id} style={{ borderBottom: "1px solid #eee", cursor: "pointer", background: selectedStudentIds.has(s.student_id) ? "#f0fff4" : "transparent" }} onClick={() => toggleStudent(s.student_id)}>
                          <td style={{ padding: 8 }}><input type="checkbox" checked={selectedStudentIds.has(s.student_id)} onChange={() => toggleStudent(s.student_id)} onClick={e => e.stopPropagation()} /></td>
                          <td style={{ padding: 8, fontSize: 12 }}>{s.name || `${s.first_name} ${s.last_name}`.trim()}</td>
                          <td style={{ padding: 8, fontSize: 12, color: "#555" }}>{s.usno}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p style={{ fontSize: 12, color: "#555" }}>{selectedStudentIds.size} student(s) selected</p>
            </div>
            <div style={{ padding: "10px 16px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={handleShare} disabled={selectedStudentIds.size === 0 || saving}
                style={{ padding: "6px 14px", background: "#27ae60", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 13, opacity: (selectedStudentIds.size === 0 || saving) ? 0.6 : 1 }}>
                {saving ? "Sharing..." : `Share with ${selectedStudentIds.size} Student(s)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL — Review ═══ */}
      {modalMode === "review" && reviewRow && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 420, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><p style={{ margin: 0, fontWeight: 600, fontSize: 13 }}>Review Submission</p><p style={{ margin: 0, fontSize: 11, opacity: 0.7 }}>{reviewRow.student_usn}</p></div>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={labelStyle}>Marks Secured</label>
                <input type="number" min={0} style={inputStyle} value={reviewForm.secured_marks} onChange={e => setReviewForm({ ...reviewForm, secured_marks: Number(e.target.value) })} />
              </div>
              <div>
                <label style={labelStyle}>Decision</label>
                <div style={{ display: "flex", gap: 16 }}>
                  {(["approve", "rework"] as const).map(a => (
                    <label key={a} style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 13 }}>
                      <input type="radio" checked={reviewForm.action === a} onChange={() => setReviewForm({ ...reviewForm, action: a })} />
                      <span style={{ color: a === "approve" ? "#27ae60" : "#e67e22", fontWeight: 600 }}>{a === "approve" ? "Approve" : "Send for Rework"}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>Remarks / Feedback</label>
                <textarea rows={3} style={{ ...inputStyle, resize: "none" }} value={reviewForm.remark} onChange={e => setReviewForm({ ...reviewForm, remark: e.target.value })} placeholder="Add feedback for the student..." />
              </div>
            </div>
            <div style={{ padding: "10px 20px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={handleReviewSave} disabled={saving}
                style={{ padding: "6px 14px", background: "#2c3e50", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 13, opacity: saving ? 0.6 : 1 }}>
                {saving ? "Saving..." : "Save Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAssignmentPage;
