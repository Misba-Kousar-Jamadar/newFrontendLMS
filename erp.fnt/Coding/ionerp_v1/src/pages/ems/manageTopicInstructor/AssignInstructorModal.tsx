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
}

export default function AssignInstructorModal({ filters, close, refresh, topics: allTopics }: AssignInstructorModalProps) {
  console.log("DEBUG: AssignInstructorModal rendered with filters:", filters, "topics:", allTopics);
  const topicService = useTopicService();

  const [topics, setTopics] = useState<TopicWithInstructor[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(false);

  // Validate filters before making API calls
  const isValidFilters = filters.course && filters.semester && filters.section && filters.curriculum;

  useEffect(() => {
    if (allTopics && allTopics.length > 0) {
      // Use the passed topics from parent component
      const topicsWithInstructor: TopicWithInstructor[] = allTopics.map((t: Topic) => ({
        ...t,
        selectedInstructor: t.instructor_id || null
      }));
      setTopics(topicsWithInstructor);
    }
    
    // Only load instructors if filters are valid
    if (isValidFilters) {
      loadInstructors();
    }
  }, [allTopics, isValidFilters]);

  // -------------------------
  // Load Instructors
  // -------------------------
  const loadInstructors = async () => {
    console.log("DEBUG: loadInstructors called with course_id:", filters.course);
    
    if (!filters.course) {
      console.warn("Cannot load instructors: course_id is missing");
      return;
    }
    
    try {
      console.log("DEBUG: Calling getInstructorList API...");
      const res: any = await topicService.getInstructorList({
        course_id: filters.course
      });

      console.log("DEBUG: Instructor list response:", res);
      const data = Array.isArray(res) ? res : (res?.data || []);
      console.log("DEBUG: Processed instructor data:", data);
      setInstructors(data as Instructor[]);
    } catch (error) {
      console.error("Error loading instructors", error);
    }
  };

  // -------------------------
  // Handle Instructor Selection for each topic
  // -------------------------
  const handleInstructorChange = (topicId: number, instructorId: number) => {
    setTopics(prev => prev.map(t => 
      t.topic_id === topicId 
        ? { ...t, selectedInstructor: instructorId }
        : t
    ));
  };

  // -------------------------
  // Import/Update Topics
  // -------------------------
  const importTopics = async () => {
    console.log("DEBUG: importTopics called");
    console.log("DEBUG: topics state:", topics);
    console.log("DEBUG: filters:", filters);
    
    try {
      // Get topics that have an instructor selected
      const topicsToProcess = topics.filter(t => t.selectedInstructor !== null && t.selectedInstructor !== undefined);
      console.log("DEBUG: topicsToProcess:", topicsToProcess);
      
      if (topicsToProcess.length === 0) {
        alert("Please select an instructor for at least one topic.");
        return;
      }

      setLoading(true);
      
      // Process each topic: import new ones, update existing ones
      for (const topic of topicsToProcess) {
        console.log("DEBUG: Processing topic:", topic);
        
        if (topic.mapping_id) {
          // Update existing mapping
          console.log("DEBUG: Updating mapping_id:", topic.mapping_id, "with instructor_id:", topic.selectedInstructor);
          await topicService.updateMapping(topic.mapping_id, {
            instructor_id: topic.selectedInstructor!
          });
          console.log("DEBUG: Mapping updated successfully");
        } else {
          // Import new topic
          console.log("DEBUG: Importing new topic with instructor_id:", topic.selectedInstructor);
          await topicService.importCudosTopics({
            course_id: filters.course,
            semester_id: filters.semester,
            section_id: filters.section,
            topic_ids: [topic.topic_id],
            instructor_id: topic.selectedInstructor!,
            academic_batch_id: filters.curriculum
          });
          console.log("DEBUG: Topic imported successfully");
        }
      }
      
      alert("Successfully assigned instructor");
      refresh();
      close();
    } catch (error) {
      console.error("Error importing topics", error);
      alert("Error importing topics");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // UI
  // -------------------------
  return (
    <div className="modal show d-block" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050, backgroundColor: 'rgba(0,0,0,0.5)', overflowY: 'auto' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              Assign/Update Topic Instructors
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
              </div>
            )}

            {!loading && topics.length === 0 && (
              <div className="alert alert-info">
                No topics available. Please select a valid course/section combination.
              </div>
            )}

            {!loading && topics.length > 0 && (
              <>
                <div className="alert alert-info mb-3">
                  <strong>Instructions:</strong> Select or change instructors for topics, then click "Save Changes"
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
                        <th>Assign Instructor</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topics.map((topic, index) => (
                        <tr key={topic.topic_id}>
                          <td>{index + 1}</td>
                          <td>{topic.topic_title}</td>
                          <td>{topic.topic_code}</td>
                          <td>{topic.topic_hrs} hrs</td>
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
              disabled={loading || topics.length === 0 || !isValidFilters}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
