import React, { useState, useEffect } from 'react';
import { Calendar, Users, Clock, CheckCircle, XCircle, AlertCircle, Search, Filter, Download, Upload, Save, RefreshCw, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { attendanceApi } from '../../../api/attendanceApi';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Student {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  section: string;
  present: boolean;
  late: boolean;
  absentReason?: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  courseId: string;
  courseName: string;
  section: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  markedBy: string;
  markedAt: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  section: string;
  time: string;
  room: string;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────
const mockCourses: Course[] = [
  { id: '1', name: 'Data Structures', code: 'CS201', section: 'A', time: '09:00-10:00', room: 'CS-101' },
  { id: '2', name: 'Computer Networks', code: 'CS202', section: 'A', time: '10:00-11:00', room: 'CS-102' },
  { id: '3', name: 'Database Management Systems', code: 'CS203', section: 'B', time: '11:00-12:00', room: 'CS-103' },
];

const mockStudents: Student[] = [
  { id: '1', rollNumber: 'CS2021001', name: 'John Doe', email: 'john@example.com', section: 'A', present: false, late: false },
  { id: '2', rollNumber: 'CS2021002', name: 'Jane Smith', email: 'jane@example.com', section: 'A', present: false, late: false },
  { id: '3', rollNumber: 'CS2021003', name: 'Mike Johnson', email: 'mike@example.com', section: 'A', present: false, late: false },
  { id: '4', rollNumber: 'CS2021004', name: 'Sarah Williams', email: 'sarah@example.com', section: 'A', present: false, late: false },
  { id: '5', rollNumber: 'CS2021005', name: 'Tom Brown', email: 'tom@example.com', section: 'A', present: false, late: false },
];

// ─── Component ────────────────────────────────────────────────────────────────
const AttendanceManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'mark' | 'view' | 'reports'>('mark');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSection, setFilterSection] = useState('');

  // Load students when course is selected
  useEffect(() => {
    if (selectedCourse) {
      loadStudents();
    }
  }, [selectedCourse]);

  // Load attendance records when viewing tab is active
  useEffect(() => {
    if (activeTab === 'view') {
      loadAttendanceRecords();
    }
  }, [activeTab]);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const response = await attendanceApi.getStudentsForCourse(selectedCourse, filterSection);
      if (response.success && Array.isArray(response.data)) {
        setStudents(response.data);
      }
    } catch (error) {
      toast.error("Failed to load students");
    } finally {
      setIsLoading(false);
    }
  };

  const loadAttendanceRecords = async () => {
    setIsLoading(true);
    try {
      const response = await attendanceApi.getAttendanceRecords({
        date: selectedDate,
        courseId: selectedCourse,
        section: filterSection
      });
      if (response.success && Array.isArray(response.data)) {
        setAttendanceRecords(response.data);
      }
    } catch (error) {
      toast.error("Failed to load attendance records");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle student attendance
  const handleStudentAttendance = (studentId: string, field: 'present' | 'late', value: boolean) => {
    setStudents(prev => 
      prev.map(student => {
        if (student.id === studentId) {
          const updated = { ...student, [field]: value };
          // If marked present, ensure not absent
          if (field === 'present' && value) {
            updated.absentReason = undefined;
          }
          return updated;
        }
        return student;
      })
    );
  };

  // Handle absent reason
  const handleAbsentReason = (studentId: string, reason: string) => {
    setStudents(prev => 
      prev.map(student => 
        student.id === studentId 
          ? { ...student, absentReason: reason, present: false }
          : student
      )
    );
  };

  // Save attendance
  const handleSaveAttendance = async () => {
    if (!selectedCourse || !selectedDate) {
      toast.error("Please select course and date");
      return;
    }

    setIsLoading(true);
    try {
      const attendanceData = {
        courseId: selectedCourse,
        date: selectedDate,
        section: filterSection,
        students: students.map(student => ({
          studentId: student.id,
          present: student.present,
          late: student.late,
          absentReason: student.absentReason
        }))
      };

      const response = await attendanceApi.markAttendance(attendanceData);
      if (response.success) {
        toast.success("Attendance saved successfully!");
        // Reset form
        setStudents(students.map(s => ({ ...s, present: false, late: false, absentReason: undefined })));
      }
    } catch (error) {
      toast.error("Failed to save attendance");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter students
  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter attendance records
  const filteredRecords = attendanceRecords.filter(record => 
    (!filterSection || record.section === filterSection) &&
    (!selectedDate || record.date === selectedDate)
  );

  // Handle file import
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const response = await attendanceApi.importAttendance(file);
      if (response.success) {
        loadAttendanceRecords();
      }
    } catch (error) {
      toast.error("Failed to import attendance");
    } finally {
      setIsLoading(false);
    }
  };

  // Export attendance
  const handleExport = async () => {
    setIsLoading(true);
    try {
      await attendanceApi.exportAttendance({
        date: selectedDate,
        courseId: selectedCourse,
        section: filterSection
      });
    } catch (error) {
      toast.error("Failed to export attendance");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      {/* ── Page Header ── */}
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
        Attendance Management
      </div>

      <div className="border rounded-b-md bg-white p-6">
        {/* ── Tabs ── */}
        <div className="flex space-x-1 mb-6 border-b">
          <button
            onClick={() => setActiveTab('mark')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'mark'
                ? 'border-[#1f4e5f] text-[#1f4e5f]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <CheckCircle className="w-4 h-4 inline mr-2" />
            Mark Attendance
          </button>
          <button
            onClick={() => setActiveTab('view')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'view'
                ? 'border-[#1f4e5f] text-[#1f4e5f]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            View Records
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'reports'
                ? 'border-[#1f4e5f] text-[#1f4e5f]'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Download className="w-4 h-4 inline mr-2" />
            Reports
          </button>
        </div>

        {/* ── Mark Attendance Tab ── */}
        {activeTab === 'mark' && (
          <div>
            {/* Selection Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Date
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <BookOpen className="w-4 h-4 inline mr-2" />
                  Course
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  <option value="">Select Course</option>
                  {mockCourses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.name} ({course.code}) - {course.section}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Filter className="w-4 h-4 inline mr-2" />
                  Section
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={filterSection}
                  onChange={(e) => setFilterSection(e.target.value)}
                >
                  <option value="">All Sections</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>

            {/* Search Bar */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search students by name or roll number..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Students List */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  <Users className="w-5 h-5 inline mr-2" />
                  Students ({filteredStudents.length})
                </h3>
                <button
                  onClick={handleSaveAttendance}
                  disabled={isLoading || !selectedCourse || !selectedDate}
                  className="bg-[#1f4e5f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#1a3d4a] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Attendance
                    </>
                  )}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Roll Number</th>
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Email</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Present</th>
                      <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Late</th>
                      <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Absent Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2 text-sm">{student.rollNumber}</td>
                        <td className="border border-gray-200 px-4 py-2 text-sm">{student.name}</td>
                        <td className="border border-gray-200 px-4 py-2 text-sm">{student.email}</td>
                        <td className="border border-gray-200 px-4 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={student.present}
                            onChange={(e) => handleStudentAttendance(student.id, 'present', e.target.checked)}
                            className="w-4 h-4 text-[#1f4e5f] rounded focus:ring-[#1f4e5f]"
                          />
                        </td>
                        <td className="border border-gray-200 px-4 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={student.late}
                            onChange={(e) => handleStudentAttendance(student.id, 'late', e.target.checked)}
                            disabled={!student.present}
                            className="w-4 h-4 text-[#1f4e5f] rounded focus:ring-[#1f4e5f]"
                          />
                        </td>
                        <td className="border border-gray-200 px-4 py-2">
                          <input
                            type="text"
                            placeholder="Enter reason if absent..."
                            value={student.absentReason || ''}
                            onChange={(e) => handleAbsentReason(student.id, e.target.value)}
                            disabled={student.present}
                            className="w-full border border-gray-300 rounded px-2 py-1 text-sm disabled:bg-gray-100"
                          />
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="border border-gray-200 px-4 py-8 text-center text-gray-500">
                          No students found. Please select a course and section.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── View Records Tab ── */}
        {activeTab === 'view' && (
          <div>
            {/* Filter Controls */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  Date
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <BookOpen className="w-4 h-4 inline mr-2" />
                  Course
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                >
                  <option value="">All Courses</option>
                  {mockCourses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.name} ({course.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Filter className="w-4 h-4 inline mr-2" />
                  Section
                </label>
                <select
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                  value={filterSection}
                  onChange={(e) => setFilterSection(e.target.value)}
                >
                  <option value="">All Sections</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>

            {/* Refresh Button */}
            <div className="mb-4">
              <button
                onClick={loadAttendanceRecords}
                disabled={isLoading}
                className="bg-[#1f4e5f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#1a3d4a] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Loading...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </>
                )}
              </button>
            </div>

            {/* Records Table */}
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-200 rounded-lg">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Date</th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Course</th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Section</th>
                    <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Total</th>
                    <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Present</th>
                    <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Absent</th>
                    <th className="border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700">Late</th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Marked By</th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Marked At</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-4 py-2 text-sm">{record.date}</td>
                      <td className="border border-gray-200 px-4 py-2 text-sm">{record.courseName}</td>
                      <td className="border border-gray-200 px-4 py-2 text-sm">{record.section}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm">{record.totalStudents}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm text-green-600 font-medium">{record.presentCount}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm text-red-600 font-medium">{record.absentCount}</td>
                      <td className="border border-gray-200 px-4 py-2 text-center text-sm text-yellow-600 font-medium">{record.lateCount}</td>
                      <td className="border border-gray-200 px-4 py-2 text-sm">{record.markedBy}</td>
                      <td className="border border-gray-200 px-4 py-2 text-sm">{new Date(record.markedAt).toLocaleString()}</td>
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={9} className="border border-gray-200 px-4 py-8 text-center text-gray-500">
                        No attendance records found for the selected criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Reports Tab ── */}
        {activeTab === 'reports' && (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Export Section */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  <Download className="w-5 h-5 inline mr-2" />
                  Export Attendance
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                        placeholder="From Date"
                      />
                      <input
                        type="date"
                        className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                        placeholder="To Date"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleExport}
                    disabled={isLoading}
                    className="w-full bg-[#1f4e5f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#1a3d4a] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Exporting...
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Export to CSV
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Import Section */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  <Upload className="w-5 h-5 inline mr-2" />
                  Import Attendance
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select File</label>
                    <input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={handleFileImport}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                    />
                  </div>
                  <div className="text-xs text-gray-500">
                    Supported formats: CSV, Excel (.xlsx)<br />
                    File should contain: Roll Number, Name, Date, Status (Present/Absent/Late)
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                <AlertCircle className="w-5 h-5 inline mr-2" />
                Attendance Statistics
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-green-600 text-2xl font-bold">85%</div>
                  <div className="text-green-700 text-sm">Average Attendance</div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-blue-600 text-2xl font-bold">1,234</div>
                  <div className="text-blue-700 text-sm">Total Classes</div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="text-yellow-600 text-2xl font-bold">12%</div>
                  <div className="text-yellow-700 text-sm">Late Arrivals</div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="text-red-600 text-2xl font-bold">3%</div>
                  <div className="text-red-700 text-sm">Absence Rate</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceManagementPage;
