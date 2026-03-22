import React, { useState, useEffect } from "react";
import { useStudentAssignmentReportService } from "../../../services/ems/studentAssignmentReportService";

interface DropdownOption {
  value: number | string;
  label: string;
}

interface StudentRow {
  id: number;
  usn: string;
  student_name: string;
  marks: string;
}

interface DropdownState {
  curriculumOptions: DropdownOption[];
  semesterOptions: DropdownOption[];
  courseOptions: DropdownOption[];
  sectionOptions: DropdownOption[];
  assignmentOptions: DropdownOption[];
}

interface Filters {
  curriculum: string;
  semester: string;
  course: string;
  section: string;
  assignment: string;
}

const StudentAssignmentReport: React.FC = () => {
  const [filters, setFilters] = useState<Filters>({ 
    curriculum: "", 
    semester: "", 
    course: "", 
    section: "", 
    assignment: ""
  });
  
  const [dropdownOptions, setDropdownOptions] = useState<DropdownState>({ 
    curriculumOptions: [], 
    semesterOptions: [], 
    courseOptions: [], 
    sectionOptions: [], 
    assignmentOptions: [] 
  });

  const [tableData, setTableData] = useState<StudentRow[]>([]);
  const [filteredData, setFilteredData] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const service = useStudentAssignmentReportService();

  // Initial load
  useEffect(() => {
    service.getCurriculums().then((curriculums: any) => {
      setDropdownOptions(prev => ({ ...prev, curriculumOptions: curriculums }));
    }).catch(console.error);
    
    service.getSemesters().then((semesters: any) => {
      setDropdownOptions(prev => ({ ...prev, semesterOptions: semesters }));
    }).catch(console.error);
  }, [service]);

  // Course cascade
  useEffect(() => {
    if (filters.curriculum && filters.semester) {
      service.getCourses(Number(filters.curriculum)).then((courses: any) => {
        setDropdownOptions(prev => ({ ...prev, courseOptions: courses }));
      }).catch(console.error);
    } else {
      setDropdownOptions(prev => ({ ...prev, courseOptions: [] }));
    }
  }, [filters.curriculum, filters.semester, service]);

  // Section cascade
  useEffect(() => {
    if (filters.course) {
      service.getSections({
        course_id: Number(filters.course),
        semester_id: Number(filters.semester),
        curriculum_id: Number(filters.curriculum)
      }).then((sections: any) => {
        setDropdownOptions(prev => ({ ...prev, sectionOptions: sections }));
      }).catch(console.error);
    } else {
      setDropdownOptions(prev => ({ ...prev, sectionOptions: [] }));
    }
  }, [filters.course, filters.semester, filters.curriculum]);

  // Assignment cascade - FIXED: trigger on course+semester (service requirement)
  useEffect(() => {
    if (filters.course && filters.semester) {
      service.getAssignments(Number(filters.course), Number(filters.semester)).then((assignments: any) => {
        setDropdownOptions(prev => ({ ...prev, assignmentOptions: assignments }));
      }).catch(console.error);
    } else {
      setDropdownOptions(prev => ({ ...prev, assignmentOptions: [] }));
    }
  }, [filters.course, filters.semester]);

  // Report load - REMOVED AUTO-LOAD per ManageTopicInstructor pattern

  // Search
  useEffect(() => {
    const filtered = tableData.filter(row =>
      row.usn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.student_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredData(filtered);
  }, [searchTerm, tableData]);

  // Auto-load report on assignment change (original behavior)
  useEffect(() => {
    if (filters.assignment) {
      setLoading(true);
      service.getStudentReport(Number(filters.assignment)).then((data: React.SetStateAction<StudentRow[]>) => {
        setTableData(data);
        setFilteredData(data);
        setLoading(false);
      }).catch(() => {
        setTableData([]);
        setFilteredData([]);
        setLoading(false);
      });
    } else {
      setTableData([]);
      setFilteredData([]);
    }
  }, [filters.assignment]);

  const exportToXLS = async () => {
    if (filters.assignment) {
      try {
        await service.exportXLS(Number(filters.assignment), filters);
      } catch (error) {
        console.error("Export failed:", error);
      }
    }
  };

  const handleFilterChange = (field: keyof Filters, value: string) => {
    setFilters(prev => {
      const updated = { ...prev, [field]: value };
      if (field === "curriculum" || field === "semester") {
        updated.course = "";
        updated.section = "";
        updated.assignment = "";
      } else if (field === "course") {
        updated.section = "";
        updated.assignment = "";
      } else if (field === "section") {
        updated.assignment = "";
      }
      return updated;
    });
    setTableData([]);
    setFilteredData([]);
  };

  return (
    <div className="p-6">
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold">
        Student Assignment Report
      </div>
      
      <div className="border p-4 bg-white rounded-b-md">
        <div className="grid grid-cols-6 gap-4 items-end mb-6">
          {["curriculum", "semester", "course", "section"].map(field => (
            <div key={field}>
              <label className="block text-sm font-medium mb-1 capitalize">
                {field.charAt(0).toUpperCase() + field.slice(1)} *
              </label>
              <select 
                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={filters[field as keyof Filters]} 
                onChange={(e) => handleFilterChange(field as keyof Filters, e.target.value)}
              >
                <option value="">Select {field}</option>
                {(dropdownOptions[`${field}Options` as keyof DropdownState] as DropdownOption[] || []).map((o) => (
                  <option key={o.value} value={o.value.toString()}>{o.label}</option>
                ))}
              </select>
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium mb-1">Assignment *</label>
            <div className="flex gap-2">
              <select 
                className="flex-1 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" 
                value={filters.assignment} 
                onChange={(e) => handleFilterChange("assignment" as keyof Filters, e.target.value)}
              >
                <option value="">Select Assignment</option>
                {(dropdownOptions.assignmentOptions as DropdownOption[] || []).map((o) => (
                  <option key={o.value} value={o.value.toString()}>{o.label}</option>
                ))}
              </select>
              <button 
                onClick={exportToXLS}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
                disabled={!filters.assignment}
              >
                Export .xls
              </button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Search by USN/Student Name</label>
          <input
            type="text"
            placeholder="Search USN/Student Name..."
            className="w-full max-w-md border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading student data...</p>
          </div>
        ) : filteredData.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sl No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student USN</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredData.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{row.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{row.usn}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{row.student_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">{row.marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? "No students match the search term." : "Select Assignment to view student marks."}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentAssignmentReport;