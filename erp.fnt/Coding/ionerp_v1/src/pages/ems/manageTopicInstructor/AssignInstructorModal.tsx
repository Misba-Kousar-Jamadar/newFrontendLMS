import React, { useEffect, useState } from "react";
import { useTopicService } from "../../../services/ems/topicService";

type Topic = {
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
  is_imported?: boolean;
};

type Instructor = {
  value: number;
  label: string;
};

type TopicWithInstructor = Topic & {
  selectedInstructor: number | null;
};

interface AssignInstructorModalProps {
  filters: {
    curriculum: number;
    semester: number;
    course: number;
    section: number;
  };
  close: () => void;
  refresh: () => void;
  topics: Topic[];
  updateTopicInTable?: (topicId: number, updates: Partial<Topic>) => void;
  addTopicToTable?: (newTopic: Topic) => void;
}

export default function AssignInstructorModal({ filters, close, refresh, topics: allTopics, updateTopicInTable, addTopicToTable }: AssignInstructorModalProps) {
  console.log("DEBUG: AssignInstructorModal rendered with filters:", filters, "topics from parent:", allTopics);
  const topicService = useTopicService();

  const [topics, setTopics] = useState<TopicWithInstructor[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(false);
  const [importingTopics, setImportingTopics] = useState(false);

  const isValidFilters = filters.course && filters.semester && filters.section && filters.curriculum;

  useEffect(() => {
    if (isValidFilters) {
      loadCudosTopics();
      loadInstructors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isValidFilters]);

  const loadCudosTopics = async () => {
    try {
      setLoading(true);
      
      const allTopicsRes: any = await topicService.getTopicList({
        course_id: filters.course,
        semester_id: filters.semester,
        section_id: filters.section
      });
      
      console.log("DEBUG: All topics response:", allTopicsRes);
      const allTopicsArray = Array.isArray(allTopicsRes) ? allTopicsRes : (allTopicsRes?.data || []);
      
      if (allTopicsArray.length > 0) {
        const topicsWithInstructor: TopicWithInstructor[] = (allTopicsArray as any[]).map((t: any) => ({
          ...t,
          topic_id: t.topic_id,
          topic_title: t.topic_title,
          topic_code: t.topic_code,
          topic_hrs: t.topic_hrs,
          num_of_sessions: t.num_of_sessions,
          mapping_id: t.mapping_id || t.inst_map_id || null,
          instructor_id: t.instructor_id,
          instructor_name: t.instructor_name || "Not Assigned",
          selectedInstructor: t.instructor_id || null
        }));
        setTopics(topicsWithInstructor);
      } else {
        const topicsWithInstructor: TopicWithInstructor[] = allTopics.map((t: Topic) => ({
          ...t,
          selectedInstructor: t.instructor_id || null
        }));
        setTopics(topicsWithInstructor);
      }
    } catch (error) {
      console.error("Error loading topics", error);
      const topicsWithInstructor: TopicWithInstructor[] = allTopics.map((t: Topic) => ({
        ...t,
        selectedInstructor: t.instructor_id || null
      }));
      setTopics(topicsWithInstructor);
    } finally {
      setLoading(false);
    }
  };

  const loadInstructors = async () => {
    try {
      const res: any = await topicService.getInstructorList();
      console.log("DEBUG: Instructor list response:", res);
      const data = Array.isArray(res) ? res : (res?.data || []);
      console.log("DEBUG: Processed instructor data:", data);
      setInstructors(data as Instructor[]);
    } catch (error) {
      console.error("Error loading instructors", error);
    }
  };

  const handleInstructorChange = (topicId: number, instructorId: number) => {
    setTopics(prev => prev.map(t => 
      t.topic_id === topicId 
        ? { ...t, selectedInstructor: instructorId }
        : t
    ));
  };

  const importTopics = async () => {
    try {
      const topicsToProcess = topics.filter(t => t.selectedInstructor !== null);
      
      if (topicsToProcess.length === 0) {
        alert("Please select instructors for at least one topic.");
        return;
      }

      setImportingTopics(true);
      
      // Process each topic
      for (const topic of topicsToProcess) {
        const instructor = instructors.find(i => i.value === topic.selectedInstructor);
        const instructorName = instructor ? instructor.label : "Assigned";
        
        if (topic.mapping_id) {
          // Update existing mapping
          await topicService.updateMapping(topic.mapping_id, {
            instructor_id: topic.selectedInstructor || 0
          });
          
          // Update in table directly without refresh
          if (updateTopicInTable) {
            updateTopicInTable(topic.topic_id, {
              instructor_id: topic.selectedInstructor || undefined,
              instructor_name: instructorName
            });
          }
        } else {
          // Import new topic
          const response: any = await topicService.importCudosTopics({
            course_id: filters.course,
            semester_id: filters.semester,
            section_id: filters.section,
            topic_ids: [topic.topic_id],
            instructor_id: topic.selectedInstructor || 0,
            academic_batch_id: filters.curriculum
          });
          
          // Add to table directly without refresh
          if (addTopicToTable) {
            const mappingId = response?.data?.[0]?.mapping_id || response?.mapping_id;
            addTopicToTable({
              id: Date.now(),
              topic_id: topic.topic_id,
              topic_title: topic.topic_title,
              topic_code: topic.topic_code,
              topic_hrs: topic.topic_hrs,
              num_of_sessions: topic.num_of_sessions,
              course_id: filters.course,
              section_id: filters.section,
              instructor_id: topic.selectedInstructor || undefined,
              instructor_name: instructorName,
              mapping_id: mappingId,
              is_imported: true
            });
          }
        }
      }
      
      alert("Topics imported/updated successfully!");
      close();
    } catch (error) {
      console.error("Error importing topics", error);
      alert("Error importing topics");
    } finally {
      setImportingTopics(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050, backgroundColor: 'rgba(0,0,0,0.5)', overflowY: 'auto' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              Import Topics & Assign Instructors
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={close}
            ></button>
          </div>

          <div className="modal-body">
            {!isValidFilters && (
              <div className="alert alert-warning">
                Please select all required filters (Curriculum, Semester, Course, Section) from the main page before assigning instructors.
              </div>
            )}

            {isValidFilters && loading && (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading topics...</p>
              </div>
            )}

            {!loading && topics.length === 0 && (
              <div className="alert alert-info">
                No topics available for import. All topics may have already been imported.
              </div>
            )}

            {!loading && topics.length > 0 && (
              <>
                <div className="alert alert-info mb-3">
                  <strong>Instructions:</strong> Select instructors for topics you want to import, then click "Import Topics"
                </div>
                
                <div className="table-responsive">
                  <table className="table table-bordered table-striped table-hover">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: '50px' }}>Sl.No</th>
                        <th>Topic Title</th>
                        <th>Topic Code</th>
                        <th>Hours</th>
                        <th>Current Instructor</th>
                        <th>Select Instructor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topics.map((topic, index) => (
                        <tr key={topic.topic_id}>
                          <td>{index + 1}</td>
                          <td>{topic.topic_title}</td>
                          <td>{topic.topic_code}</td>
                          <td>{topic.topic_hrs || topic.num_of_sessions || "-"} hrs</td>
                          <td>
                            {topic.instructor_name || "Not Assigned"}
                          </td>
                          <td>
                            <select
                              className="form-select"
                              value={topic.selectedInstructor || ""}
                              onChange={(e) => handleInstructorChange(topic.topic_id, Number(e.target.value))}
                            >
                              <option value="">-- Select Instructor --</option>
                              {instructors.map(inst => (
                                <option key={inst.value} value={inst.value}>
                                  {inst.label}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={close}
            >
              Close
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={importTopics}
              disabled={importingTopics || topics.length === 0 || !isValidFilters}
            >
              {importingTopics ? 'Importing...' : 'Import Topics'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

