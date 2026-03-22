import React, { useState, useEffect, useCallback, useMemo } from "react";
import axiosInstance from "../../../utils/api";
import { LocalStorageHelper } from "../../../utils/localStorageHelper";
import { toast } from "react-toastify";

// ─── Types ────────────────────────────────────────────────────────────────────
interface CurriculumOption { id: number; academic_batch_desc: string; academic_year: string; }
interface TermOption { id: number; semester: number; semester_desc: string; }
interface CourseOption { id: number; crs_code: string; crs_title: string; }
interface SectionOption { id: number; section: string; }

interface MaterialRow {
  mat_id: number;
  document_name: string;
  file_name: string;
  description: string;
  created_date: string;
  topic_name?: string;
  license?: string;
  share_date?: string;
}

interface MappedStudent { student_usn: string; student_name: string; }
interface StudentOption { value: number; label: string; }

type ModalMode = "add" | "edit" | "share" | "viewStudents" | null;

// ─── Small reusable DataTable ──────────────────────────────────────────────────
const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

function SimpleTable({
  data,
  columns,
  showEntries = true,
}: {
  data: any[];
  columns: { key: string; label: string; render?: (row: any, i: number) => React.ReactNode }[];
  showEntries?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return data;
    const q = search.toLowerCase();
    return data.filter(row =>
      columns.some(col => String(row[col.key] ?? "").toLowerCase().includes(q))
    );
  }, [data, search, columns]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const pageData = filtered.slice(start, start + pageSize);

  useEffect(() => { setPage(1); }, [search, pageSize, data]);

  return (
    <div>
      {showEntries && (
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
      )}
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
const ManageShareMaterialsPage: React.FC = () => {
  const authState = LocalStorageHelper.getObject<any>("auth_state");
  const userId: number = (authState as any)?.user_id ?? 1;

  // ── Cascading filter state ────────────────────────────────────────────────
  const [curriculums, setCurriculums] = useState<CurriculumOption[]>([]);
  const [terms, setTerms] = useState<TermOption[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [sections, setSections] = useState<SectionOption[]>([]);

  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("");
  const [selectedTerm, setSelectedTerm] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");

  // ── Data ────────────────────────────────────────────────────────────────
  const [materials, setMaterials] = useState<MaterialRow[]>([]);

  // ── Modal ───────────────────────────────────────────────────────────────
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialRow | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formFile, setFormFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  // ── Share ────────────────────────────────────────────────────────────────
  const [studentOptions, setStudentOptions] = useState<StudentOption[]>([]);
  const [selectedUsns, setSelectedUsns] = useState<string[]>([]);
  const [sharing, setSharing] = useState(false);

  // ── View Students ────────────────────────────────────────────────────────
  const [mappedStudents, setMappedStudents] = useState<MappedStudent[]>([]);

  // ── Load Curriculums ─────────────────────────────────────────────────────
  useEffect(() => {
    axiosInstance.get("/api/v1/manage-quiz/meta/curriculums")
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setCurriculums(Array.isArray(d) ? d.map((x: any) => ({
          id: x.academic_batch_id,
          academic_batch_desc: x.academic_batch_desc,
          academic_year: x.academic_year,
        })) : []);
      }).catch(() => {});
  }, []);

  // ── Load Terms when Curriculum changes ───────────────────────────────────
  useEffect(() => {
    setSelectedTerm(""); setSelectedCourse(""); setSelectedSection("");
    setTerms([]); setCourses([]); setSections([]); setMaterials([]);
    if (!selectedCurriculum) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/terms", { params: { academic_batch_id: Number(selectedCurriculum) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setTerms(Array.isArray(d) ? d.map((x: any) => ({ id: x.semester_id, semester: x.semester, semester_desc: x.semester_desc })) : []);
      }).catch(() => {});
  }, [selectedCurriculum]);

  // ── Load Courses when Term changes ───────────────────────────────────────
  useEffect(() => {
    setSelectedCourse(""); setSelectedSection("");
    setCourses([]); setSections([]); setMaterials([]);
    if (!selectedTerm) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/courses", { params: { academic_batch_id: Number(selectedCurriculum), semester_id: Number(selectedTerm) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setCourses(Array.isArray(d) ? d.map((x: any) => ({ id: x.crs_id, crs_code: x.crs_code, crs_title: x.crs_title })) : []);
      }).catch(() => {});
  }, [selectedTerm]);

  // ── Load Sections when Course changes ────────────────────────────────────
  useEffect(() => {
    setSelectedSection(""); setSections([]); setMaterials([]);
    if (!selectedCourse) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/sections", { params: { academic_batch_id: Number(selectedCurriculum), semester_id: Number(selectedTerm) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setSections(Array.isArray(d) ? d.map((x: any) => ({ id: x.section_id, section: x.section })) : []);
      }).catch(() => {});
  }, [selectedCourse]);

  // ── Fetch materials when section selected ────────────────────────────────
  useEffect(() => {
    if (!selectedSection) { setMaterials([]); return; }
    fetchMaterials();
  }, [selectedSection]);

  const fetchMaterials = useCallback(async () => {
    if (!selectedSection) return;
    try {
      const r = await axiosInstance.post<any>("/api/v1/material/material_list", {
        academic_batch_id: Number(selectedCurriculum) || 0,
        semester_id: Number(selectedTerm) || 0,
        course_id: Number(selectedCourse) || 0,
        section_id: Number(selectedSection),
      });
      const d = r.data?.data ?? r.data;
      setMaterials(Array.isArray(d) ? d : []);
    } catch {
      toast.error("Failed to load materials.");
    }
  }, [selectedSection, selectedCurriculum, selectedTerm, selectedCourse]);

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const closeModal = () => {
    setModalMode(null); setSelectedMaterial(null);
    setFormTitle(""); setFormDesc(""); setFormFile(null);
    setSelectedUsns([]); setStudentOptions([]); setMappedStudents([]);
  };

  const openAdd = () => {
    if (!selectedSection) { toast.warn("Please select a Section first."); return; }
    setFormTitle(""); setFormDesc(""); setFormFile(null);
    setSelectedMaterial(null); setModalMode("add");
  };

  const openEdit = (row: MaterialRow) => {
    setFormTitle(row.document_name); setFormDesc(row.description || "");
    setFormFile(null); setSelectedMaterial(row); setModalMode("edit");
  };

  const openShare = async (row: MaterialRow) => {
    setSelectedMaterial(row); setSelectedUsns([]); setStudentOptions([]);
    setModalMode("share");
    try {
      const r = await axiosInstance.post<any>("/api/v1/material/student_list", { section_id: Number(selectedSection) || 0 });
      const d = r.data?.data ?? r.data;
      setStudentOptions(Array.isArray(d) ? d : []);
    } catch { toast.error("Failed to load students."); }
  };

  const openViewStudents = async (row: MaterialRow) => {
    setSelectedMaterial(row); setMappedStudents([]);
    setModalMode("viewStudents");
    try {
      const r = await axiosInstance.post<any>("/api/v1/material/material_mapping_list", { material_id: row.mat_id });
      const d = r.data?.data ?? r.data;
      setMappedStudents(Array.isArray(d) ? d : []);
    } catch { toast.error("Failed to load student mapping."); }
  };

  const handleDownload = (row: MaterialRow) =>
    window.open(`http://127.0.0.1:8000/api/v1/material/download_material/${row.mat_id}`, "_blank");

  // ── Save ─────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!formTitle.trim()) { toast.error("Title is required."); return; }
    if (modalMode === "add" && !formFile) { toast.error("Please upload a file."); return; }
    setSaving(true);
    const fd = new FormData();
    fd.append("title", formTitle.trim());
    fd.append("description", formDesc);
    if (formFile) fd.append("file", formFile);
    try {
      if (modalMode === "add") {
        fd.append("academic_batch_id", String(selectedCurriculum || 0));
        fd.append("semester_id", String(selectedTerm || 0));
        fd.append("course_id", String(selectedCourse || 0));
        fd.append("section_id", String(selectedSection));
        fd.append("created_by", String(userId));
        await axiosInstance.post("/api/v1/material/create_material", fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Material uploaded successfully!");
      } else if (modalMode === "edit" && selectedMaterial) {
        await axiosInstance.put(`/api/v1/material/update_material/${selectedMaterial.mat_id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Material updated successfully!");
      }
      closeModal(); fetchMaterials();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save material.");
    } finally { setSaving(false); }
  };

  const handleShare = async () => {
    if (!selectedMaterial || selectedUsns.length === 0) { toast.error("Select at least one student."); return; }
    setSharing(true);
    try {
      await axiosInstance.post("/api/v1/material/share_material", {
        material_id: selectedMaterial.mat_id,
        academic_batch_id: Number(selectedCurriculum) || 0,
        section_id: Number(selectedSection),
        student_usns: selectedUsns,
      });
      toast.success("Material shared successfully!");
      closeModal();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to share material.");
    } finally { setSharing(false); }
  };

  const toggleUsn = (usn: string) =>
    setSelectedUsns(prev => prev.includes(usn) ? prev.filter(u => u !== usn) : [...prev, usn]);

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns = [
    {
      key: "_check",
      label: "☐",
      render: () => <input type="checkbox" />,
    },
    {
      key: "_sl",
      label: "Sl No.",
      render: (_: any, i: number) => i + 1,
    },
    {
      key: "document_name",
      label: "File / Link Name",
    },
    {
      key: "topic_name",
      label: "Topic(s)",
      render: (row: any) => row.topic_name || "—",
    },
    {
      key: "license",
      label: "License",
      render: (row: any) => row.license || "—",
    },
    {
      key: "created_date",
      label: "Share Date",
      render: (row: any) => row.share_date || row.created_date || "—",
    },
    {
      key: "_viewStudents",
      label: "View Students",
      render: (row: any) => (
        <button onClick={() => openViewStudents(row)}
          style={{ background: "#17a589", color: "#fff", border: "none", borderRadius: 3, padding: "3px 10px", cursor: "pointer", fontSize: 12 }}>
          Students
        </button>
      ),
    },
    {
      key: "_action",
      label: "Action",
      render: (row: any) => (
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={() => openEdit(row)}
            style={{ background: "#2980b9", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 12 }}>
            Edit
          </button>
          <button onClick={() => openShare(row)}
            style={{ background: "#27ae60", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 12 }}>
            Share
          </button>
          <button onClick={() => handleDownload(row)}
            style={{ background: "#e67e22", color: "#fff", border: "none", borderRadius: 3, padding: "3px 8px", cursor: "pointer", fontSize: 12 }}>
            Download
          </button>
        </div>
      ),
    },
  ];

  const studentTableColumns = [
    { key: "_sl", label: "Sl No.", render: (_: any, i: number) => i + 1 },
    { key: "student_usn", label: "USN" },
    { key: "student_name", label: "Name" },
  ];

  // ── Styles ───────────────────────────────────────────────────────────────
  const selectStyle: React.CSSProperties = {
    border: "1px solid #ccc", borderRadius: 3, padding: "5px 8px",
    fontSize: 13, width: "100%", background: "#fff"
  };
  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: "#333", marginBottom: 3, display: "block" };

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      {/* ── Header ── */}
      <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "4px 4px 0 0", fontWeight: 600, fontSize: 14 }}>
        Manage Share Materials
      </div>

      <div style={{ border: "1px solid #ddd", borderTop: "none", background: "#fff", padding: 16 }}>
        {/* ── Filter Row ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: 12, alignItems: "end", marginBottom: 12 }}>
          <div>
            <label style={labelStyle}>Curriculum: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedCurriculum} onChange={e => setSelectedCurriculum(e.target.value)}>
              <option value="">Select Curriculum</option>
              {curriculums.map(c => (
                <option key={c.id} value={c.id}>{c.academic_batch_desc}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Term: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} disabled={!selectedCurriculum}>
              <option value="">Select Term</option>
              {terms.map(t => (
                <option key={t.id} value={t.id}>{t.semester} - {t.semester_desc}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Course: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} disabled={!selectedTerm}>
              <option value="">Select Course</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.crs_code} - {c.crs_title}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Section: <span style={{ color: "red" }}>*</span></label>
            <select style={selectStyle} value={selectedSection} onChange={e => setSelectedSection(e.target.value)} disabled={!selectedCourse}>
              <option value="">Select Section</option>
              {sections.map(s => (
                <option key={s.id} value={s.id}>{s.section}</option>
              ))}
            </select>
          </div>
          <button onClick={openAdd}
            style={{ background: "#2980b9", color: "#fff", border: "none", borderRadius: 4, padding: "7px 14px", cursor: "pointer", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap" }}>
            + Add Material
          </button>
        </div>

        {/* ── Import Link ── */}
        <div style={{ textAlign: "right", marginBottom: 12 }}>
          <a href="#" style={{ color: "#2980b9", fontSize: 12, textDecoration: "none" }}>
            ⬇ Import Share Materials
          </a>
        </div>

        {/* ── Table ── */}
        <SimpleTable data={materials} columns={columns as any} />
      </div>

      {/* ═══ MODAL — Add / Edit ═══ */}
      {(modalMode === "add" || modalMode === "edit") && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 480, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>{modalMode === "add" ? "Add Material" : "Edit Material"}</span>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={labelStyle}>Title <span style={{ color: "red" }}>*</span></label>
                <input type="text" value={formTitle} onChange={e => setFormTitle(e.target.value)}
                  placeholder="Enter material title"
                  style={{ width: "100%", border: "1px solid #ccc", borderRadius: 3, padding: "6px 10px", fontSize: 13, boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <textarea rows={3} value={formDesc} onChange={e => setFormDesc(e.target.value)}
                  placeholder="Optional description..."
                  style={{ width: "100%", border: "1px solid #ccc", borderRadius: 3, padding: "6px 10px", fontSize: 13, resize: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={labelStyle}>
                  {modalMode === "add" ? "Upload File *" : "Replace File (optional)"}{" "}
                  <span style={{ color: "#888", fontWeight: 400 }}>(pdf, doc, docx, ppt, pptx)</span>
                </label>
                <input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx"
                  onChange={e => setFormFile(e.target.files?.[0] || null)}
                  style={{ width: "100%", border: "1px solid #ccc", borderRadius: 3, padding: "6px 10px", fontSize: 13, boxSizing: "border-box" }} />
                {formFile && <p style={{ color: "#27ae60", fontSize: 12, marginTop: 4 }}>Selected: {formFile.name}</p>}
                {modalMode === "edit" && selectedMaterial && (
                  <p style={{ color: "#888", fontSize: 12, marginTop: 4 }}>Current: {selectedMaterial.file_name}</p>
                )}
              </div>
            </div>
            <div style={{ padding: "10px 20px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={handleSave} disabled={saving || !formTitle.trim() || (modalMode === "add" && !formFile)}
                style={{ padding: "6px 14px", background: "#2980b9", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 13, opacity: (saving || !formTitle.trim() || (modalMode === "add" && !formFile)) ? 0.6 : 1 }}>
                {saving ? "Saving..." : modalMode === "add" ? "Upload Material" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL — Share ═══ */}
      {modalMode === "share" && selectedMaterial && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 480, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Share — {selectedMaterial.document_name}</span>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 16, maxHeight: 350, overflowY: "auto" }}>
              {studentOptions.length === 0 ? (
                <p style={{ textAlign: "center", color: "#888", fontSize: 13 }}>No students found for this section.</p>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ fontSize: 13, color: "#555" }}>{studentOptions.length} student(s) available</span>
                    <button onClick={() => setSelectedUsns(selectedUsns.length === studentOptions.length ? [] : studentOptions.map(s => String(s.value)))}
                      style={{ background: "none", border: "none", color: "#2980b9", cursor: "pointer", fontSize: 12, textDecoration: "underline" }}>
                      {selectedUsns.length === studentOptions.length ? "Deselect All" : "Select All"}
                    </button>
                  </div>
                  <div style={{ border: "1px solid #ddd", borderRadius: 3, maxHeight: 200, overflowY: "auto" }}>
                    {studentOptions.map(s => (
                      <label key={s.value} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", cursor: "pointer", borderBottom: "1px solid #eee", fontSize: 13 }}>
                        <input type="checkbox" checked={selectedUsns.includes(String(s.value))} onChange={() => toggleUsn(String(s.value))} />
                        <span>{s.label}</span>
                      </label>
                    ))}
                  </div>
                  {selectedUsns.length > 0 && <p style={{ color: "#27ae60", fontSize: 12, marginTop: 6 }}>{selectedUsns.length} selected</p>}
                </>
              )}
            </div>
            <div style={{ padding: "10px 16px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button onClick={handleShare} disabled={sharing || selectedUsns.length === 0}
                style={{ padding: "6px 14px", background: "#27ae60", color: "#fff", border: "none", borderRadius: 3, cursor: "pointer", fontSize: 13, opacity: (sharing || selectedUsns.length === 0) ? 0.6 : 1 }}>
                {sharing ? "Sharing..." : `Share with ${selectedUsns.length} Student(s)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODAL — View Students ═══ */}
      {modalMode === "viewStudents" && selectedMaterial && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", borderRadius: 6, width: 560, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
            <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "6px 6px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Students — {selectedMaterial.document_name}</span>
              <button onClick={closeModal} style={{ background: "none", border: "none", color: "#fff", fontSize: 18, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ padding: 16 }}>
              {mappedStudents.length === 0 ? (
                <p style={{ textAlign: "center", color: "#888", fontSize: 13 }}>No students have been shared this material yet.</p>
              ) : (
                <SimpleTable data={mappedStudents} columns={studentTableColumns} />
              )}
            </div>
            <div style={{ padding: "10px 16px", background: "#f8f9fa", borderRadius: "0 0 6px 6px", display: "flex", justifyContent: "flex-end" }}>
              <button onClick={closeModal} style={{ padding: "6px 14px", border: "1px solid #ccc", borderRadius: 3, background: "#fff", cursor: "pointer", fontSize: 13 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageShareMaterialsPage;
