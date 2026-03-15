import React, { useState, useEffect } from "react";
<<<<<<< HEAD
import api from "../../../../utils/api";
=======
import ScheduleClassModal from "./ScheduleClassModal";
import { scheduleClassApi } from "../../../../api/scheduleClassApi";
import { Trash2 } from "lucide-react";
import { TimetableOptionsDropdown, CopyClassDayModal, DeleteTimetableModal } from "../../../../components/TimetableOptions";
import { toast } from "react-toastify";

const TIME_SLOTS = [
    "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
    "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"
];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
>>>>>>> 35384e445f9f8725f59bb45b7005755cdd88e90b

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
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editingRow, setEditingRow] = useState<any>(null);
  const [showTimetableModal, setShowTimetableModal] = useState(false);

<<<<<<< HEAD
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  const fetchTimetable = async () => {
    try {
      setLoading(true);
=======
    const [timetableData, setTimetableData] = useState<any[]>([]);

    // Modal states
    const [showCopyModal, setShowCopyModal] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id: any) => {
        if (window.confirm("Are you sure you want to delete this scheduled class?")) {
            try {
                await scheduleClassApi.delete(id);
                fetchData();
            } catch (err) {
                console.error("Delete failed", err);
            }
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await scheduleClassApi.getAll();
            if (res.success && res.data) {
                setTimetableData(res.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [showScheduleClassModal, setShowScheduleClassModal] = useState(false);
>>>>>>> 35384e445f9f8725f59bb45b7005755cdd88e90b

      const response = await api.get(
        "http://127.0.0.1:8000/api/v1/timetable/timetables",
        {
          params: {
            term: selectedSemester || "1",
            section: selectedSection || "A",
          },
        },
      );

<<<<<<< HEAD
      setTimetableData(response.data as any[]);
    } catch (error) {
      console.error("Error fetching timetable:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchTimetable();
  }, []);
=======
    const handleCopyClassDay = async (sourceDate: string, targetDate: string) => {
        try {
            // Get classes for source date
            const sourceClasses = timetableData.filter(cls => cls.date === sourceDate);
            
            if (sourceClasses.length === 0) {
                toast.info('No classes found on the source date');
                return;
            }

            // Copy classes to target date
            const copiedClasses = sourceClasses.map(cls => ({
                ...cls,
                id: undefined,
                date: targetDate,
                createdAt: new Date().toISOString()
            }));

            // Save each copied class
            for (const classData of copiedClasses) {
                await scheduleClassApi.saveSchedule(classData);
            }

            toast.success(`Copied ${sourceClasses.length} classes from ${sourceDate} to ${targetDate}`);
            fetchData();
        } catch (error) {
            toast.error('Failed to copy classes');
        }
    };

    const handleResetTimetable = async (resetDate: string) => {
        try {
            // Get classes for the specified date
            const classesToDelete = timetableData.filter(cls => cls.date === resetDate);
            
            if (classesToDelete.length === 0) {
                toast.info('No classes found on the specified date');
                return;
            }

            // Delete each class
            for (const classData of classesToDelete) {
                await scheduleClassApi.delete(classData.id);
            }

            toast.success(`Reset timetable for ${resetDate}. Deleted ${classesToDelete.length} classes.`);
            fetchData();
        } catch (error) {
            toast.error('Failed to reset timetable');
        }
    };

    const handleDeleteTimetable = async (deleteOption: string, dateRange?: { startDate: string; endDate: string }) => {
        try {
            let classesToDelete: any[] = [];
            
            if (deleteOption === 'all') {
                classesToDelete = timetableData;
            } else if (deleteOption === 'range' && dateRange) {
                classesToDelete = timetableData.filter(cls => 
                    cls.date >= dateRange.startDate && cls.date <= dateRange.endDate
                );
            }

            if (classesToDelete.length === 0) {
                toast.info('No classes found to delete');
                return;
            }

            // Delete each class
            for (const classData of classesToDelete) {
                await scheduleClassApi.delete(classData.id);
            }

            toast.success(`Deleted ${classesToDelete.length} classes`);
            fetchData();
        } catch (error) {
            toast.error('Failed to delete timetable');
        }
    };

>>>>>>> 35384e445f9f8725f59bb45b7005755cdd88e90b

  const handleApply = () => {
    fetchTimetable();
  };

<<<<<<< HEAD
  const handleExportPDF = async () => {
    try {
      const academic_batch_id = 1;
      const semester_id = selectedSemester || 1;
=======
            {error && (
                <div style={{
                    backgroundColor: "#fee2e2",
                    color: "#991b1b",
                    padding: "10px",
                    borderRadius: "6px",
                    marginBottom: "15px"
                }}>
                    {error}
                </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                <h1 style={{ marginBottom: "0" }}>Manage Timetable</h1>
                <div style={{ display: "flex", gap: "10px" }}>
                    <TimetableOptionsDropdown
                        onCopyClassDay={() => setShowCopyModal(true)}
                        onResetTimetableDate={() => setShowResetModal(true)}
                        onDeleteTimetable={() => setShowDeleteModal(true)}
                    />
                    <button
                        style={{ ...applyBtn, backgroundColor: "#2563eb", fontWeight: 500 }}
                        onClick={() => setShowScheduleClassModal(true)}
                    >
                        📅 Schedule Class
                    </button>
                </div>
            </div>
>>>>>>> 35384e445f9f8725f59bb45b7005755cdd88e90b

      const url = `http://127.0.0.1:8000/api/v1/comman_function/timetable/export-pdf?academic_batch_id=${academic_batch_id}&semester_id=${semester_id}`;

      const response = await fetch(url);

      const blob = await response.blob();

      const downloadUrl = window.URL.createObjectURL(blob);

<<<<<<< HEAD
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "timetable.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Export failed", error);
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
=======
            {/* Calendar Grid View */}
            <div style={tableWrapper}>
                <div style={{ display: 'flex', border: '1px solid #e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
                    {/* Time Column */}
                    <div style={{ width: '80px', flexShrink: 0, backgroundColor: '#f9fafb', borderRight: '1px solid #e5e7eb' }}>
                        <div style={{ height: '50px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#8b8c8d' }}></div>
                        {TIME_SLOTS.map((time) => (
                            <div key={time} style={{ height: '80px', borderBottom: '1px solid #e5e7eb', padding: '8px', fontSize: '11px', color: '#4b5563', textAlign: 'right', fontWeight: 500 }}>
                                {time}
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
                        setShowScheduleClassModal(false);
                        fetchData();
                    } catch (error) {
                        console.error("Failed to save schedule:", error);
                    }
                }}
            />

            {/* Options Modals */}
            <CopyClassDayModal
                isOpen={showCopyModal}
                onClose={() => setShowCopyModal(false)}
                onCopyComplete={(success, message) => {
                    console.log('Copy completed:', { success, message });
                }}
            />

            <DeleteTimetableModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onDeleteComplete={(success, message) => {
                    console.log('Delete completed:', { success, message });
                }}
            />
>>>>>>> 35384e445f9f8725f59bb45b7005755cdd88e90b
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
            Course
          </label>
          <select
            style={selectStyle}
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">Select Course</option>
            <option value="BCA">BCA</option>
            <option value="BSc">B.Sc</option>
            <option value="BTech">B.Tech</option>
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
        <button style={applyBtn} onClick={handleApply}>
          Apply
        </button>
      </div>

      {/* Table */}
      <div style={{ marginBottom: "15px", textAlign: "right" }}>
        <button
          style={{
            backgroundColor: "#4f46e5",
            color: "#fff",
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
          }}
          onClick={() => setShowTimetableModal(true)}
        >
          View Timetable
        </button>
      </div>

      <div style={tableWrapper}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Day</th>
              <th style={thStyle}>Time</th>
              <th style={thStyle}>Subject</th>
              <th style={thStyle}>Faculty</th>
              <th style={thStyle}>Room</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: "center", padding: "30px" }}
                >
                  Loading timetable...
                </td>
              </tr>
            ) : timetableData.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: "center", padding: "40px" }}
                >
                  <div style={{ fontSize: "40px" }}>📅</div>
                  <div
                    style={{
                      fontWeight: "600",
                      fontSize: "18px",
                      marginTop: "10px",
                    }}
                  >
                    No Timetable Available
                  </div>
                  <div style={{ color: "#6b7280", marginTop: "6px" }}>
                    Select filters above and click Apply to load the timetable
                  </div>
                </td>
              </tr>
            ) : (
              timetableData.map((row) => (
                <tr
                  key={row.id}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#f9fafb")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "transparent")
                  }
                >
                  <td style={tdStyle}>{row.day}</td>
                  <td style={tdStyle}>{row.time}</td>
                  <td style={tdStyle}>{row.subject}</td>
                  <td style={tdStyle}>{row.faculty}</td>
                  <td style={tdStyle}>{row.room}</td>
                  <td style={tdStyle}>
                    <button
                      style={editBtn}
                      onClick={() => {
                        setEditingRow(row);
                        setShowEditPopup(true);
                      }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Popup */}
      {showEditPopup && (
        <div style={popupOverlay}>
          <div style={popupBox}>
            <h3>Edit Timetable</h3>

            <input
              style={inputStyle}
              value={editingRow?.subject || ""}
              onChange={(e) =>
                setEditingRow({ ...editingRow, subject: e.target.value })
              }
            />

            <input
              style={inputStyle}
              value={editingRow?.faculty || ""}
              onChange={(e) =>
                setEditingRow({ ...editingRow, faculty: e.target.value })
              }
            />

            <input
              style={inputStyle}
              value={editingRow?.time || ""}
              onChange={(e) =>
                setEditingRow({ ...editingRow, time: e.target.value })
              }
            />

            <input
              style={inputStyle}
              value={editingRow?.room || ""}
              onChange={(e) =>
                setEditingRow({ ...editingRow, room: e.target.value })
              }
            />

            <div style={{ textAlign: "right", marginTop: "15px" }}>
              <button style={cancelBtn} onClick={() => setShowEditPopup(false)}>
                Cancel
              </button>
              <button
                style={saveBtn}
                onClick={() => {
                  const updated = timetableData.map((item) =>
                    item.id === editingRow.id ? editingRow : item,
                  );

                  setTimetableData(updated);
                  setShowEditPopup(false);
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Timetable Modal */}
      {showTimetableModal && (
        <div style={popupOverlay}>
          <div style={{ ...popupBox, width: "600px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "15px",
              }}
            >
              <h3 style={{ fontSize: "18px", fontWeight: 600, margin: 0 }}>
                📅 Timetable Preview
              </h3>

              <button
                onClick={() => setShowTimetableModal(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "18px",
                  cursor: "pointer",
                }}
              >
                ✖
              </button>
            </div>
            <div
              style={{
                backgroundColor: "#f3f4f6",
                padding: "10px",
                borderRadius: "6px",
                marginBottom: "15px",
                fontSize: "14px",
              }}
            >
              <strong>Department:</strong>{" "}
              {selectedDepartment || "Not Selected"} &nbsp; | &nbsp;
              <strong>Course:</strong> {selectedCourse || "Not Selected"} &nbsp;
              | &nbsp;
              <strong>Semester:</strong> {selectedSemester || "Not Selected"}{" "}
              &nbsp; | &nbsp;
              <strong>Section:</strong> {selectedSection || "Not Selected"}
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={thStyle}>Day</th>
                  <th style={thStyle}>Time</th>
                  <th style={thStyle}>Subject</th>
                  <th style={thStyle}>Faculty</th>
                  <th style={thStyle}>Room</th>
                </tr>
              </thead>

              <tbody>
                {timetableData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ textAlign: "center", padding: "20px" }}
                    >
                      No timetable available
                    </td>
                  </tr>
                ) : (
                  timetableData.map((row) => (
                    <tr key={row.id}>
                      <td style={tdStyle}>{row.day}</td>
                      <td style={tdStyle}>{row.time}</td>
                      <td style={tdStyle}>{row.subject}</td>
                      <td style={tdStyle}>{row.faculty}</td>
                      <td style={tdStyle}>{row.room}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div style={{ marginTop: "20px", textAlign: "right" }}>
              <button
                style={{
                  padding: "6px 12px",
                  backgroundColor: "#16a34a",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  marginRight: "10px",
                  cursor: "pointer",
                }}
                onClick={() => {
                  if (timetableData.length === 0) {
                    alert("No timetable data to export");
                    return;
                  }
                  handleExportPDF();
                }}
              >
                Export PDF
              </button>

              <button
                style={cancelBtn}
                onClick={() => setShowTimetableModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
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
