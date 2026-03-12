// import React, { useMemo, useState } from "react";
// import DataTable from "../../../../components/Table/DataTable";
// import { useTopicService } from "../../../../services/ems/topicService";

// interface TopicRow {
//   id: number;
//   topicTitle: string;
//   lessonSchedule: string;
//   deliveryDate: string;
//   handledBy: string;
// }

// const ManageTopicInstructor: React.FC = () => {
//   // ✅ filters state
//   const [filters, setFilters] = useState({
//     curriculum: "",
//     term: "",
//     course: "",
//     section: "",
//   });

//   // ✅ table state (initially empty like real system)
//   const [tableData, setTableData] = useState<TopicRow[]>([]);

//   // ✅ AG GRID columns (IMPORTANT: field names must match rowData)
//   const columnDefs = useMemo(
//     () => [
//       {
//         headerName: "Sl No.",
//         valueGetter: (params: any) => params.node.rowIndex + 1,
//         width: 100,
//       },
//       {
//         headerName: "Topic Title",
//         field: "topicTitle",
//         flex: 1,
//       },
//       {
//         headerName: "Lesson Schedule",
//         field: "lessonSchedule",
//         flex: 2,
//       },
//       {
//         headerName: "Delivery date",
//         field: "deliveryDate",
//         width: 150,
//       },
//       {
//         headerName: "Handled by",
//         field: "handledBy",
//         width: 180,
//       },
//       {
//         headerName: "Edit",
//         field: "action",
//         width: 100,
//         cellRenderer: () => (
//           <span style={{ cursor: "pointer" }}>✏️</span>
//         ),
//       },
//     ],
//     []
//   );

//   // ✅ Import Topics button (dummy for now)
//   const handleImportTopics = () => {
//     // later your backend will replace this
//     const dummyData: TopicRow[] = [
//       {
//         id: 1,
//         topicTitle: "Software Engineering process",
//         lessonSchedule:
//           "Professional software development, Software engineering ethics",
//         deliveryDate: "01-12-2025",
//         handledBy: "Dr. Dhanalakshmi",
//       },
//       {
//         id: 2,
//         topicTitle: "Agile Software Development",
//         lessonSchedule: "Agile methods",
//         deliveryDate: "01-01-2025",
//         handledBy: "Dr. Dhanalakshmi",
//       },
//     ];

//     setTableData(dummyData);
//   };

//   return (
//     <div className="p-6">
//       {/* 🔷 Header */}
//       <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold">
//         Manage Topic Instructor
//       </div>

//       <div className="border rounded-b-md p-4 bg-white">
//         {/* 🔷 Filters */}
//         <div className="grid grid-cols-5 gap-4 items-end mb-6">
//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Curriculum *
//             </label>
//             <select className="w-full border rounded px-2 py-2">
//               <option>Select Curriculum</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Term *
//             </label>
//             <select className="w-full border rounded px-2 py-2">
//               <option>Select Term</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Course *
//             </label>
//             <select className="w-full border rounded px-2 py-2">
//               <option>Select Course</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Section *
//             </label>
//             <select className="w-full border rounded px-2 py-2">
//               <option>Select Section</option>
//             </select>
//           </div>

//           <div className="flex justify-end">
//             <button
//               onClick={handleImportTopics}
//               className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
//             >
//               Import Topics
//             </button>
//           </div>
//         </div>

//         {/* ✅ PROJECT DATATABLE (AG GRID WRAPPER) */}
//         <DataTable
//           columnDefs={columnDefs}
//           rowData={tableData}
//           pagination
//           pageSize={10}
//         />
//       </div>
//     </div>
//   );
// };

// export default ManageTopicInstructor;

import React, { useMemo, useState, useEffect } from "react";
import DataTable from "../../../../components/Table/DataTable";
import { useTopicService } from "../../../../services/ems/topicService";

interface TopicRow {
  id: number;
  topicTitle: string;
  lessonSchedule: string;
  deliveryDate: string;
  handledBy: string;
}

const ManageTopicInstructor: React.FC = () => {
  const topicService = useTopicService();

  // ✅ filters state
  const [filters, setFilters] = useState({
    curriculum: "",
    term: "",
    course: "",
    section: "",
  });

  // ✅ dropdown states
  const [courseOptions, setCourseOptions] = useState<any[]>([]);
  const [sectionOptions, setSectionOptions] = useState<any[]>([]);

  // ✅ table state
  const [tableData, setTableData] = useState<TopicRow[]>([]);

  // =====================================================
  // ✅ LOAD COURSE LIST
  // =====================================================
  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res: any = await topicService.getCourseList({
          curriculum_id: filters.curriculum || 1,
          term_id: filters.term || 1,
        });

        if (res?.data) {
          setCourseOptions(res.data);
        }
      } catch (err) {
        console.error("Course list error", err);
      }
    };

    loadCourses();
  }, [filters.curriculum, filters.term]);

  // =====================================================
  // ✅ LOAD SECTION LIST
  // =====================================================
  useEffect(() => {
    const loadSections = async () => {
      if (!filters.course) return;

      try {
        const res: any = await topicService.getSectionList({
          program_id: filters.course,
          semester: filters.term,
        });

        if (res?.data) {
          setSectionOptions(res.data);
        }
      } catch (err) {
        console.error("Section list error", err);
      }
    };

    loadSections();
  }, [filters.course, filters.term]);

  // =====================================================
  // ✅ LOAD TOPIC LIST
  // =====================================================
  const loadTopics = async () => {
    try {
      const res: any = await topicService.getTopicList({
        academic_batch_id: filters.curriculum,
        semester: filters.term,
        course_id: filters.course,
        section: filters.section,
      });

      if (res?.data) {
        const formatted = res.data.map((item: any, index: number) => ({
          id: index + 1,
          topicTitle: item.topic_title,
          lessonSchedule: item.topic_content,
          deliveryDate: item.delivery_date,
          handledBy: item.course_teacher,
        }));

        setTableData(formatted);
      }
    } catch (err) {
      console.error("Topic list error", err);
    }
  };

  // =====================================================
  // ✅ IMPORT TOPICS BUTTON
  // =====================================================
  const handleImportTopics = async () => {
    try {
      await topicService.importTopic({
        course_id: filters.course,
        section: filters.section,
      });

      // reload table after import
      loadTopics();
    } catch (err) {
      console.error("Import topic error", err);
    }
  };

  // =====================================================
  // ✅ AG GRID columns
  // =====================================================
  const columnDefs = useMemo(
    () => [
      {
        headerName: "Sl No.",
        valueGetter: (params: any) => params.node.rowIndex + 1,
        width: 100,
      },
      {
        headerName: "Topic Title",
        field: "topicTitle",
        flex: 1,
      },
      {
        headerName: "Lesson Schedule",
        field: "lessonSchedule",
        flex: 2,
      },
      {
        headerName: "Delivery date",
        field: "deliveryDate",
        width: 150,
      },
      {
        headerName: "Handled by",
        field: "handledBy",
        width: 180,
      },
      {
        headerName: "Edit",
        field: "action",
        width: 100,
        cellRenderer: () => (
          <span style={{ cursor: "pointer" }}>✏️</span>
        ),
      },
    ],
    []
  );

  // =====================================================
  // ✅ RENDER
  // =====================================================
  return (
    <div className="p-6">
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold">
        Manage Topic Instructor
      </div>

      <div className="border rounded-b-md p-4 bg-white">
        {/* 🔷 Filters */}
        <div className="grid grid-cols-5 gap-4 items-end mb-6">
          {/* Curriculum */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Curriculum *
            </label>
            <select
              className="w-full border rounded px-2 py-2"
              value={filters.curriculum}
              onChange={(e) =>
                setFilters({ ...filters, curriculum: e.target.value })
              }
            >
              <option value="">Select Curriculum</option>
              <option value="1">B.E in CSE 2018-2022</option>
            </select>
          </div>

          {/* Term */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Term *
            </label>
            <select
              className="w-full border rounded px-2 py-2"
              value={filters.term}
              onChange={(e) =>
                setFilters({ ...filters, term: e.target.value })
              }
            >
              <option value="">Select Term</option>
              <option value="5">5 - Semester</option>
            </select>
          </div>

          {/* Course */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Course *
            </label>
            <select
              className="w-full border rounded px-2 py-2"
              value={filters.course}
              onChange={(e) =>
                setFilters({ ...filters, course: e.target.value })
              }
            >
              <option value="">Select Course</option>
              {courseOptions.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.course_name}
                </option>
              ))}
            </select>
          </div>

          {/* Section */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Section *
            </label>
            <select
              className="w-full border rounded px-2 py-2"
              value={filters.section}
              onChange={(e) =>
                setFilters({ ...filters, section: e.target.value })
              }
            >
              <option value="">Select Section</option>
              {sectionOptions.map((s: any) => (
                <option key={s.id} value={s.section}>
                  {s.section}
                </option>
              ))}
            </select>
          </div>

          {/* Import Button */}
          <div className="flex justify-end">
            <button
              onClick={handleImportTopics}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
            >
              Import Topics
            </button>
          </div>
        </div>

        {/* ✅ Data Table */}
        <DataTable
          columnDefs={columnDefs}
          rowData={tableData}
          pagination
          pageSize={10}
        />
      </div>
    </div>
  );
};

export default ManageTopicInstructor;