import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, BookOpen, MapPin, CheckSquare, Square } from 'lucide-react';
import { toast } from 'react-toastify';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Student {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  selected: boolean;
}

interface ClassTiming {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  room: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  credits: number;
}

interface Section {
  id: string;
  name: string;
  capacity: number;
  currentStrength: number;
}

interface Term {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

interface Curriculum {
  id: string;
  name: string;
  code: string;
  description: string;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────
const mockCurriculums: Curriculum[] = [
  { id: '1', name: 'Computer Science Engineering', code: 'CSE', description: 'Bachelor of Technology in CSE' },
  { id: '2', name: 'Information Science Engineering', code: 'ISE', description: 'Bachelor of Technology in ISE' },
  { id: '3', name: 'Electronics & Communication', code: 'ECE', description: 'Bachelor of Technology in ECE' },
];

const mockTerms: Term[] = [
  { id: '1', name: '1st Semester', startDate: '2024-08-01', endDate: '2024-12-31', active: true },
  { id: '2', name: '2nd Semester', startDate: '2025-01-01', endDate: '2025-05-31', active: false },
  { id: '3', name: '3rd Semester', startDate: '2025-06-01', endDate: '2025-10-31', active: false },
];

const mockCourses: Course[] = [
  { id: '1', name: 'Data Structures', code: 'CS201', credits: 4 },
  { id: '2', name: 'Computer Networks', code: 'CS202', credits: 4 },
  { id: '3', name: 'Database Management Systems', code: 'CS203', credits: 3 },
  { id: '4', name: 'Operating Systems', code: 'CS204', credits: 4 },
];

const mockSections: Section[] = [
  { id: '1', name: 'A', capacity: 60, currentStrength: 58 },
  { id: '2', name: 'B', capacity: 60, currentStrength: 55 },
  { id: '3', name: 'C', capacity: 60, currentStrength: 60 },
];

const mockClassTimings: ClassTiming[] = [
  { id: '1', day: 'Monday', startTime: '09:00', endTime: '10:00', subject: 'Data Structures', room: 'CS-101' },
  { id: '2', day: 'Monday', startTime: '10:00', endTime: '11:00', subject: 'Computer Networks', room: 'CS-102' },
  { id: '3', day: 'Tuesday', startTime: '09:00', endTime: '10:00', subject: 'DBMS', room: 'CS-103' },
  { id: '4', day: 'Tuesday', startTime: '10:00', endTime: '11:00', subject: 'Operating Systems', room: 'CS-104' },
];

const mockStudents: Student[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', rollNumber: 'CS2021001', selected: false },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', rollNumber: 'CS2021002', selected: false },
  { id: '3', name: 'Mike Johnson', email: 'mike@example.com', rollNumber: 'CS2021003', selected: false },
  { id: '4', name: 'Sarah Williams', email: 'sarah@example.com', rollNumber: 'CS2021004', selected: false },
  { id: '5', name: 'Tom Brown', email: 'tom@example.com', rollNumber: 'CS2021005', selected: false },
];

// ─── Component ────────────────────────────────────────────────────────────────
const ClassManagementPage: React.FC = () => {
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>('');
  const [selectedTerm, setSelectedTerm] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<Student[]>(mockStudents);
  const [classTimings, setClassTimings] = useState<ClassTiming[]>(mockClassTimings);
  const [isLoading, setIsLoading] = useState(false);

  // Handle student selection
  const handleStudentSelection = (studentId: string) => {
    setStudents(prev => 
      prev.map(student => 
        student.id === studentId 
          ? { ...student, selected: !student.selected }
          : student
      )
    );
  };

  // Handle select all students
  const handleSelectAll = () => {
    const allSelected = students.every(student => student.selected);
    setStudents(prev => 
      prev.map(student => ({ ...student, selected: !allSelected }))
    );
  };

  // Handle save
  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const selectedStudents = students.filter(student => student.selected);
      toast.success(`Class configuration saved for ${selectedStudents.length} students`);
      
      // Here you would make actual API calls
      // await classManagementApi.saveClass({
      //   curriculum: selectedCurriculum,
      //   term: selectedTerm,
      //   course: selectedCourse,
      //   section: selectedSection,
      //   date: selectedDate,
      //   timings: classTimings,
      //   students: selectedStudents
      // });
      
    } catch (error) {
      toast.error('Failed to save class configuration');
    } finally {
      setIsLoading(false);
    }
  };

  // Add new class timing
  const handleAddTiming = () => {
    const newTiming: ClassTiming = {
      id: Date.now().toString(),
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:00',
      subject: '',
      room: ''
    };
    setClassTimings(prev => [...prev, newTiming]);
  };

  // Remove class timing
  const handleRemoveTiming = (timingId: string) => {
    setClassTimings(prev => prev.filter(timing => timing.id !== timingId));
  };

  // Update class timing
  const handleUpdateTiming = (timingId: string, field: keyof ClassTiming, value: any) => {
    setClassTimings(prev => 
      prev.map(timing => 
        timing.id === timingId 
          ? { ...timing, [field]: value }
          : timing
      )
    );
  };

  return (
    <div className="p-6">
      {/* ── Page Header ── */}
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
        Class Management
      </div>

      <div className="border rounded-b-md bg-white p-6">
        {/* ── Selection Controls ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Curriculum Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <BookOpen className="w-4 h-4 inline mr-2" />
              Curriculum
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
              value={selectedCurriculum}
              onChange={(e) => setSelectedCurriculum(e.target.value)}
            >
              <option value="">Select Curriculum</option>
              {mockCurriculums.map(curriculum => (
                <option key={curriculum.id} value={curriculum.id}>
                  {curriculum.name} ({curriculum.code})
                </option>
              ))}
            </select>
          </div>

          {/* Term Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Term
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
            >
              <option value="">Select Term</option>
              {mockTerms.map(term => (
                <option key={term.id} value={term.id}>
                  {term.name} ({term.startDate} to {term.endDate})
                </option>
              ))}
            </select>
          </div>

          {/* Course Selection */}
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
                  {course.name} ({course.code}) - {course.credits} credits
                </option>
              ))}
            </select>
          </div>

          {/* Section Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              Section
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
            >
              <option value="">Select Section</option>
              {mockSections.map(section => (
                <option key={section.id} value={section.id}>
                  {section.name} (Capacity: {section.capacity}, Current: {section.currentStrength})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-2" />
            Class Date
          </label>
          <input
            type="date"
            className="w-full md:w-64 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        {/* ── Class Timings ── */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              <Clock className="w-5 h-5 inline mr-2" />
              Class Timings
            </h3>
            <button
              onClick={handleAddTiming}
              className="bg-[#1f4e5f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#1a3d4a] transition-colors"
            >
              Add Timing
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Day</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Start Time</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">End Time</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Subject</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Room</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classTimings.map((timing) => (
                  <tr key={timing.id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">
                      <select
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        value={timing.day}
                        onChange={(e) => handleUpdateTiming(timing.id, 'day', e.target.value)}
                      >
                        <option value="Monday">Monday</option>
                        <option value="Tuesday">Tuesday</option>
                        <option value="Wednesday">Wednesday</option>
                        <option value="Thursday">Thursday</option>
                        <option value="Friday">Friday</option>
                        <option value="Saturday">Saturday</option>
                      </select>
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <input
                        type="time"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        value={timing.startTime}
                        onChange={(e) => handleUpdateTiming(timing.id, 'startTime', e.target.value)}
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <input
                        type="time"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        value={timing.endTime}
                        onChange={(e) => handleUpdateTiming(timing.id, 'endTime', e.target.value)}
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        value={timing.subject}
                        onChange={(e) => handleUpdateTiming(timing.id, 'subject', e.target.value)}
                        placeholder="Subject name"
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                        value={timing.room}
                        onChange={(e) => handleUpdateTiming(timing.id, 'room', e.target.value)}
                        placeholder="Room number"
                      />
                    </td>
                    <td className="border border-gray-200 px-4 py-2">
                      <button
                        onClick={() => handleRemoveTiming(timing.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition-colors"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {classTimings.length === 0 && (
                  <tr>
                    <td colSpan={6} className="border border-gray-200 px-4 py-8 text-center text-gray-500">
                      No class timings added yet. Click "Add Timing" to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Student List ── */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              <Users className="w-5 h-5 inline mr-2" />
              Student List
            </h3>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {students.filter(s => s.selected).length} of {students.length} selected
              </span>
              <button
                onClick={handleSelectAll}
                className="bg-[#1f4e5f] text-white px-4 py-2 rounded-md text-sm hover:bg-[#1a3d4a] transition-colors"
              >
                {students.every(s => s.selected) ? 'Deselect All' : 'Select All'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border border-gray-200 px-4 py-2 text-left">
                    <button
                      onClick={handleSelectAll}
                      className="flex items-center text-sm font-medium text-gray-700 hover:text-[#1f4e5f]"
                    >
                      {students.every(s => s.selected) ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Roll Number</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
                  <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Email</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-2">
                      <button
                        onClick={() => handleStudentSelection(student.id)}
                        className="flex items-center justify-center"
                      >
                        {student.selected ? (
                          <CheckSquare className="w-4 h-4 text-[#1f4e5f]" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </td>
                    <td className="border border-gray-200 px-4 py-2 text-sm">{student.rollNumber}</td>
                    <td className="border border-gray-200 px-4 py-2 text-sm">{student.name}</td>
                    <td className="border border-gray-200 px-4 py-2 text-sm">{student.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Save Button ── */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isLoading || !selectedCurriculum || !selectedTerm || !selectedCourse || !selectedSection}
            className="bg-[#1f4e5f] text-white px-6 py-2 rounded-md text-sm hover:bg-[#1a3d4a] disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              'Save Class Configuration'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClassManagementPage;
