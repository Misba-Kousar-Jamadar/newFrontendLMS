import React, { useState, useEffect } from "react";
import { timetableApi } from "../../../../api/timetableApi";
import { scheduleClassApi } from "../../../../api/scheduleClassApi";
import ScheduleClassModal from "./ScheduleClassModal";
import { Trash2 } from "lucide-react";

const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TimetableListPage: React.FC = () => {
  const departments = [
    { id: 1, name: "Computer Science" },
    { id: 2, name: "Electronics" },
    { id: 3, name: "Mechanical" },
  ];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [timetableData, setTimetableData] = useState<any[]>([]);

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [showScheduleClassModal, setShowScheduleClassModal] = useState(false);
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  const fetchTimetable = async () => {
    setLoading(true);
    try {
      const res = await scheduleClassApi.getAll();
      if (res.success && res.data) {
        setTimetableData(res.data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load timetable data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  const handleDelete = async (id: any) => {
    if (window.confirm("Are you sure you want to delete this scheduled class?")) {
      try {
        await scheduleClassApi.delete(id);
        fetchTimetable();
      } catch (err) {
        console.error("Delete failed", err);
      }
    }
  };

  const handleExportPDF = async () => {
    try {
      const academic_batch_id = 1;
      const semester_id = selectedSemester || 1;

      const url = `${process.env.REACT_APP_API_URL}/api/v1/comman_function/timetable/export-pdf?academic_batch_id=${academic_batch_id}&semester_id=${semester_id}`;

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "timetable.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed", error);
      setError("Failed to export timetable PDF");
    }
  };

  return (
    <div style={pageStyle}>
      {error && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            color: "#991b1b",
            padding: "10px",
            borderRadius: "6px",
            marginBottom: "15px",
          }}
        >
          {error}
        </div>
      )}
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ margin: 0, fontSize: "24px", fontWeight: 600 }}>
          📅 Timetable Management
        </h1>
        <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: "14px" }}>
          View and manage class schedules for each department and semester.
        </p>
      </div>

      {/* Filters */}
      <div style={filterCard}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <label
            style={{ fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}
          >
            Department
          </label>
          <select
            style={selectStyle}
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <label
            style={{ fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}
          >
            Semester
          </label>
          <select
            style={selectStyle}
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
          >
            <option value="">Select Semester</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
            <option value="3">Semester 3</option>
            <option value="4">Semester 4</option>
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <label
            style={{ fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}
          >
            Section
          </label>
          <select
            style={selectStyle}
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
          >
            <option value="">Select Section</option>
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
          </select>
        </div>
        <button style={applyBtn} onClick={fetchTimetable}>
          Apply
        </button>
      </div>

      {/* Table */}
      <div style={{ marginBottom: "15px", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px" }}>
        <button
          style={{
            backgroundColor: "#2563eb",
            color: "#fff",
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
            fontWeight: 500
          }}
          onClick={() => setShowScheduleClassModal(true)}
        >
          📅 Schedule Class
        </button>
      </div>

      {/* Calendar Grid View */}
      <div style={tableWrapper}>
        <div style={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
          {/* Time Column */}
          <div style={{ width: '80px', flexShrink: 0, backgroundColor: '#f9fafb', borderRight: '1px solid #e5e7eb' }}>
            <div style={{ height: '50px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#8b8c8d' }}></div>
            {TIME_SLOTS.map((time) => (
              <div key={time} style={{ height: '80px', borderBottom: '1px solid #e5e7eb', padding: '8px', fontSize: '11px', color: '#4b5563', textAlign: 'right', fontWeight: 500 }}>
                {formatTimeToAMPM(time)}
              </div>
            ))}
          </div>

          {/* Days Columns */}
          {DAYS.map((day) => (
            <div key={day} style={{ flex: 1, borderRight: '1px solid #e5e7eb', position: 'relative' }}>
              <div style={{ height: '50px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#8b8c8d', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px' }}>
                {day}
              </div>

              <div style={{ position: 'relative', height: `${TIME_SLOTS.length * 80}px` }}>
                {TIME_SLOTS.map((time, idx) => (
                  <div key={`${day}-${time}`} style={{ height: '80px', borderBottom: '1px solid #f3f4f6', boxSizing: 'border-box' }}></div>
                ))}

                {/* Render classes for this day */}
                {timetableData.filter(cls => cls.day === day).map((cls, idx) => {
                  // Parse start time (e.g. "06:00", "14:30")
                  const startTimeStr = cls.startTime || "09:00";
                  const endTimeStr = cls.endTime || "10:00";

                  const startParts = startTimeStr.split(':');
                  const endParts = endTimeStr.split(':');

                  const startHour = parseInt(startParts[0]) + parseInt(startParts[1] || '0') / 60;
                  const endHour = parseInt(endParts[0]) + parseInt(endParts[1] || '0') / 60;

                  // Calculate position relative to 06:00 AM (which is hour 6)
                  const topOffset = (startHour - 6) * 80;
                  const duration = endHour - startHour;
                  const heightPixels = Math.max(duration * 80, 40);

                  return (
                    <div key={cls.id || idx} style={{
                      position: 'absolute',
                      top: `${topOffset}px`,
                      left: '4px',
                      right: '4px',
                      height: `${heightPixels - 4}px`,
                      backgroundColor: '#fef08a', // yellow-200
                      borderRadius: '4px',
                      padding: '6px',
                      fontSize: '10px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                      overflow: 'hidden',
                      borderLeft: '3px solid #eab308', // yellow-500
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2px' }}>
                        <div style={{ fontWeight: 'bold', color: '#854d0e', fontSize: '11px' }}>
                          {formatTimeToAMPM(startTimeStr)} - {formatTimeToAMPM(endTimeStr)}
                        </div>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(cls.id); }}
                            style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', color: '#dc2626' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                      <div style={{ color: '#422006', fontWeight: 600, marginBottom: '2px' }}>{cls.course}</div>
                      <div style={{ color: '#713f12', marginBottom: '1px' }}>Sec: {cls.section || 'N/A'}</div>
                      <div style={{ color: '#713f12', marginBottom: '1px' }}>Type: {cls.courseType || 'Theory'}</div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Schedule Class Modal */}
      <ScheduleClassModal
        show={showScheduleClassModal}
        onClose={() => setShowScheduleClassModal(false)}
        onSave={async (data) => {
          console.log("Saving schedule data:", data);
          try {
            for (const d of data.days) {
              await scheduleClassApi.saveSchedule({
                courseType: data.courseType,
                course: data.course,
                section: data.batch,
                location: "TBD",
                day: d.name,
                startTime: d.startTime,
                endTime: d.endTime,
                time: `${d.startTime} - ${d.endTime}`
              });
            }
            fetchTimetable();
            setShowScheduleClassModal(false);
          } catch (error) {
            console.error("Failed to save schedule:", error);
            setError("Failed to save schedule");
          }
        }}
      />
    </div>
  );
};

// Helper to convert "06:00" to "06:00 AM"
const formatTimeToAMPM = (timeStr: string) => {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const num = hour % 12 || 12;
  return `${num.toString().padStart(2, '0')}:${m || '00'} ${ampm}`;
};

const pageStyle: React.CSSProperties = {
  padding: "24px",
  backgroundColor: "#f9fafb",
  minHeight: "100vh",
};

const filterCard: React.CSSProperties = {
  display: "flex",
  gap: "20px",
  padding: "20px",
  backgroundColor: "#fff",
  borderRadius: "10px",
  marginBottom: "24px",
  alignItems: "flex-end",
  flexWrap: "wrap",
  boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
};

const selectStyle: React.CSSProperties = {
  padding: "8px",
  minWidth: "160px",
};

const applyBtn: React.CSSProperties = {
  padding: "8px 16px",
  backgroundColor: "#2563eb",
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};

const tableWrapper: React.CSSProperties = {
  backgroundColor: "#fff",
  borderRadius: "8px",
  padding: "16px",
  boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
};

const thStyle: React.CSSProperties = {
  textAlign: "left",
  padding: "10px",
  borderBottom: "1px solid #e5e7eb",
  backgroundColor: "#f3f4f6",
};

const tdStyle: React.CSSProperties = {
  padding: "12px",
  borderBottom: "1px solid #e5e7eb",
  transition: "background-color 0.2s",
};

const editBtn: React.CSSProperties = {
  padding: "6px 12px",
  backgroundColor: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};

const popupOverlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(0,0,0,0.4)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const popupBox: React.CSSProperties = {
  backgroundColor: "#fff",
  padding: "20px",
  width: "320px",
  borderRadius: "8px",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "8px",
  marginTop: "10px",
};

const cancelBtn: React.CSSProperties = {
  padding: "6px 12px",
  marginRight: "10px",
};

const saveBtn: React.CSSProperties = {
  padding: "6px 12px",
  backgroundColor: "#2563eb",
  color: "#fff",
  border: "none",
};

export default TimetableListPage;
