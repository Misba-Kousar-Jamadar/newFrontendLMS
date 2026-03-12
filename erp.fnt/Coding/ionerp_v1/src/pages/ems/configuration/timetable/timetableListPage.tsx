import React, { useState } from "react";

const TimetableListPage: React.FC = () => {

    const departments = [
        { id: 1, name: "Computer Science" },
        { id: 2, name: "Electronics" },
        { id: 3, name: "Mechanical" },
    ];

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [timetableData, setTimetableData] = useState([
        { id: 1, day: "Monday", time: "9:00 - 10:00", subject: "Data Structures", faculty: "Dr. Rao", room: "C-101" },
        { id: 2, day: "Monday", time: "10:00 - 11:00", subject: "DBMS", faculty: "Ms. Anita", room: "C-102" },
        { id: 3, day: "Tuesday", time: "9:00 - 10:00", subject: "Operating Systems", faculty: "Dr. Kumar", room: "C-201" },
        { id: 4, day: "Wednesday", time: "11:00 - 12:00", subject: "Computer Networks", faculty: "Mr. Suresh", room: "C-301" },
        { id: 5, day: "Thursday", time: "2:00 - 3:00", subject: "Software Engineering", faculty: "Ms. Pooja", room: "C-105" },
    ]);

    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [editingRow, setEditingRow] = useState<any>(null);

    const [selectedCourse, setSelectedCourse] = useState("");
    const [selectedSemester, setSelectedSemester] = useState("");
    const [selectedSection, setSelectedSection] = useState("");
    const handleApply = () => {
        console.log("Department:", selectedDepartment);
        console.log("Course:", selectedCourse);
        console.log("Semester:", selectedSemester);
        console.log("Section:", selectedSection);
    };


    return (
        <div style={pageStyle}>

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
            <h1 style={{ marginBottom: "20px" }}>Manage Timetable</h1>

            {/* Filters */}
            <div style={filterCard}>
                <select style={selectStyle} value={selectedDepartment} onChange={(e) => setSelectedDepartment(e.target.value)}>
                    <option value="">Select Department</option>
                    {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>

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
                <button style={applyBtn} onClick={handleApply}>
                    Apply
                </button>
            </div>

            {/* Table */}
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
                        {timetableData.length === 0 ? (
                            <tr>
                                <td colSpan={6} style={{ textAlign: "center", padding: "20px" }}>
                                    No timetable records found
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
                            <button style={cancelBtn} onClick={() => setShowEditPopup(false)}>Cancel</button>
                            <button
                                style={saveBtn}
                                onClick={() => {
                                    const updated = timetableData.map((item) =>
                                        item.id === editingRow.id ? editingRow : item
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
        </div>
    );
};



const pageStyle: React.CSSProperties = {
    padding: "24px",
    backgroundColor: "#f9fafb",
    minHeight: "100vh",
};

const filterCard: React.CSSProperties = {
    display: "flex",
    gap: "16px",
    padding: "16px",
    backgroundColor: "#fff",
    borderRadius: "8px",
    marginBottom: "20px",
    alignItems: "center",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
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
    padding: "10px",
    borderBottom: "1px solid #e5e7eb",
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
