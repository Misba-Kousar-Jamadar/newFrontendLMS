import React, { useState, useEffect, useCallback, useMemo } from "react";
import axiosInstance from "../../../utils/api";
import { toast } from "react-toastify";

// ─── Types ───────────────────────────────────────────────────────────────────
interface CurriculumOption { id: number; label: string; }
interface TermOption { id: number; label: string; }
interface CourseOption { id: number; label: string; }
interface SectionOption { id: number; label: string; }

interface ScheduledClass {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  subject?: string;
  course?: string;
  room?: string;
  instructor?: string;
  status?: string;
  [key: string]: any;
}

type CalendarView = "month" | "week" | "day";

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  scheduled:   { bg: "#dbeafe", text: "#1e40af", border: "#93c5fd" },
  completed:   { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7" },
  cancelled:   { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" },
  ongoing:     { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" },
  default:     { bg: "#e0e7ff", text: "#3730a3", border: "#a5b4fc" },
};

function getStatusColor(status?: string) {
  if (!status) return STATUS_COLORS.default;
  const s = status.toLowerCase();
  for (const key of Object.keys(STATUS_COLORS)) {
    if (s.includes(key)) return STATUS_COLORS[key];
  }
  return STATUS_COLORS.default;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  const diff = (day === 0 ? -6 : 1 - day); // go to Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function getMonthGrid(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = firstDay.getDay(); // 0=Sun
  const startOffset = startDow === 0 ? 6 : startDow - 1; // offset to Monday
  const cells: (Date | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  const grid: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) grid.push(cells.slice(i, i + 7));
  return grid;
}

// ─── Slot Detail Modal ────────────────────────────────────────────────────────
function SlotDetailModal({ cls, onClose }: { cls: ScheduledClass; onClose: () => void }) {
  const color = getStatusColor(cls.status);
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#fff", borderRadius: 8, width: 400, maxWidth: "95%", boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>
        <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "8px 8px 0 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>Class Details</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", fontSize: 20, cursor: "pointer" }}>×</button>
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <Row label="Subject" value={cls.subject || cls.course || cls.crs_title || cls.subject_name || "—"} />
          <Row label="Date" value={cls.date} />
          <Row label="Time" value={`${cls.start_time || "—"} → ${cls.end_time || "—"}`} />
          <Row label="Room" value={cls.room || cls.room_no || "—"} />
          <Row label="Instructor" value={cls.instructor || cls.faculty_name || "—"} />
          <Row label="Status"
            value={
              <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 3, background: color.bg, color: color.text, border: `1px solid ${color.border}`, fontWeight: 600 }}>
                {cls.status || "Scheduled"}
              </span>
            } />
        </div>
        <div style={{ padding: "10px 20px", background: "#f8f9fa", borderRadius: "0 0 8px 8px", display: "flex", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "6px 16px", border: "1px solid #ccc", borderRadius: 3, fontSize: 13, cursor: "pointer" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 8, fontSize: 13 }}>
      <span style={{ fontWeight: 600, minWidth: 90, color: "#555" }}>{label}:</span>
      <span style={{ color: "#222" }}>{value}</span>
    </div>
  );
}

// ─── Class chip ───────────────────────────────────────────────────────────────
function ClassChip({ cls, onClick }: { cls: ScheduledClass; onClick: () => void }) {
  const color = getStatusColor(cls.status);
  const label = cls.subject || cls.course || cls.crs_title || cls.subject_name || "Class";
  return (
    <div onClick={onClick}
      style={{
        background: color.bg, color: color.text, border: `1px solid ${color.border}`,
        borderRadius: 3, padding: "2px 5px", fontSize: 11, marginBottom: 2, cursor: "pointer",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        maxWidth: "100%",
      }}
      title={`${label} · ${cls.start_time || ""} – ${cls.end_time || ""}`}>
      {cls.start_time && <span style={{ opacity: 0.75, marginRight: 3 }}>{cls.start_time}</span>}{label}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
const TimetableCalendarPage: React.FC = () => {
  // ── Filter state ───────────────────────────────────────────────────────
  const [curriculums, setCurriculums] = useState<CurriculumOption[]>([]);
  const [terms, setTerms] = useState<TermOption[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [sections, setSections] = useState<SectionOption[]>([]);

  const [selectedCurriculum, setSelectedCurriculum] = useState("");
  const [selectedTerm, setSelectedTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedSectionName, setSelectedSectionName] = useState("");

  // ── Calendar state ─────────────────────────────────────────────────────
  const [view, setView] = useState<CalendarView>("month");
  const [currentDate, setCurrentDate] = useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; });
  const [focusedDate, setFocusedDate] = useState<Date>(new Date());
  const [classes, setClasses] = useState<ScheduledClass[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ScheduledClass | null>(null);

  // ── Load curriculums ───────────────────────────────────────────────────
  useEffect(() => {
    axiosInstance.get("/api/v1/manage-quiz/meta/curriculums")
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setCurriculums(Array.isArray(d) ? d.map((x: any) => ({
          id: x.academic_batch_id,
          label: x.academic_batch_desc || `${x.academic_year}`,
        })) : []);
      }).catch(() => {});
  }, []);

  // ── Cascade Effect: Curriculum → Terms ────────────────────────────────
  useEffect(() => {
    setSelectedTerm(""); setSelectedCourse(""); setSelectedSection(""); setSelectedSectionName("");
    setTerms([]); setCourses([]); setSections([]);
    if (!selectedCurriculum) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/terms", { params: { academic_batch_id: Number(selectedCurriculum) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setTerms(Array.isArray(d) ? d.map((x: any) => ({ id: x.semester_id, label: `${x.semester} - ${x.semester_desc}` })) : []);
      }).catch(() => {});
  }, [selectedCurriculum]);

  // ── Cascade Effect: Term → Courses ────────────────────────────────────
  useEffect(() => {
    setSelectedCourse(""); setSelectedSection(""); setSelectedSectionName(""); setCourses([]); setSections([]);
    if (!selectedTerm) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/courses", { params: { academic_batch_id: Number(selectedCurriculum), semester_id: Number(selectedTerm) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setCourses(Array.isArray(d) ? d.map((x: any) => ({ id: x.crs_id, label: `${x.crs_code} - ${x.crs_title}` })) : []);
      }).catch(() => {});
  }, [selectedTerm]);

  // ── Cascade Effect: Course → Sections ────────────────────────────────
  useEffect(() => {
    setSelectedSection(""); setSelectedSectionName(""); setSections([]);
    if (!selectedCourse) return;
    axiosInstance.get("/api/v1/manage-quiz/meta/sections", { params: { academic_batch_id: Number(selectedCurriculum), semester_id: Number(selectedTerm) } })
      .then((r: any) => {
        const d = r.data?.data ?? r.data;
        setSections(Array.isArray(d) ? d.map((x: any) => ({ id: x.section_id, label: x.section })) : []);
      }).catch(() => {});
  }, [selectedCourse]);

  // ── Fetch classes when section changes ────────────────────────────────
  useEffect(() => {
    if (!selectedSection || !selectedSectionName) { setClasses([]); return; }
    fetchClasses();
  }, [selectedSection, selectedSectionName]);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const r = await axiosInstance.get<any>("/api/v1/timetable/scheduled-classes", {
        params: { section: selectedSectionName }
      });
      // Backend returns array directly (list endpoint with response_model=List[ScheduledClassOut])
      const d = r.data;
      const arr = Array.isArray(d) ? d : (Array.isArray(d?.data) ? d.data : []);
      setClasses(arr);
    } catch {
      toast.error("Failed to load scheduled classes.");
      setClasses([]);
    } finally { setLoading(false); }
  }, [selectedSection, selectedSectionName]);

  // ── Classes by date lookup ────────────────────────────────────────────
  const classesByDate = useMemo(() => {
    const map: Record<string, ScheduledClass[]> = {};
    classes.forEach(c => {
      if (!c.date) return;
      const key = c.date.substring(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push(c);
    });
    return map;
  }, [classes]);

  const getClassesForDate = (d: Date) => {
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return classesByDate[key] || [];
  };

  // ── Navigation ────────────────────────────────────────────────────────
  const navigate = (dir: 1 | -1) => {
    if (view === "month") {
      setCurrentDate(d => {
        const n = new Date(d);
        n.setMonth(n.getMonth() + dir);
        return n;
      });
    } else if (view === "week") {
      setCurrentDate(d => addDays(d, dir * 7));
    } else {
      setCurrentDate(d => addDays(d, dir));
    }
  };

  const goToday = () => setCurrentDate(new Date());

  // ── Calendar label ────────────────────────────────────────────────────
  const calendarLabel = useMemo(() => {
    if (view === "month") return `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    if (view === "week") {
      const ws = startOfWeek(currentDate);
      const we = addDays(ws, 6);
      if (ws.getMonth() === we.getMonth())
        return `${MONTH_NAMES[ws.getMonth()]} ${ws.getDate()} – ${we.getDate()}, ${ws.getFullYear()}`;
      return `${MONTH_NAMES[ws.getMonth()]} ${ws.getDate()} – ${MONTH_NAMES[we.getMonth()]} ${we.getDate()}, ${ws.getFullYear()}`;
    }
    return `${DAY_NAMES_SHORT[(currentDate.getDay() + 6) % 7]}, ${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getDate()}, ${currentDate.getFullYear()}`;
  }, [view, currentDate]);

  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const selectStyle: React.CSSProperties = { border: "1px solid #ccc", borderRadius: 3, padding: "5px 8px", fontSize: 13, width: "100%", background: "#fff" };
  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: "#333", marginBottom: 3, display: "block" };

  // ── Month view ────────────────────────────────────────────────────────
  const renderMonth = () => {
    const grid = getMonthGrid(currentDate.getFullYear(), currentDate.getMonth());
    return (
      <div>
        {/* Day headers */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderTop: "1px solid #ddd", borderLeft: "1px solid #ddd" }}>
          {DAY_NAMES_SHORT.map(d => (
            <div key={d} style={{ padding: "6px 0", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#555", background: "#f1f3f5", borderRight: "1px solid #ddd", borderBottom: "1px solid #ddd" }}>{d}</div>
          ))}
        </div>
        {/* Weeks */}
        {grid.map((week, wi) => (
          <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderLeft: "1px solid #ddd" }}>
            {week.map((day, di) => {
              const dayClasses = day ? getClassesForDate(day) : [];
              const isToday = day ? isSameDay(day, today) : false;
              const isCurrMonth = day ? day.getMonth() === currentDate.getMonth() : true;
              return (
                <div key={di}
                  style={{
                    minHeight: 80, borderRight: "1px solid #ddd", borderBottom: "1px solid #ddd",
                    padding: 4, background: isToday ? "#eff6ff" : "#fff",
                    opacity: isCurrMonth ? 1 : 0.4,
                  }}>
                  {day && (
                    <>
                      <div style={{
                        fontSize: 12, fontWeight: isToday ? 700 : 400,
                        width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                        background: isToday ? "#2563eb" : "transparent", color: isToday ? "#fff" : "#333",
                        marginBottom: 2, cursor: "pointer",
                      }}
                        onClick={() => { setCurrentDate(day); setView("day"); }}>
                        {day.getDate()}
                      </div>
                      {dayClasses.slice(0, 3).map(cls => (
                        <ClassChip key={cls.id} cls={cls} onClick={() => setSelectedClass(cls)} />
                      ))}
                      {dayClasses.length > 3 && (
                        <div style={{ fontSize: 10, color: "#888", paddingLeft: 2, cursor: "pointer" }}
                          onClick={() => { setCurrentDate(day); setView("day"); }}>
                          +{dayClasses.length - 3} more
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  // ── Week view ─────────────────────────────────────────────────────────
  const renderWeek = () => {
    const ws = startOfWeek(currentDate);
    const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    return (
      <div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderTop: "1px solid #ddd", borderLeft: "1px solid #ddd" }}>
          {days.map(day => (
            <div key={day.toISOString()} style={{ borderRight: "1px solid #ddd", borderBottom: "1px solid #ddd", padding: "6px 8px", background: isSameDay(day, today) ? "#eff6ff" : "#f8f9fa", textAlign: "center" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#666" }}>{DAY_NAMES_SHORT[(day.getDay() + 6) % 7]}</div>
              <div style={{
                fontSize: 18, fontWeight: 700,
                color: isSameDay(day, today) ? "#2563eb" : "#222",
                cursor: "pointer",
              }} onClick={() => { setCurrentDate(day); setView("day"); }}>
                {day.getDate()}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderLeft: "1px solid #ddd" }}>
          {days.map(day => {
            const dayClasses = getClassesForDate(day);
            return (
              <div key={day.toISOString()} style={{ minHeight: 150, borderRight: "1px solid #ddd", borderBottom: "1px solid #ddd", padding: 4, background: isSameDay(day, today) ? "#f0f7ff" : "#fff" }}>
                {dayClasses.length === 0 && <p style={{ fontSize: 11, color: "#ccc", textAlign: "center", marginTop: 20 }}>No classes</p>}
                {dayClasses.map(cls => (
                  <ClassChip key={cls.id} cls={cls} onClick={() => setSelectedClass(cls)} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ── Day view ──────────────────────────────────────────────────────────
  const renderDay = () => {
    const dayClasses = getClassesForDate(currentDate);
    // Sort by start_time
    const sorted = [...dayClasses].sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));

    return (
      <div style={{ padding: 16 }}>
        {sorted.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#aaa", fontSize: 14 }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📅</div>
            <p>No scheduled classes for this day.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {sorted.map(cls => {
              const color = getStatusColor(cls.status);
              const label = cls.subject || cls.course || cls.crs_title || cls.subject_name || "Class";
              return (
                <div key={cls.id} onClick={() => setSelectedClass(cls)}
                  style={{ display: "flex", gap: 12, alignItems: "flex-start", background: color.bg, border: `1px solid ${color.border}`, borderRadius: 6, padding: "10px 14px", cursor: "pointer" }}>
                  <div style={{ fontSize: 12, color: color.text, fontWeight: 600, minWidth: 90 }}>
                    {cls.start_time || "—"}<br />
                    <span style={{ fontWeight: 400, opacity: 0.8 }}>{cls.end_time}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, color: color.text, fontSize: 13 }}>{label}</div>
                    {cls.room && <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>📍 {cls.room}</div>}
                    {cls.instructor && <div style={{ fontSize: 12, color: "#666" }}>👤 {cls.instructor}</div>}
                  </div>
                  <div>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 3, background: "#fff", color: color.text, border: `1px solid ${color.border}`, fontWeight: 600 }}>
                      {cls.status || "Scheduled"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ padding: 16, fontFamily: "Arial, sans-serif" }}>
      {/* ── Page header ── */}
      <div style={{ background: "#2c3e50", color: "#fff", padding: "10px 16px", borderRadius: "4px 4px 0 0", fontWeight: 600, fontSize: 14 }}>
        Timetable Calendar
      </div>

      <div style={{ border: "1px solid #ddd", borderTop: "none", background: "#fff" }}>
        {/* ── Filter Row ── */}
        <div style={{ padding: 16, borderBottom: "1px solid #eee" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12, alignItems: "end" }}>
            <div>
              <label style={labelStyle}>Curriculum: <span style={{ color: "red" }}>*</span></label>
              <select style={selectStyle} value={selectedCurriculum} onChange={e => setSelectedCurriculum(e.target.value)}>
                <option value="">Select Curriculum</option>
                {curriculums.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Term: <span style={{ color: "red" }}>*</span></label>
              <select style={selectStyle} value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} disabled={!selectedCurriculum}>
                <option value="">Select Term</option>
                {terms.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Course: <span style={{ color: "red" }}>*</span></label>
              <select style={selectStyle} value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} disabled={!selectedTerm}>
                <option value="">Select Course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Section: <span style={{ color: "red" }}>*</span></label>
              <select style={selectStyle} value={selectedSection} onChange={e => {
                const opt = sections.find(s => String(s.id) === e.target.value);
                setSelectedSection(e.target.value);
                setSelectedSectionName(opt?.label ?? "");
              }} disabled={!selectedCourse}>
                <option value="">Select Section</option>
                {sections.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ── Calendar Toolbar ── */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", borderBottom: "1px solid #eee", flexWrap: "wrap", gap: 8 }}>
          {/* Nav buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button onClick={() => navigate(-1)}
              style={{ border: "1px solid #ccc", borderRadius: 3, padding: "4px 10px", cursor: "pointer", background: "#fff", fontSize: 15 }}>
              ‹
            </button>
            <button onClick={() => navigate(1)}
              style={{ border: "1px solid #ccc", borderRadius: 3, padding: "4px 10px", cursor: "pointer", background: "#fff", fontSize: 15 }}>
              ›
            </button>
            <button onClick={goToday}
              style={{ border: "1px solid #ccc", borderRadius: 3, padding: "4px 10px", cursor: "pointer", background: "#fff", fontSize: 13, fontWeight: 600 }}>
              today
            </button>
          </div>

          {/* Title */}
          <div style={{ fontSize: 16, fontWeight: 700, color: "#2c3e50", flex: 1, textAlign: "center" }}>
            {calendarLabel}
            {loading && <span style={{ fontSize: 12, color: "#888", marginLeft: 8 }}>Loading...</span>}
          </div>

          {/* View toggles */}
          <div style={{ display: "flex", border: "1px solid #ccc", borderRadius: 3, overflow: "hidden" }}>
            {(["month", "week", "day"] as CalendarView[]).map(v => (
              <button key={v} onClick={() => setView(v)}
                style={{
                  padding: "4px 14px", border: "none", cursor: "pointer", fontSize: 13,
                  background: view === v ? "#2c3e50" : "#fff",
                  color: view === v ? "#fff" : "#333",
                  fontWeight: view === v ? 600 : 400,
                  borderRight: v !== "day" ? "1px solid #ccc" : "none",
                }}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* ── Calendar Body ── */}
        <div style={{ minHeight: 400 }}>
          {!selectedSection && !loading && (
            <div style={{ textAlign: "center", padding: "40px 0", color: "#aaa", fontSize: 14 }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>📅</div>
              <p>Select a Section above to view the timetable.</p>
            </div>
          )}
          {selectedSection && !loading && view === "month" && renderMonth()}
          {selectedSection && !loading && view === "week" && renderWeek()}
          {selectedSection && !loading && view === "day" && renderDay()}
        </div>

        {/* ── Legend ── */}
        {selectedSection && (
          <div style={{ padding: "8px 16px", borderTop: "1px solid #eee", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#555" }}>Status:</span>
            {Object.entries(STATUS_COLORS).map(([key, color]) => key !== "default" && (
              <span key={key} style={{ fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 2, background: color.bg, border: `1px solid ${color.border}` }} />
                <span style={{ color: "#555", textTransform: "capitalize" }}>{key}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ═══ Slot Detail Modal ═══ */}
      {selectedClass && <SlotDetailModal cls={selectedClass} onClose={() => setSelectedClass(null)} />}
    </div>
  );
};

export default TimetableCalendarPage;
