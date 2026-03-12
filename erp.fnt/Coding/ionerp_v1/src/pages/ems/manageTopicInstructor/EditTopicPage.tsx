import React, { useEffect, useState } from "react";
import { useTopicService } from "../../../services/ems/topicService";

type Schedule = {
  schedule_id: number;
  topic_id: number;
  session_number: number;
  portion_to_be_covered?: string | null;
  conduction_date: string | null;
  actual_delivery_date: string | null;
};

type Instructor = {
  value: number;
  label: string;
};

interface EditTopicPageProps {
  topic: {
    topic_id: number;
    topic_title: string;
    topic_code: string;
    mapping_id?: number;
    course_id?: number;
    section_id?: number;
  };
  academic_batch_id: number;
  semester_id: number;
  close: () => void;
  refresh: () => void;
}

export default function EditTopicPage({ topic, academic_batch_id, semester_id, close, refresh }: EditTopicPageProps) {
  const topicService = useTopicService();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [selectedInstructor, setSelectedInstructor] = useState<number>(0);
  const [showExtraClass, setShowExtraClass] = useState(false);
  const [showAddNewTopic, setShowAddNewTopic] = useState(false);
  const [extraClassData, setExtraClassData] = useState({
    date: "",
    startTime: "",
    endTime: "",
    notes: ""
  });
  const [newTopicData, setNewTopicData] = useState({
    topic_title: "",
    topic_code: "",
    topic_content: "",
    topic_hrs: "",
    num_of_sessions: 1,
    instructor_id: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSchedules();
    loadInstructors();
    const instId = (topic as any).instructor_id;
    if (instId) setSelectedInstructor(Number(instId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.topic_id, topic.mapping_id]);

  // -------------------------
  // Load Schedules
  // -------------------------
  const loadSchedules = async () => {
    try {
      const mapId = topic.mapping_id ?? (topic as any).inst_map_id;
      if (!mapId) {
        console.warn("No mapping_id available for loading schedules");
        setSchedules([]);
        return;
      }
      console.log("DEBUG: Loading schedules for mapping_id:", mapId);
      const res: any = await topicService.getTopicSchedules({ mapping_id: mapId });
      console.log("DEBUG: Schedules response:", res);
      const data = Array.isArray(res) ? res : (res?.data || []);
      setSchedules(data);
    } catch (error) {
      console.error("Error loading schedules", error);
      setSchedules([]);
    }
  };

  // -------------------------
  // Load Instructors
  // -------------------------
  const loadInstructors = async () => {
    try {
      const crsId = topic.course_id ?? (topic as any).crs_id;
      if (!crsId) return;
      const res: any = await topicService.getInstructorList({ course_id: Number(crsId) });
      const data = Array.isArray(res) ? res : [];
      setInstructors(data);
    } catch (error) {
      console.error("Error loading instructors", error);
    }
  };

  // -------------------------
  // Update Schedule
  // -------------------------
  const updateSchedule = async (schedule_id: number, field: "conduction_date" | "actual_delivery_date", value: string) => {
    try {
      await topicService.updateSchedule(schedule_id, { [field]: value || undefined });
      loadSchedules();
    } catch (error) {
      console.error("Error updating schedule", error);
    }
  };

  // -------------------------
  // Add New Schedule
  // -------------------------
  const addSchedule = async () => {
    const mapId = topic.mapping_id ?? (topic as any).inst_map_id;
    if (!mapId) return;
    try {
      await topicService.addSchedule({
        mapping_id: mapId,
        session_number: schedules.length + 1,
        conduction_date: undefined
      });
      loadSchedules();
    } catch (error) {
      console.error("Error adding schedule", error);
    }
  };

  // -------------------------
  // Add Extra Class
  // -------------------------
  const addExtraClass = async () => {
    const mapId = topic.mapping_id ?? (topic as any).inst_map_id;
    if (!mapId || !extraClassData.date) return;
    try {
      await topicService.addExtraClass({
        mapping_id: mapId,
        class_date: extraClassData.date,
        start_time: extraClassData.startTime || undefined,
        end_time: extraClassData.endTime || undefined,
        notes: extraClassData.notes
      });
      // Show success popup message
      alert("Extra class scheduled successfully!");
      setShowExtraClass(false);
      setExtraClassData({ date: "", startTime: "", endTime: "", notes: "" });
      loadSchedules();
    } catch (error) {
      console.error("Error adding extra class", error);
      alert("Error scheduling extra class");
    }
  };

  // -------------------------
  // Assign Instructor
  // -------------------------
  const assignInstructor = async () => {
    const mapId = topic.mapping_id ?? (topic as any).inst_map_id;
    console.log("DEBUG: Assigning instructor - mapping_id:", mapId, "selectedInstructor:", selectedInstructor);
    console.log("DEBUG: Full topic object:", topic);
    
    if (!mapId) {
      alert("Error: No mapping found for this topic. Please import the topic first.");
      return;
    }
    
    if (!selectedInstructor) {
      alert("Please select an instructor");
      return;
    }
    
    try {
      const result = await topicService.updateMapping(mapId, { instructor_id: selectedInstructor });
      console.log("DEBUG: Update mapping result:", result);
      alert("Instructor assigned successfully");
      refresh();
    } catch (error: any) {
      console.error("Error assigning instructor:", error);
      const errorMessage = error?.response?.data?.detail || error?.message || "Unknown error";
      alert(`Error assigning instructor: ${errorMessage}`);
    }
  };

  // -------------------------
  // Add New Topic
  // -------------------------
  const addNewTopic = async () => {
    if (!newTopicData.topic_title || !newTopicData.topic_code || !newTopicData.instructor_id) {
      alert("Please fill all required fields");
      return;
    }
    try {
      setLoading(true);
      await topicService.addNewTopic({
        academic_batch_id: academic_batch_id,
        semester_id: semester_id,
        course_id: topic.course_id || 1,
        section_id: topic.section_id || 1,
        topic_title: newTopicData.topic_title,
        topic_code: newTopicData.topic_code,
        topic_content: newTopicData.topic_content,
        topic_hrs: newTopicData.topic_hrs,
        num_of_sessions: newTopicData.num_of_sessions,
        instructor_id: newTopicData.instructor_id
      });
      setShowAddNewTopic(false);
      setNewTopicData({
        topic_title: "",
        topic_code: "",
        topic_content: "",
        topic_hrs: "",
        num_of_sessions: 1,
        instructor_id: 0
      });
      refresh();
    } catch (error) {
      console.error("Error adding new topic", error);
      alert("Error adding new topic");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // Save Changes
  // -------------------------
  const saveChanges = () => {
    refresh();
    close();
  };

  return (
    <div className="modal show d-block" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050, backgroundColor: 'rgba(0,0,0,0.5)', overflowY: 'auto' }}>
      <div className="modal-dialog modal-xl modal-dialog-scrollable modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Edit Topic & Lesson Schedule</h5>
            <button type="button" className="btn-close" onClick={close}></button>
          </div>
          <div className="modal-body">
            {/* Topic Info */}
            <div className="alert alert-info mb-4">
              <h6 className="mb-1">{topic.topic_title}</h6>
              <small className="text-muted">Code: {topic.topic_code}</small>
            </div>

            {/* Instructor Assignment */}
            <div className="mb-4 p-3 border rounded">
              <h6 className="mb-3">Assign Instructor</h6>
              <div className="d-flex gap-2">
                <select
                  className="form-select"
                  value={selectedInstructor}
                  onChange={(e) => setSelectedInstructor(Number(e.target.value))}
                >
                  <option value={0}>Select Instructor</option>
                  {instructors.map((inst) => (
                    <option key={inst.value} value={inst.value}>
                      {inst.label}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-primary"
                  onClick={assignInstructor}
                  disabled={!selectedInstructor}
                >
                  Assign
                </button>
              </div>
            </div>

            {/* Schedule Management */}
            <div className="mb-3">
              <div className="d-flex gap-2 mb-3">
                <button className="btn btn-primary me-2" onClick={() => setShowAddNewTopic(true)}>
                  Add More
                </button>
                <button className="btn btn-secondary" onClick={() => setShowExtraClass(true)}>
                  Extra Class
                </button>
              </div>
              
              {schedules.length === 0 ? (
                <div className="alert alert-warning">
                  No lesson schedules found. Click "Add More" to create schedules.
                </div>
              ) : (
                <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <table className="table table-bordered table-striped">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: '80px' }}>Lecture No.</th>
                        <th>Portion to be covered per hour*</th>
                        <th>Planned Delivery Date*</th>
                        <th>Actual Delivery Date*</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedules.map((schedule) => (
                        <tr key={schedule.schedule_id}>
                          <td>{schedule.session_number}</td>
                          <td>
                            <input
                              type="text"
                              className="form-control"
                              value={schedule.portion_to_be_covered || ""}
                              placeholder="Portion to be covered"
                              readOnly
                            />
                          </td>
                          <td>
                            <input
                              type="date"
                              className="form-control"
                              value={(schedule.conduction_date || "").split("T")[0] || ""}
                              onChange={(e) => updateSchedule(schedule.schedule_id, "conduction_date", e.target.value)}
                            />
                          </td>
                          <td>
                            <input
                              type="date"
                              className="form-control"
                              value={(schedule.actual_delivery_date || "").split("T")[0] || ""}
                              onChange={(e) => updateSchedule(schedule.schedule_id, "actual_delivery_date", e.target.value)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-danger" onClick={close}>
              Cancel
            </button>
            <button className="btn btn-success" onClick={saveChanges}>
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Add New Topic Modal */}
      {showAddNewTopic && (
        <div className="modal show d-block" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New Topic</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddNewTopic(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Topic Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newTopicData.topic_title}
                    onChange={(e) => setNewTopicData({ ...newTopicData, topic_title: e.target.value })}
                    placeholder="Enter topic title"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Topic Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newTopicData.topic_code}
                    onChange={(e) => setNewTopicData({ ...newTopicData, topic_code: e.target.value })}
                    placeholder="Enter topic code"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Topic Content</label>
                  <textarea
                    className="form-control"
                    value={newTopicData.topic_content}
                    onChange={(e) => setNewTopicData({ ...newTopicData, topic_content: e.target.value })}
                    rows={3}
                    placeholder="Enter topic content"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Topic Hours</label>
                  <input
                    type="text"
                    className="form-control"
                    value={newTopicData.topic_hrs}
                    onChange={(e) => setNewTopicData({ ...newTopicData, topic_hrs: e.target.value })}
                    placeholder="Enter topic hours"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Number of Sessions</label>
                  <input
                    type="number"
                    className="form-control"
                    value={newTopicData.num_of_sessions}
                    onChange={(e) => setNewTopicData({ ...newTopicData, num_of_sessions: Number(e.target.value) })}
                    min={1}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Assign Instructor *</label>
                  <select
                    className="form-select"
                    value={newTopicData.instructor_id}
                    onChange={(e) => setNewTopicData({ ...newTopicData, instructor_id: Number(e.target.value) })}
                  >
                    <option value={0}>Select Instructor</option>
                    {instructors.map((inst) => (
                      <option key={inst.value} value={inst.value}>
                        {inst.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddNewTopic(false)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={addNewTopic}
                  disabled={loading || !newTopicData.topic_title || !newTopicData.topic_code || !newTopicData.instructor_id}
                >
                  {loading ? 'Adding...' : 'Add Topic'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Extra Class Modal - matches image 6: Class Date, Start Time, End Time, Close, Save */}
      {showExtraClass && (
        <div className="modal show d-block" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Extra Class</h5>
                <button type="button" className="btn-close" onClick={() => setShowExtraClass(false)}></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Class Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={extraClassData.date}
                    onChange={(e) => setExtraClassData({ ...extraClassData, date: e.target.value })}
                    placeholder="DD-MM-YYYY"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={extraClassData.startTime}
                    onChange={(e) => setExtraClassData({ ...extraClassData, startTime: e.target.value })}
                    placeholder="HH:MM"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">End Time</label>
                  <input
                    type="time"
                    className="form-control"
                    value={extraClassData.endTime}
                    onChange={(e) => setExtraClassData({ ...extraClassData, endTime: e.target.value })}
                    placeholder="HH:MM"
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    value={extraClassData.notes}
                    onChange={(e) => setExtraClassData({ ...extraClassData, notes: e.target.value })}
                    rows={2}
                    placeholder="Optional notes..."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowExtraClass(false)}>
                  Close
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary" 
                  onClick={addExtraClass}
                  disabled={!extraClassData.date}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}