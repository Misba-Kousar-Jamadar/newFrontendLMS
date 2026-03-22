import React, { useState, useEffect } from 'react';

interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email?: string;
  phone?: string;
  present: boolean;
  attendancePercentage?: number;
  attendanceStatus?: string;
  remark?: string;
  activityEvent?: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  subject: string;
  className: string;
  curriculum: string;
  term: string;
  section: string;
  activityEvent?: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  timestamp: string;
  faculty?: string;
  sessionType?: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  faculty: string;
  schedule: string;
}

interface ClassData {
  id: string;
  name: string;
  strength: number;
  department: string;
  semester: string;
}

interface Curriculum {
  id: string;
  name: string;
}

interface Term {
  id: string;
  name: string;
}

interface Section {
  id: string;
  name: string;
}

const SimpleAttendancePage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSessionType, setSelectedSessionType] = useState('lecture');
  const [selectedCurriculum, setSelectedCurriculum] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isMarkingAttendance, setIsMarkingAttendance] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'mark' | 'report' | 'analytics'>('mark');
  const [selectedReportPeriod, setSelectedReportPeriod] = useState('monthly');
  const [facultyName] = useState('Dr. John Smith');

  const curriculums: Curriculum[] = [
    { id: '1', name: 'BE in Civil Engg 2024' },
    { id: '2', name: 'BE in Mechanical Engg 2024' },
    { id: '3', name: 'BE in Computer Science 2024' },
  ];

  const terms: Term[] = [
    { id: '1', name: '1st Semester' },
    { id: '2', name: '2nd Semester' },
    { id: '3', name: '3rd Semester' },
  ];

  const sections: Section[] = [
    { id: '1', name: 'Section A' },
    { id: '2', name: 'Section B' },
    { id: '3', name: 'Section C' },
  ];

  const courses: Course[] = [
    { id: '1', name: 'Engineering Mechanics', code: 'EM101', faculty: 'Dr. John Smith', schedule: 'Mon-Wed-Fri 9:00-10:00 AM' },
    { id: '2', name: 'Engineering Mathematics', code: 'MATH101', faculty: 'Dr. Sarah Johnson', schedule: 'Tue-Thu 10:00-11:00 AM' },
    { id: '3', name: 'Engineering Physics', code: 'PHY101', faculty: 'Dr. Mike Wilson', schedule: 'Mon-Wed 2:00-3:00 PM' },
    { id: '4', name: 'Engineering Chemistry', code: 'CHEM101', faculty: 'Dr. Emily Brown', schedule: 'Tue-Thu 3:00-4:00 PM' },
    { id: '5', name: 'Computer Programming', code: 'CS101', faculty: 'Dr. Chris Davis', schedule: 'Fri 1:00-2:00 PM' },
  ];

  const classes: ClassData[] = [
    { id: '1', name: 'Class 10A', strength: 30, department: 'Science', semester: '5th' },
    { id: '2', name: 'Class 10B', strength: 28, department: 'Science', semester: '5th' },
    { id: '3', name: 'Class 11A', strength: 32, department: 'Science', semester: '6th' },
    { id: '4', name: 'Class 11B', strength: 29, department: 'Science', semester: '6th' },
    { id: '5', name: 'Class 12A', strength: 31, department: 'Science', semester: '7th' },
  ];

  const mockStudents: Student[] = [
    { id: '1', name: 'Ms. Aishwarya M.J', rollNumber: '1EW24CV001', email: 'aishwarya@example.com', phone: '9876543210', present: false, attendancePercentage: 85, attendanceStatus: 'Present', remark: 'On time', activityEvent: 'Regular Class' },
    { id: '2', name: 'Ms. Annapeorna B', rollNumber: '1EW24CV002', email: 'anna@example.com', phone: '9876543211', present: false, attendancePercentage: 92, attendanceStatus: 'Present', remark: 'On time', activityEvent: 'Regular Class' },
    { id: '3', name: 'Anusha K M', rollNumber: '1EW24CV003', email: 'anusha@example.com', phone: '9876543212', present: false, attendancePercentage: 78, attendanceStatus: 'Absent', remark: 'Sick leave', activityEvent: 'Regular Class' },
    { id: '4', name: 'Ms. Bhavya S', rollNumber: '1EW24CV004', email: 'bhavya@example.com', phone: '9876543213', present: false, attendancePercentage: 95, attendanceStatus: 'Present', remark: 'On time', activityEvent: 'Regular Class' },
    { id: '5', name: 'Chaitra M', rollNumber: '1EW24CV005', email: 'chaitra@example.com', phone: '9876543214', present: false, attendancePercentage: 88, attendanceStatus: 'Present', remark: 'Late by 5 mins', activityEvent: 'Regular Class' },
  ];

  const mockRecords: AttendanceRecord[] = [
    {
      id: '1',
      date: '2024-03-15',
      subject: 'Engineering Mechanics',
      className: 'Class 10A',
      curriculum: 'BE in Civil Engg 2024',
      term: '2nd Semester',
      section: 'Section B',
      activityEvent: 'Regular Class',
      totalStudents: 30,
      presentCount: 28,
      absentCount: 2,
      timestamp: '09:15 AM',
      faculty: 'Dr. John Smith',
      sessionType: 'Lecture'
    },
  ];

  useEffect(() => {
    setAttendanceRecords(mockRecords);
  }, []);

  const handleImportAttendance = () => {
    // Create a file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv,.xlsx,.xls';
    fileInput.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        alert(`Importing attendance from: ${file.name}`);
        // Here you would typically parse the file and update the students array
        // For now, just showing the file import functionality
      }
    };
    fileInput.click();
  };

  const handleStartAttendance = () => {
    if (!selectedDate || !selectedSubject || !selectedClass || !selectedCurriculum || !selectedTerm || !selectedSection) {
      alert('Please select all required fields: date, subject, class, curriculum, term, and section');
      return;
    }
    setIsMarkingAttendance(true);
    setStudents(mockStudents.map(student => ({ ...student, present: false })));
  };

  const handleStudentAttendance = (studentId: string) => {
    setStudents(prevStudents =>
      prevStudents.map(student =>
        student.id === studentId ? { ...student, present: !student.present } : student
      )
    );
  };

  const handleMarkAllPresent = () => {
    setStudents(prevStudents => prevStudents.map(student => ({ ...student, present: true })));
  };

  const handleMarkAllAbsent = () => {
    setStudents(prevStudents => prevStudents.map(student => ({ ...student, present: false })));
  };

  const handleSubmitAttendance = () => {
    const presentCount = students.filter(s => s.present).length;
    const absentCount = students.filter(s => !s.present).length;
    
    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      date: selectedDate,
      subject: selectedSubject,
      className: selectedClass,
      curriculum: selectedCurriculum,
      term: selectedTerm,
      section: selectedSection,
      activityEvent: 'Regular Class',
      totalStudents: students.length,
      presentCount,
      absentCount,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      faculty: facultyName,
      sessionType: selectedSessionType
    };

    setAttendanceRecords(prev => [newRecord, ...prev]);
    setIsMarkingAttendance(false);
    setSelectedSubject('');
    setSelectedClass('');
    setSelectedSessionType('lecture');
    setSelectedCurriculum('');
    setSelectedTerm('');
    setSelectedSection('');
    setStudents([]);
    alert('Attendance submitted successfully!');
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber.includes(searchTerm) ||
    (student.email && student.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const attendanceStats = {
    totalSessions: attendanceRecords.length,
    averageAttendance: attendanceRecords.length > 0 
      ? Math.round(attendanceRecords.reduce((acc, record) => acc + (record.presentCount / record.totalStudents) * 100, 0) / attendanceRecords.length)
      : 0,
    highestAttendance: attendanceRecords.length > 0
      ? Math.max(...attendanceRecords.map(record => (record.presentCount / record.totalStudents) * 100))
      : 0,
    lowestAttendance: attendanceRecords.length > 0
      ? Math.min(...attendanceRecords.map(record => (record.presentCount / record.totalStudents) * 100))
      : 0
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header Section */}
      <div style={{ backgroundColor: '#2c3e50', color: 'white', padding: '20px', borderRadius: '8px 8px 0 0', marginBottom: '0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '600', margin: 0 }}>Manage Student Attendance</h1>
            <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.8 }}>Mark and manage student attendance efficiently</p>
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#3498db' }}>{attendanceStats.totalSessions}</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Total Sessions</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#27ae60' }}>{attendanceStats.averageAttendance}%</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Average</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#e74c3c' }}>{attendanceStats.lowestAttendance}%</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Lowest</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f39c12' }}>{attendanceStats.highestAttendance}%</div>
              <div style={{ fontSize: '12px', opacity: 0.8 }}>Highest</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '0 0 8px 8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        {!isMarkingAttendance ? (
          <div>
            {/* Form Section */}
            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e9ecef' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>Select Attendance Parameters</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Curriculum *</label>
                  <select
                    value={selectedCurriculum}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedCurriculum(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  >
                    <option value="">Select curriculum</option>
                    {curriculums.map(curriculum => (
                      <option key={curriculum.id} value={curriculum.name}>
                        {curriculum.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Term *</label>
                  <select
                    value={selectedTerm}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  >
                    <option value="">Select term</option>
                    {terms.map(term => (
                      <option key={term.id} value={term.name}>
                        {term.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Course *</label>
                  <select
                    value={selectedSubject}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSubject(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  >
                    <option value="">Select course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.name}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Section *</label>
                  <select
                    value={selectedSection}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedSection(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  >
                    <option value="">Select section</option>
                    {sections.map(section => (
                      <option key={section.id} value={section.name}>
                        {section.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Date *</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSelectedDate(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#495057', fontSize: '14px' }}>Search Students</label>
                  <input
                    type="text"
                    placeholder="Search by name or roll number..."
                    value={searchTerm}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                  />
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handleStartAttendance}
                  style={{ backgroundColor: '#007bff', color: 'white', padding: '12px 30px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', fontSize: '14px' }}
                >
                  Start Attendance
                </button>
                <button
                  style={{ backgroundColor: '#6c757d', color: 'white', padding: '12px 30px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '500', fontSize: '14px' }}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Attendance Marking Section */}
            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e9ecef' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50', margin: 0 }}>
                  Mark Attendance - {selectedSubject} - {selectedClass}
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span style={{ backgroundColor: '#d4edda', color: '#155724', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '500' }}>
                    ✓ Present: {students.filter(s => s.present).length}
                  </span>
                  <span style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '500' }}>
                    ✗ Absent: {students.filter(s => !s.present).length}
                  </span>
                  <span style={{ backgroundColor: '#e2e3e5', color: '#383d41', padding: '6px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '500' }}>
                    Total: {students.length}
                  </span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={handleImportAttendance}
                    className="mr-1 rounded-md shadow px-4 py-2 text-sm font-medium button-bg dark:button-bg text-white focus:outline-none focus:ring-2 focus:ring-ring-light dark:focus:ring-ring-dark"
                    style={{ backgroundColor: '#007bff', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px', marginRight: '8px', verticalAlign: 'middle' }}>
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="17 8 12 3 7 8"></polyline>
                      <line x1="12" x2="12" y1="3" y2="15"></line>
                    </svg>
                    Import Attendance
                  </button>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '14px', color: '#495057', fontWeight: '500' }}>Attendance Status:</label>
                    <select 
                      className="px-3 py-1 text-sm font-medium border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                      style={{ padding: '6px 12px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                    >
                      <option value="Yet to Take">Yet to Take</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Complete">Complete</option>
                    </select>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    className="mr-1 rounded-md shadow px-4 py-2 text-sm font-medium button-bg dark:button-bg text-white focus:outline-none focus:ring-2 focus:ring-ring-light dark:focus:ring-ring-dark px-3 py-1.5 text-sm bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 text-sm"
                    style={{ backgroundColor: '#6c757d', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px', marginRight: '8px', verticalAlign: 'middle' }}>
                      <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"></path>
                      <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"></path>
                      <path d="M7 3v4a1 1 0 0 0 1 1h7"></path>
                    </svg>
                    Draft Save
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitAttendance}
                    className="mr-1 rounded-md shadow px-4 py-2 text-sm font-medium button-bg dark:button-bg text-white focus:outline-none focus:ring-2 focus:ring-ring-light dark:focus:ring-ring-dark px-3 py-1.5 text-sm bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm"
                    style={{ backgroundColor: '#28a745', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '14px' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '16px', height: '16px', marginRight: '8px', verticalAlign: 'middle' }}>
                      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                      <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                      <path d="M10 9H8"></path>
                      <path d="M16 13H8"></path>
                      <path d="M16 17H8"></path>
                    </svg>
                    Finalize
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div style={{ marginBottom: '20px' }}>
                <input
                  type="text"
                  placeholder="Search by USN or Name..."
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', maxWidth: '400px', padding: '10px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                />
              </div>

              {/* Student Table */}
              <div style={{ border: '1px solid #dee2e6', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                      <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057', fontSize: '14px' }}>USN NO.</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057', fontSize: '14px' }}>STUDENT NAME</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057', fontSize: '14px' }}>ATTENDANCE STATUS</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057', fontSize: '14px' }}>REMARK</th>
                      <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: '#495057', fontSize: '14px' }}>ACTIVITY / EVENT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#6c757d', fontSize: '14px' }}>
                          No students found. Please select course and section to load students.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map(student => (
                        <tr key={student.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td style={{ padding: '12px', fontWeight: '500', color: '#495057' }}>{student.rollNumber}</td>
                          <td style={{ padding: '12px', color: '#495057' }}>{student.name}</td>
                          <td style={{ padding: '12px', textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={student.present}
                              onChange={() => handleStudentAttendance(student.id)}
                              style={{ cursor: 'pointer', transform: 'scale(1.2)' }}
                            />
                          </td>
                          <td style={{ padding: '12px' }}>
                            <input
                              type="text"
                              placeholder="Add remark"
                              defaultValue={student.remark || ''}
                              style={{ width: '100%', padding: '6px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '13px', backgroundColor: 'white' }}
                            />
                          </td>
                          <td style={{ padding: '12px' }}>
                            <input
                              type="text"
                              placeholder="Activity/Event"
                              defaultValue={student.activityEvent || ''}
                              style={{ width: '100%', padding: '6px', border: '1px solid #ced4da', borderRadius: '4px', fontSize: '13px', backgroundColor: 'white' }}
                            />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleAttendancePage;
