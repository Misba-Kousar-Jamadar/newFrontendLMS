import React, { useMemo, useState, useEffect, useCallback } from "react";
import DataTable from "../../../components/Table/DataTable";
import { useTopicService } from "../../../services/ems/topicService";
import EditTopicPage from "./EditTopicPage";
import AssignInstructorModal from "./AssignInstructorModal";

// --- Types & Interfaces ---
interface DropdownOption {
  value: number | string;
  label: string;
  [key: string]: any;
}

interface TopicRow {
  id: number;
  mapping_id?: number;
  topic_id: number;
  crs_id?: number;
  course_id?: number;
  topic_title: string;
  topic_code: string;
  topic_hrs: string;
  num_of_sessions: number;
  section_id?: number;
  instructor_id?: number;
  instructor_name?: string;
  lesson_schedule?: string;
  conduction_date?: string;
  actual_delivery_date?: string;
  marks_expt?: number;
  is_imported?: boolean; // Add this flag
}

interface DropdownState {
  curriculumOptions: DropdownOption[];
  semesterOptions: DropdownOption[];
  courseOptions: DropdownOption[];
  sectionOptions: DropdownOption[];
}

const ManageTopicInstructor: React.FC = () => {
  console.log("DEBUG: ManageTopicInstructor component rendered");
  const topicService = useTopicService();

  const [filters, setFilters] = useState({ 
    curriculum: "", 
    semester: "", 
    course: "", 
    section: "" 
  });
  
  const [dropdownOptions, setDropdownOptions] = useState<DropdownState>({ 
    curriculumOptions: [], 
    semesterOptions: [], 
    courseOptions: [], 
    sectionOptions: [] 
  });

  // Debug: Log dropdownOptions changes
  useEffect(() => {
    console.log("DEBUG: dropdownOptions changed:", dropdownOptions);
  }, [dropdownOptions]);

  const [tableData, setTableData] = useState<TopicRow[]>([]);
  const [editingTopic, setEditingTopic] = useState<TopicRow | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // ✅ INITIAL LOAD (Curriculum & Semester)
  // =====================================================
  useEffect(() => {
    console.log("DEBUG: ManageTopicInstructor useEffect running");
    // 1. Load Curriculum (Academic Batch)
    console.log("DEBUG: Calling getCurriculumList");
    topicService.getCurriculumList().then((res: any) => {
      console.log("DEBUG: Curriculum response:", res);
      const dataArray = Array.isArray(res) ? res : (res?.data || []);
      console.log("DEBUG: Curriculum dataArray:", dataArray);
      if (Array.isArray(dataArray)) {
        const options = dataArray.map((item: any) => ({
          value: item.value || item.id || item.academic_batch_id || item.batch_id,
          label: item.label || item.name || item.academic_batch_name || item.batch_name || item.academic_batch_code || `Batch ${item.academic_batch_id || item.id}`,
        }));
        console.log("DEBUG: Setting curriculum options:", options);
        setDropdownOptions(prev => {
          const newState = { ...prev, curriculumOptions: options };
          console.log("DEBUG: New dropdownOptions state:", newState);
          return newState;
        });
      }
    }).catch((error) => {
      console.error("DEBUG: Error loading curriculum:", error);
    });

    // 2. Load Semester
    console.log("DEBUG: Calling getSemesterList");
    topicService.getSemesterList().then((res: any) => {
      console.log("DEBUG: Semester response:", res);
      const dataArray = Array.isArray(res) ? res : (res?.data || []);
      console.log("DEBUG: Semester dataArray:", dataArray);
      if (Array.isArray(dataArray)) {
        const options = dataArray.map((item: any) => ({
          value: item.value || item.id || item.semester_id || item.sem_id,
          label: item.label || item.name || item.semester_name || `Semester ${item.semester || item.semester_id || item.id}`,
        }));
        console.log("DEBUG: Setting semester options:", options);
        setDropdownOptions(prev => {
          const newState = { ...prev, semesterOptions: options };
          console.log("DEBUG: New dropdownOptions state:", newState);
          return newState;
        });
      }
    }).catch((error) => {
      console.error("DEBUG: Error loading semester:", error);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =====================================================
  // ✅ CASCADING LOAD (Courses based on Curriculum + Sem)
  // =====================================================
  useEffect(() => {
    if (filters.curriculum && filters.semester) {
      topicService.getCourseList({ 
        curriculum_id: Number(filters.curriculum), 
        semester_id: Number(filters.semester) 
      }).then((res: any) => {
        const dataArray = Array.isArray(res) ? res : (res?.data || res?.courses || []);
        if (Array.isArray(dataArray)) {
          const options = dataArray.map((item: any) => ({
            value: item.value || item.course_id || item.crs_id || item.id,
            label: item.label || item.course_name || item.crs_title || item.title || `Course ${item.course_id || item.id}`,
          }));
          setDropdownOptions(prev => ({ ...prev, courseOptions: options }));
        }
      });
    } else {
      setDropdownOptions(prev => ({ ...prev, courseOptions: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.curriculum, filters.semester]);

  // =====================================================
  // ✅ CASCADING LOAD (Sections based on Curriculum + Semester [+ Course])
  // =====================================================
  useEffect(() => {
    if (filters.semester) {
      const payload: any = {
        semester_id: Number(filters.semester),
      };
      if (filters.curriculum) payload.academic_batch_id = Number(filters.curriculum);
      if (filters.course) payload.course_id = Number(filters.course);

      topicService.getSectionList(payload).then((res: any) => {
        const dataArray = Array.isArray(res) ? res : (res?.data || res?.sections || []);
        if (Array.isArray(dataArray)) {
          const options = dataArray.map((item: any) => ({
            value: item.value || item.id || item.section_id,
            label: item.label || item.section || item.section_name || `Section ${item.id || item.section_id}`,
          }));
          setDropdownOptions(prev => ({ ...prev, sectionOptions: options }));
        }
      });
    } else {
      setDropdownOptions(prev => ({ ...prev, sectionOptions: [] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.semester, filters.curriculum, filters.course]);

  // =====================================================
  // ✅ LOAD TOPICS (from LMS mapping tables)
  // =====================================================
  const loadTopics = useCallback(async () => {
    if (!filters.course || !filters.semester || !filters.section) {
      setTableData([]);
      return;
    }
    setLoading(true);
    try {
      const payload: any = {
        course_id: Number(filters.course),
        semester_id: Number(filters.semester),
        section_id: Number(filters.section),
      };

      console.log("DEBUG: Loading topic list with payload:", payload);
      const res: any = await topicService.getTopicList(payload);
      console.log("DEBUG: Topic list response:", res);
      
      const dataArray = Array.isArray(res) ? res : (res?.data || []);
      console.log("DEBUG: Processed data array:", dataArray);
      
      if (Array.isArray(dataArray)) {
        const mappedData = dataArray.map((item: any, idx: number) => ({
          id: idx + 1,
          mapping_id: item.mapping_id || item.inst_map_id || item.map_id,
          topic_id: item.topic_id,
          crs_id: item.crs_id || item.course_id,
          course_id: item.course_id || item.crs_id || Number(filters.course),
          topic_title: item.topic_title || item.topic_name || item.title,
          topic_code: item.topic_code || item.code,
          topic_hrs: String(item.topic_hrs ?? item.topic_hours ?? ""),
          num_of_sessions: Number(item.num_of_sessions ?? item.no_of_sessions ?? 0),
          section_id: item.section_id || Number(filters.section),
          instructor_id: item.instructor_id,
          instructor_name: item.instructor_name || item.instructor || item.faculty_name || "Not Assigned",
          lesson_schedule:
            item.lesson_schedule ||
            item.portion_to_be_covered_per_hour ||
            item.portion_to_be_covered ||
            item.portion ||
            "",
          conduction_date: item.conduction_date,
          actual_delivery_date: item.actual_delivery_date || item.delivery_date,
          marks_expt: item.marks_expt,
          is_imported: item.is_imported || false, // Add the imported flag
        }));
        setTableData(mappedData);
        console.log("DEBUG: Set table data with", mappedData.length, "items");
        console.log("DEBUG: Set table data with", mappedData.length, "items");
      } else {
        setTableData([]);
        console.log("DEBUG: Set empty table data");
      }
    } catch (error) {
      console.error("Failed to load topics", error);
      setTableData([]);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.course, filters.semester, filters.section]);

  // Auto-load topics whenever valid filters are selected
  useEffect(() => {
    if (filters.course && filters.semester && filters.section) {
      loadTopics();
    } else {
      setTableData([]);
    }
  }, [filters.course, filters.semester, filters.section]);

  // =====================================================
  // ✅ IMPORT HANDLER - Open Assign Instructor Modal (Cudos topics)
  // =====================================================
  const handleImportTopics = async () => {
    if (!filters.curriculum || !filters.course || !filters.semester || !filters.section) {
      alert("Please select Curriculum, Semester, Course and Section first");
      return;
    }

    // Load all CUDOS topics for this course before opening modal
    setLoading(true);
    try {
      const payload = {
        course_id: Number(filters.course),
        semester_id: Number(filters.semester),
        section_id: Number(filters.section),
      };
      
      const res: any = await topicService.getTopicList(payload);
      const dataArray = Array.isArray(res) ? res : (res?.data || []);
      
      if (Array.isArray(dataArray)) {
        // Get all topics (both imported and not imported)
        const allTopics = dataArray.map((item: any, idx: number) => ({
          id: idx + 1,
          mapping_id: item.mapping_id || item.inst_map_id || item.map_id,
          topic_id: item.topic_id,
          crs_id: item.crs_id || item.course_id,
          course_id: item.course_id || item.crs_id || Number(filters.course),
          topic_title: item.topic_title || item.topic_name || item.title,
          topic_code: item.topic_code || item.code,
          topic_hrs: String(item.topic_hrs ?? item.topic_hours ?? ""),
          num_of_sessions: Number(item.num_of_sessions ?? item.no_of_sessions ?? 0),
          section_id: item.section_id || Number(filters.section),
          instructor_id: item.instructor_id,
          instructor_name: item.instructor_name || item.instructor || "Not Assigned",
          lesson_schedule: item.lesson_schedule || "",
          conduction_date: item.conduction_date,
          actual_delivery_date: item.actual_delivery_date || item.delivery_date,
          is_imported: item.is_imported || false,
        }));
        
        setTableData(allTopics);
      }
    } catch (error) {
      console.error("Error loading topics for import:", error);
    } finally {
      setLoading(false);
    }
    
    // Open the modal (DO NOT reset filters)
    setShowAssignModal(true);
  };

  // =====================================================
  // ✅ EDIT HANDLER
  // =====================================================
  const handleEdit = (topic: TopicRow) => {
    console.log("Edit topic:", topic);
    setEditingTopic(topic);
  };

  // =====================================================
  // ✅ TABLE COLUMN DEFINITIONS
  // Columns: Sl No, Topic Title, Lesson Schedule, Delivery Date, Handled By, Edit
  // =====================================================
  const columnDefs = useMemo(() => [
    { headerName: "Sl No", valueGetter: (p: any) => p.node.rowIndex + 1, width: 70 },
    { headerName: "Topic Title", field: "topic_title", flex: 1, minWidth: 200 },
    { headerName: "Lesson Schedule", field: "lesson_schedule", flex: 1, minWidth: 250 },
    { headerName: "Delivery Date", field: "actual_delivery_date", width: 130 },
    { 
      headerName: "Handled By", 
      field: "instructor_name", 
      width: 150,
      valueGetter: (p: any) => p.data.instructor_name || "Not Assigned"
    },
    { 
      headerName: "Edit", 
      width: 80,
      cellRenderer: (p: any) => {
        // Edit button is active for all selected values
        return (
          <button 
            onClick={() => handleEdit(p.data)}
            style={{
              background: '#1f4e5f',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            Edit
          </button>
        );
      }
    },
  ], []);

  // =====================================================
  // ✅ RENDER
  // =====================================================
  return (
    <div className="p-6">
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold">
          Manage Topic Instructor
      </div>
      
      <div className="border p-4 bg-white rounded-b-md">
        <div className="grid grid-cols-5 gap-4 items-end mb-6">
          {["curriculum", "semester", "course", "section"].map(field => (
            <div key={field}>
              <label className="block text-sm font-medium mb-1 capitalize">{field} *</label>
              <select 
                className="w-full border rounded px-2 py-2" 
                value={filters[field as keyof typeof filters]} 
                onChange={(e) => {
                    const val = e.target.value;
                    setFilters(prev => {
                        const updated = { ...prev, [field]: val };
                        // Reset dependent dropdowns when parent changes
                        if (field === "curriculum" || field === "semester") { 
                            updated.course = ""; 
                            updated.section = ""; 
                        }
                        if (field === "course") updated.section = "";
                        return updated;
                    });
                }}
              >
                <option value="">Select {field}</option>
                {dropdownOptions[`${field}Options` as keyof typeof dropdownOptions]?.map((o: DropdownOption) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          ))}
          <button 
            onClick={handleImportTopics} 
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition"
            disabled={!filters.course || !filters.semester || !filters.section}
          >
              Import Topics
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-4">
            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Loading topics...
          </div>
        ) : (
          <DataTable columnDefs={columnDefs} rowData={tableData} pagination pageSize={10} />
        )}
      </div>

      {/* Edit Topic & Lesson Schedule */}
      {editingTopic && (
        <EditTopicPage 
          topic={editingTopic}
          academic_batch_id={Number(filters.curriculum)}
          semester_id={Number(filters.semester)}
          close={() => setEditingTopic(null)}
          refresh={loadTopics}
        />
      )}

      {/* Assign Topics to Course Instructor (Import Topics) */}
      {showAssignModal && (
        <AssignInstructorModal
          filters={{
            curriculum: Number(filters.curriculum),
            semester: Number(filters.semester),
            course: Number(filters.course),
            section: Number(filters.section),
          }}
          topics={tableData}
          close={() => setShowAssignModal(false)}
          refresh={loadTopics}
        />
      )}
    </div>
  );
};

export default ManageTopicInstructor;