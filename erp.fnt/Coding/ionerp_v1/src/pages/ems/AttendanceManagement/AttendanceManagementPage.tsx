import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  Calendar, Users, Clock, CheckCircle, XCircle, AlertCircle, 
  Search, Filter, Upload, Save, RefreshCw, 
  BookOpen, Layers, Edit3, ClipboardList, TrendingUp, Info,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import { attendanceApi } from '../../../api/attendanceApi';
import { timetableApi } from '../../../api/timetableApi';
import Tabs from '../../../components/Tabs/Tabs';
import DataTable from '../../../components/Table/DataTable';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Student {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  section: string;
  status: 'present' | 'absent' | 'late';
  absentReason?: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  courseId: string;
  courseName: string;
  section: string;
  session: string;
  topic: string;
  hours: number;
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
  type: 'Theory' | 'Lab';
}

// ─── Mock Data ──────────────────────────────────────────────────────────────
const mockBatches = [
  'B in ARCH 2024-2029', 
  'B in ARCH 2015-2020', 
  'B in ARCH 2016-2021', 
  'B. E in BT 2015-2019', 
  'B. E in BT 2020-2024', 
  'B. E in CSE 2017-2021'
];
const mockSemesters = [
  '1 - Semester', 
  '2 - Semester', 
  '3 - Semester', 
  '4 - Semester', 
  '5 - Semester', 
  '6 - Semester', 
  '7 - Semester', 
  '8 - Semester'
];
const mockCourses: Course[] = [
  { id: 'CS201', name: 'Data Structures', code: 'CS201', type: 'Theory' },
  { id: 'CS202', name: 'Computer Networks', code: 'CS202', type: 'Theory' },
  { id: 'CS203L', name: 'DBMS Lab', code: 'CS203L', type: 'Lab' },
  { id: 'CS204', name: 'Operating Systems', code: 'CS204', type: 'Theory' },
  { id: 'CS204T', name: 'OS Tutorial', code: 'CS204T', type: 'Theory' },
  { id: 'CS205', name: 'Web Technologies', code: 'CS205', type: 'Theory' },
  { id: 'CS206L', name: 'Networks Lab', code: 'CS206L', type: 'Lab' },
  { id: 'CS207', name: 'DBMS', code: 'CS207', type: 'Theory' },
  { id: 'CS207T', name: 'DBMS Tutorial', code: 'CS207T', type: 'Theory' },
  { id: 'CS201T', name: 'DS Tutorial', code: 'CS201T', type: 'Theory' },
  { id: 'CS201L', name: 'Data Structures Lab', code: 'CS201L', type: 'Lab' },
  { id: 'CS208L', name: 'Web Technologies Lab', code: 'CS208L', type: 'Lab' },
];

// ─── Timetable Integration Data ─────────────────────────────────────────────
const MOCK_TIMETABLE_SCHEDULE = {
  'Monday': [
    { courseId: 'CS201', startTime: '08:30', endTime: '09:30', type: 'lecture', sessionName: 'P1 - Theory' },
    { courseId: 'CS202', startTime: '09:30', endTime: '10:30', type: 'lecture', sessionName: 'P2 - Theory' },
    { courseId: 'CS203L', startTime: '11:30', endTime: '12:30', type: 'lab', sessionName: 'P4 - Practical' },
    { courseId: 'CS204T', startTime: '01:30', endTime: '02:30', type: 'tutorial', sessionName: 'P5 - Tutorial' },
  ],
  'Tuesday': [
    { courseId: 'CS204', startTime: '08:30', endTime: '09:30', type: 'lecture', sessionName: 'P1 - Theory' },
    { courseId: 'CS205', startTime: '10:30', endTime: '11:30', type: 'lecture', sessionName: 'P3 - Theory' },
    { courseId: 'CS206L', startTime: '01:30', endTime: '02:30', type: 'lab', sessionName: 'P5 - Practical' },
    { courseId: 'CS206L', startTime: '02:30', endTime: '03:30', type: 'lab', sessionName: 'P6 - Practical' },
  ],
  'Wednesday': [
    { courseId: 'CS201', startTime: '09:30', endTime: '10:30', type: 'lecture', sessionName: 'P2 - Theory' },
    { courseId: 'CS207', startTime: '10:30', endTime: '11:30', type: 'lecture', sessionName: 'P3 - Theory' },
    { courseId: 'CS201T', startTime: '02:30', endTime: '03:30', type: 'tutorial', sessionName: 'P6 - Tutorial' },
    { courseId: 'CS205', startTime: '03:30', endTime: '04:30', type: 'lecture', sessionName: 'P7 - Theory' },
  ],
  'Thursday': [
    { courseId: 'CS202', startTime: '08:30', endTime: '09:30', type: 'lecture', sessionName: 'P1 - Theory' },
    { courseId: 'CS204', startTime: '09:30', endTime: '10:30', type: 'lecture', sessionName: 'P2 - Theory' },
    { courseId: 'CS201L', startTime: '11:30', endTime: '12:30', type: 'lab', sessionName: 'P4 - Practical' },
    { courseId: 'CS201L', startTime: '01:30', endTime: '02:30', type: 'lab', sessionName: 'P5 - Practical' },
  ],
  'Friday': [
    { courseId: 'CS207', startTime: '08:30', endTime: '09:30', type: 'lecture', sessionName: 'P1 - Theory' },
    { courseId: 'CS202', startTime: '10:30', endTime: '11:30', type: 'lecture', sessionName: 'P3 - Theory' },
    { courseId: 'CS208L', startTime: '01:30', endTime: '02:30', type: 'lab', sessionName: 'P5 - Practical' },
    { courseId: 'CS208L', startTime: '02:30', endTime: '03:30', type: 'lab', sessionName: 'P6 - Practical' },
    { courseId: 'CS207T', startTime: '03:30', endTime: '04:30', type: 'tutorial', sessionName: 'P7 - Tutorial' },
  ],
  'Saturday': [
    { courseId: 'CS204', startTime: '08:30', endTime: '09:30', type: 'lecture', sessionName: 'P1 - Theory' },
    { courseId: 'CS201', startTime: '09:30', endTime: '10:30', type: 'lecture', sessionName: 'P2 - Theory' },
  ]
};

const initialStudents: Student[] = [
  { id: '1', rollNumber: 'CS2021001', name: 'John Doe', email: 'john@example.com', section: 'A', status: 'absent' },
  { id: '2', rollNumber: 'CS2021002', name: 'Jane Smith', email: 'jane@example.com', section: 'A', status: 'absent' },
  { id: '3', rollNumber: 'CS2021003', name: 'Mike Johnson', email: 'mike@example.com', section: 'A', status: 'absent' },
  { id: '4', rollNumber: 'CS2021004', name: 'Sarah Williams', email: 'sarah@example.com', section: 'A', status: 'absent' },
  { id: '5', rollNumber: 'CS2021005', name: 'Tom Brown', email: 'tom@example.com', section: 'A', status: 'absent' },
  { id: '6', rollNumber: 'CS2021006', name: 'Emily Davis', email: 'emily@example.com', section: 'A', status: 'absent' },
  { id: '7', rollNumber: 'CS2021007', name: 'James Wilson', email: 'james@example.com', section: 'A', status: 'absent' },
  { id: '8', rollNumber: 'CS2021008', name: 'Sophia Miller', email: 'sophia@example.com', section: 'A', status: 'absent' },
];

// ─── Component ────────────────────────────────────────────────────────────────
const AttendanceManagementPage: React.FC = () => {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  // Parse URL parameters for deep-linking from Timetable
  const queryParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  
  // Filters
  const [filters, setFilters] = useState({
    batch: queryParams.get('curriculum') || '',
    semester: queryParams.get('term') || '',
    course: queryParams.get('courseId') || '',
    section: queryParams.get('section') || '',
    date: queryParams.get('date') || '',
    session: queryParams.get('session') || '',
  });

  const [students, setStudents] = useState<Student[]>([]);
  const [isClassScheduled, setIsClassScheduled] = useState(false);
  const [availableSessions, setAvailableSessions] = useState<any[]>([]);
  const [selectedTimetableSession, setSelectedTimetableSession] = useState<any>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());

  // Dynamic Metadata State
  const [curriculums, setCurriculums] = useState<any[]>([]);
  const [terms, setTerms] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [availableCourses, setAvailableCourses] = useState<Course[]>(mockCourses); // Fallback to mockCourses initially

  // Initial Data Fetch
  useEffect(() => {
    const fetchCurriculums = async () => {
      try {
        const res: any = await timetableApi.getCurriculums();
        console.log("Attendance: Curriculums fetched:", res);
        
        // Handle both {data: []} and [] formats
        const data = Array.isArray(res) ? res : (res.data || []);
        
        if (data.length > 0) {
          setCurriculums(data);
        } else {
          // Fallback to mock data if API is empty
          setCurriculums(mockBatches.map((name, i) => ({ curriculum_id: i + 1, curriculum_name: name })));
        }
      } catch (e) {
        console.error("Failed to fetch curriculums", e);
        setCurriculums(mockBatches.map((name, i) => ({ curriculum_id: i + 1, curriculum_name: name })));
      }
    };
    fetchCurriculums();
  }, []);

  // Fetch Terms when curriculum changes
  useEffect(() => {
    if (filters.batch) {
      const fetchTerms = async () => {
        try {
          const curr = curriculums.find(c => c.curriculum_name === filters.batch);
          if (curr) {
            const res: any = await timetableApi.getTermsByCurriculum(curr.curriculum_id);
            console.log("Attendance: Terms fetched:", res);
            const data = Array.isArray(res) ? res : (res.data || []);
            
            if (data.length > 0) {
              setTerms(data);
            } else {
              setTerms(mockSemesters.map((name, i) => ({ term_id: i + 1, term_name: name })));
            }
          }
        } catch (e) {
          setTerms(mockSemesters.map((name, i) => ({ term_id: i + 1, term_name: name })));
        }
      };
      fetchTerms();
    } else {
      setTerms([]);
    }
  }, [filters.batch, curriculums]);

  // Fetch Sections when term changes
  useEffect(() => {
    if (filters.batch && filters.semester) {
      const fetchSections = async () => {
        try {
          const curr = curriculums.find(c => c.curriculum_name === filters.batch);
          if (curr) {
            const res: any = await timetableApi.getSectionsByCurriculumTerm(curr.curriculum_id, filters.semester);
            console.log("Attendance: Sections fetched:", res);
            const data = Array.isArray(res) ? res : (res.data || []);
            setSections(data);
          }
        } catch (e) {
          console.error("Failed to fetch sections", e);
        }
      };
      fetchSections();
    } else {
      setSections([]);
    }
  }, [filters.batch, filters.semester, curriculums]);

  // Timezone-safe date string formatter (YYYY-MM-DD)
  const formatDateISO = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const hasSessionOnDate = (date: Date) => {
    if (!filters.course) return false;
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = days[date.getDay()];
    const daySchedule = MOCK_TIMETABLE_SCHEDULE[dayName as keyof typeof MOCK_TIMETABLE_SCHEDULE] || [];
    return daySchedule.some((s: any) => s.courseId === filters.course);
  };

  // Statistics
  const stats = useMemo(() => {
    const total = students.length;
    const present = students.filter(s => s.status === 'present').length;
    const absent = students.filter(s => s.status === 'absent').length;
    const late = students.filter(s => s.status === 'late').length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    return { total, present, absent, late, percentage };
  }, [students]);

  // Load sessions and students based on filters
  useEffect(() => {
    if (filters.course && filters.date) {
      // Validate if the current date actually has a session for this course
      const d = new Date(filters.date);
      if (!hasSessionOnDate(d) && filters.course) {
        // If the date is invalid (no session), find the next available date or clear it
        // For simplicity, we just clear the date selection to guide the user
        // setFilters(f => ({ ...f, date: '' })); 
      }
      handleFetchStudents();
    } else {
      setStudents([]);
      setIsClassScheduled(false);
      setAvailableSessions([]);
      setSelectedTimetableSession(null);
    }
  }, [filters.course, filters.section, filters.batch, filters.semester, filters.date]);

  // When session selection changes
  useEffect(() => {
    if (availableSessions.length > 0 && filters.session) {
      const found = availableSessions.find(s => `${s.startTime} - ${s.endTime}` === filters.session);
      if (found) setSelectedTimetableSession(found);
    }
  }, [filters.session, availableSessions]);

  const handleFetchStudents = async () => {
    if (!filters.course || !filters.section || !filters.date) return;
    
    setIsLoading(true);
    try {
      const response = await attendanceApi.getStudentsForCourse(filters.course, filters.section);
      
      if (response.success && response.data) {
        // Map backend student format to UI format if needed
        const studentList = (response.data as any[]).map((s: any) => ({
          id: s.id.toString(),
          rollNumber: s.rollNumber || s.usn || `STU${s.id}`,
          name: s.name,
          email: s.email,
          section: s.section || filters.section,
          status: 'absent' as const // Default to absent for marking
        }));

        setStudents(studentList);
        
        // Handle session matching based on REAL timetable from backend
        const classDate = filters.date || new Date().toISOString().split('T')[0];
        const scResponse = await timetableApi.getScheduledClasses(filters.course, classDate, filters.section);
        const scheduledClasses: any[] = scResponse.data || [];

        if (scheduledClasses && scheduledClasses.length > 0) {
          // Map backend format (start_time, end_time) to session selector
          const sessions = scheduledClasses.map((sc: any) => ({
            ...sc,
            startTime: sc.start_time,
            endTime: sc.end_time,
            sessionName: sc.batch_name || "Regular Session"
          }));
          
          setAvailableSessions(sessions);
          setIsClassScheduled(true);
          
          const initialSession = queryParams.get('session') || `${sessions[0].startTime} - ${sessions[0].endTime}`;
          setFilters(f => ({ ...f, session: initialSession }));
        } else {
          setAvailableSessions([]);
          setIsClassScheduled(false);
          setSelectedTimetableSession(null);
        }
      }
    } catch (error) {
      console.error("Fetch students error:", error);
      toast.error("Failed to load students from server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkStatus = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setStudents(prev => prev.map(s => 
      s.id === studentId ? { ...s, status, absentReason: status !== 'absent' ? '' : s.absentReason } : s
    ));
  };

  const handleMarkAllPresent = () => {
    setStudents(prev => prev.map(s => ({ ...s, status: 'present' })));
    toast.info("All students marked as present");
  };

  const handleSaveAttendance = async () => {
    if (!filters.course || !filters.date) {
      toast.error("Please select a course and date");
      return;
    }

    setIsLoading(true);
    try {
      const response = await attendanceApi.markAttendance({
        courseId: filters.course,
        date: filters.date,
        section: filters.section,
        session: filters.session,
        curriculum: filters.batch,
        term: filters.semester,
        students: students.map(s => ({
          studentId: s.id,
          present: s.status === 'present' || s.status === 'late',
          late: s.status === 'late',
          absentReason: s.absentReason
        }))
      });
      if (response.success) {
        toast.success("Attendance saved successfully!");
      }
    } catch (error) {
      toast.error("Failed to save attendance");
    } finally {
      setIsLoading(false);
    }
  };



  const handleImportAttendance = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const response = await attendanceApi.importAttendance(file);
      if (response.success) {
        handleFetchStudents(); // Refresh student list 
      }
    } catch (error) {
      toast.error("Failed to import attendance");
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderMarkAttendance = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-[#2c3e50] text-white px-4 py-2 rounded-t-lg shadow-sm">
        <h2 className="text-lg font-medium">Manage Student Attendance</h2>
      </div>

      <div className="bg-white rounded-b-xl shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-6">
          {/* Curriculum */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Curriculum: *</label>
            <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm" value={filters.batch} 
              onChange={(e) => setFilters(f => ({ ...f, batch: e.target.value, semester: '', section: '', course: '' }))}>
              <option value="">Select Curriculum</option>
              {curriculums.map(c => <option key={c.curriculum_id} value={c.curriculum_name}>{c.curriculum_name}</option>)}
            </select>
          </div>
          
          {/* Term */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Term: *</label>
            <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm" value={filters.semester} 
              onChange={(e) => setFilters(f => ({ ...f, semester: e.target.value, section: '', course: '' }))}
              disabled={!filters.batch}>
              <option value="">Select Term</option>
              {terms.map(t => <option key={t.term_id} value={t.term_name}>{t.term_name}</option>)}
            </select>
          </div>
          
          {/* Course */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Course: *</label>
            <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm" value={filters.course} 
              onChange={(e) => setFilters(f => ({ ...f, course: e.target.value }))}
              disabled={!filters.semester}>
              <option value="">Select Course</option>
              {availableCourses.map(c => <option key={c.id} value={c.id}>{c.id} - {c.name}</option>)}
            </select>
          </div>
          
          {/* Section */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Section: *</label>
            <select className="w-full border border-slate-300 rounded px-3 py-2 text-sm" value={filters.section} 
              onChange={(e) => setFilters(f => ({ ...f, section: e.target.value }))}
              disabled={!filters.semester}>
              <option value="">Select Section</option>
              {sections.length > 0 ? (
                sections.map(s => <option key={s.section_id} value={s.section_name}>{s.section_name}</option>)
              ) : (
                ['A', 'B', 'C'].map(s => <option key={s} value={s}>{s}</option>)
              )}
            </select>
          </div>
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">Date & Session: *</label>
            <div className="flex flex-col gap-2">
              <div className="relative">
                <div 
                  className="flex items-center justify-between border border-slate-300 rounded px-3 py-2 text-sm bg-white cursor-pointer hover:border-blue-400 transition-colors"
                  onClick={() => setShowCalendar(!showCalendar)}
                >
                  <span className={filters.date ? "text-slate-900" : "text-slate-400"}>
                    {filters.date ? new Date(filters.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'DD-MM-YYYY'}
                  </span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>

                {showCalendar && (
                  <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/10 backdrop-blur-[1px]" onClick={() => setShowCalendar(false)}>
                    <div className="bg-white shadow-2xl border border-slate-200 rounded-xl p-4 w-72 animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-between mb-4">
                        <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1))} className="p-1 hover:bg-slate-100 rounded">
                          <ChevronLeft className="w-4 h-4 text-slate-600" />
                        </button>
                        <h3 className="font-bold text-slate-800">
                          {viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </h3>
                        <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1))} className="p-1 hover:bg-slate-100 rounded">
                          <ChevronRight className="w-4 h-4 text-slate-600" />
                        </button>
                      </div>

                      <div className="grid grid-cols-7 gap-1 text-[10px] font-bold text-slate-400 uppercase mb-2">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => <div key={d} className="text-center">{d}</div>)}
                      </div>

                      <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: 42 }).map((_, i) => {
                          const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
                          const date = new Date(viewDate.getFullYear(), viewDate.getMonth(), i - firstDay + 1);
                          const dateStr = formatDateISO(date);
                          const isCurrentMonth = date.getMonth() === viewDate.getMonth();
                          const isSelected = filters.date === dateStr;
                          const hasSession = hasSessionOnDate(date);
                          
                          return (
                            <button
                              key={i}
                              disabled={Boolean(!isCurrentMonth || !filters.course || !hasSession)}
                              onClick={() => {
                                setFilters(f => ({ ...f, date: dateStr }));
                                setShowCalendar(false);
                              }}
                              className={`
                                h-8 w-8 flex items-center justify-center rounded-lg text-xs transition-all
                                ${!isCurrentMonth ? 'text-transparent pointer-events-none' : ''}
                                ${isSelected ? 'bg-blue-600 text-white font-bold shadow-md ring-2 ring-blue-400 ring-offset-1' : ''}
                                ${isCurrentMonth && !isSelected && hasSession && filters.course ? 'bg-amber-100 text-amber-900 font-bold border border-amber-200 shadow-sm' : ''}
                                ${Boolean(isCurrentMonth && (!filters.course || !hasSession)) ? 'text-slate-200 blur-[0.5px] pointer-events-none opacity-30' : ''}
                              `}
                            >
                              {date.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {availableSessions.length > 0 && (
                <div className="animate-in slide-in-from-top-2 duration-300">
                  <select 
                    className="w-full border border-blue-200 rounded-lg px-3 py-2 text-sm bg-blue-50 text-blue-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                    value={filters.session}
                    onChange={(e) => setFilters(f => ({ ...f, session: e.target.value }))}
                  >
                    {availableSessions.map((s, idx) => (
                      <option key={idx} value={`${s.startTime} - ${s.endTime}`}>
                        {s.startTime} - {s.endTime} ({s.sessionName})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv,.xlsx,.xls" 
              onChange={handleImportAttendance} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#337ab7] text-white rounded text-sm font-medium hover:bg-[#286090] transition-colors shadow-sm flex items-center gap-2"
            >
              <Upload className="w-4 h-4" /> Import Attendance
            </button>

            <button onClick={handleFetchStudents} className="px-4 py-2 bg-slate-800 text-white rounded text-sm font-medium hover:bg-slate-900 transition-colors">Go</button>
          </div>

          {isClassScheduled && selectedTimetableSession && (
            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-[11px] font-bold text-emerald-700 uppercase">
                Verified: {selectedTimetableSession.sessionName} ({selectedTimetableSession.startTime} - {selectedTimetableSession.endTime})
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col min-h-[500px]">
        <div className="p-4 border-b border-slate-100 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={handleMarkAllPresent} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-100 border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle className="w-3.5 h-3.5" /> Mark All Present
            </button>
            <button onClick={handleSaveAttendance} disabled={isLoading || !filters.course} className="px-4 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 shadow-md shadow-blue-500/20 disabled:bg-slate-300 transition-all flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> Finalize Attendance
            </button>
          </div>
          <div className="relative flex-grow max-w-sm flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Search:</span>
            <input type="text" className="w-full px-4 py-1.5 bg-white border border-slate-300 rounded text-sm outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-12 px-6 py-2 bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
          <div className="col-span-2">USN No.</div>
          <div className="col-span-3">Student Name</div>
          <div className="col-span-4 text-center">Attendance Status</div>
          <div className="col-span-2">Remark</div>
          <div className="col-span-1 text-right">Details</div>
        </div>

        <div className="flex-grow overflow-y-auto max-h-[600px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-3">
              <RefreshCw className="w-8 h-8 animate-spin" />
              <p className="text-sm font-medium">Fetching students list...</p>
            </div>
          ) : filteredStudents.length > 0 ? (
            filteredStudents.map((student) => (
              <div key={student.id} className="grid grid-cols-12 px-6 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors items-center text-sm">
                <div className="col-span-2 text-slate-600 font-medium">{student.rollNumber}</div>
                <div className="col-span-3 text-slate-800">{student.name}</div>
                <div className="col-span-4 flex items-center justify-center gap-1">
                  <button onClick={() => handleMarkStatus(student.id, 'present')} className={`px-3 py-1 rounded text-[11px] font-bold border transition-all ${student.status === 'present' ? 'bg-emerald-500 text-white border-emerald-600' : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300'}`}>Present</button>
                  <button onClick={() => handleMarkStatus(student.id, 'late')} className={`px-3 py-1 rounded text-[11px] font-bold border transition-all ${student.status === 'late' ? 'bg-amber-500 text-white border-amber-600' : 'bg-white text-slate-500 border-slate-200 hover:border-amber-300'}`}>Late</button>
                  <button onClick={() => handleMarkStatus(student.id, 'absent')} className={`px-3 py-1 rounded text-[11px] font-bold border transition-all ${student.status === 'absent' ? 'bg-rose-500 text-white border-rose-600' : 'bg-white text-slate-500 border-slate-200 hover:border-rose-300'}`}>Absent</button>
                </div>
                <div className="col-span-2 px-2">
                  <input type="text" placeholder="Add remark..." className="w-full text-[11px] px-2 py-1 bg-white border border-slate-200 rounded outline-none focus:ring-1 focus:ring-blue-300" value={student.absentReason || ''} onChange={(e) => {
                    const val = e.target.value;
                    setStudents(prev => prev.map(s => s.id === student.id ? { ...s, absentReason: val } : s));
                  }} />
                </div>
                <div className="col-span-1 text-right">
                  <button className="text-[10px] font-semibold text-blue-600 hover:underline">History</button>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center p-20 text-slate-400 gap-3">
              {!filters.course || !filters.date ? (
                <p className="text-sm">Please select a course and date to load students.</p>
              ) : !isClassScheduled ? (
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">No scheduled class found!</p>
                  <p className="text-xs text-slate-400 mt-1">Attendance data is only available for classes scheduled in the timetable.</p>
                </div>
              ) : (
                <p className="text-sm">No students found matching your criteria</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 space-y-6 lg:p-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2 uppercase tracking-tighter">
            <span className="w-2 h-8 bg-blue-600 rounded-full"></span> Attendance Management
            <Link to="/timetable-calendar" className="ml-4 text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded border border-blue-100 transition-all">
              <Calendar className="w-3 h-3" /> View Timetable
            </Link>
          </h1>
          <p className="text-slate-500 text-sm font-medium">Manage student presence, session topics, and academic progress.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-200">
             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Marked Today</div>
             <div className="text-xl font-bold text-slate-800">12 Classes</div>
           </div>
           <button className="px-5 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-xl shadow-slate-200 hover:scale-105 transition-all">Quick Actions</button>
        </div>
      </div>

      <div className="mt-8">
        {renderMarkAttendance()}
      </div>
    </div>
  );
};

export default AttendanceManagementPage;
