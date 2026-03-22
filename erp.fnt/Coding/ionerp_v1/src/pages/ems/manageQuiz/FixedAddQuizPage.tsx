import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/api";
import { ApiEndpoint } from "../../../utils/ApiEndpoint/emsapiEndpoint";
import type { CreateQuizPayload, MetaOption } from "../../../types/ems/quiz";

interface FixedAddQuizPageProps {
  initialBatchId?: number;
  initialSemesterId?: number;
  initialCourseId?: number;
  onSuccess?: () => void;
  onCancel?: () => void;
}

// Helper: safely extract an array from varied API response shapes
const extractArray = (res: any): any[] => {
  const d = res?.data?.data ?? res?.data;
  return Array.isArray(d) ? d : [];
};

const FixedAddQuizPage: React.FC<FixedAddQuizPageProps> = ({
  initialBatchId,
  initialSemesterId,
  initialCourseId,
  onSuccess,
  onCancel,
}) => {
  const navigate = useNavigate();
  const userId = 1;

  const [form, setForm] = useState<CreateQuizPayload>({
    quiz_title: "",
    duration: "",
    created_by: userId,
    section_ids: [],
    topic_ids: [],
    academic_batch_id: initialBatchId ?? 0,
    semester_id: initialSemesterId ?? 0,
    crs_id: initialCourseId ?? 0,
    marks_flag: 0,
    co_map_flag: 0,
    bl_map_flag: 0,
    practice_quiz: 0,
    shuffle_questions: 0,
    shuffle_options: 0,
    answer_key_share_flag: 0,
    status: 1,
  });

  const [academicBatches, setAcademicBatches] = useState<MetaOption[]>([]);
  const [semesters, setSemesters] = useState<MetaOption[]>([]);
  const [courses, setCourses] = useState<MetaOption[]>([]);
  const [sections, setSections] = useState<MetaOption[]>([]);
  const [topics, setTopics] = useState<MetaOption[]>([]);

  const [loading, setLoading] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [loadingSemesters, setLoadingSemesters] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Load batches once on mount ─────────────────────────────────────────
  const batchesLoadedRef = useRef(false);
  useEffect(() => {
    if (batchesLoadedRef.current) return;
    batchesLoadedRef.current = true;
    setLoadingBatches(true);
    setError(null);
    axiosInstance.get(ApiEndpoint.quiz.meta.curriculums)
      .then((res) => {
        const d = extractArray(res);
        setAcademicBatches(d.map((x: any) => ({ id: x.academic_batch_id, label: `${x.academic_batch_desc} (${x.academic_year})`, ...x })));
        setLoadingBatches(false);
      })
      .catch(() => {
        setError("Failed to load batches");
        setLoadingBatches(false);
      });
  }, []);

  // ── Load semesters when batch changes ─────────────────────────────────
  const prevBatch = useRef<number>(0);
  useEffect(() => {
    if (prevBatch.current === form.academic_batch_id) return;
    prevBatch.current = form.academic_batch_id;
    if (!form.academic_batch_id) { setSemesters([]); setCourses([]); setSections([]); setTopics([]); return; }
    setLoadingSemesters(true);
    axiosInstance.get(ApiEndpoint.quiz.meta.terms, { params: { academic_batch_id: form.academic_batch_id } })
      .then((res) => {
        const d = extractArray(res);
        setSemesters(d.map((x: any) => ({ id: x.semester_id, label: `${x.semester} - ${x.semester_desc}`, ...x })));
        setLoadingSemesters(false);
      })
      .catch(() => {
        setSemesters([]);
        setLoadingSemesters(false);
      });
  }, [form.academic_batch_id]);

  // ── Load courses + sections when term changes ──────────────────────────
  const prevTerm = useRef<number>(0);
  useEffect(() => {
    if (prevTerm.current === form.semester_id) return;
    prevTerm.current = form.semester_id;
    if (!form.academic_batch_id || !form.semester_id) { setCourses([]); setSections([]); setTopics([]); return; }
    const params = { academic_batch_id: form.academic_batch_id, semester_id: form.semester_id };
    setLoadingCourses(true);
    setLoadingSections(true);
    Promise.all([
      axiosInstance.get(ApiEndpoint.quiz.meta.courses, { params }),
      axiosInstance.get(ApiEndpoint.quiz.meta.sections, { params }),
    ]).then(([cRes, sRes]) => {
      setCourses(extractArray(cRes).map((x: any) => ({ id: x.crs_id, label: `${x.crs_code} - ${x.crs_title}`, ...x })));
      setSections(extractArray(sRes).map((x: any) => ({ id: x.section_id, label: x.section, ...x })));
      setLoadingCourses(false);
      setLoadingSections(false);
    }).catch(() => {
      setCourses([]);
      setSections([]);
      setLoadingCourses(false);
      setLoadingSections(false);
    });
  }, [form.semester_id]);

  // ── Load topics when course changes ───────────────────────────────────
  const prevCourse = useRef<number>(0);
  useEffect(() => {
    if (prevCourse.current === form.crs_id) return;
    prevCourse.current = form.crs_id;
    if (!form.academic_batch_id || !form.semester_id || !form.crs_id) { setTopics([]); return; }
    setLoadingTopics(true);
    axiosInstance.get(ApiEndpoint.quiz.meta.topics, {
      params: { academic_batch_id: form.academic_batch_id, semester_id: form.semester_id, crs_id: form.crs_id },
    }).then((res) => {
      const d = extractArray(res);
      setTopics(d.map((x: any) => ({ id: x.topic_id || x.id, label: x.topic_title || x.topic_code || `Topic ${x.topic_id || x.id}`, ...x })));
      setLoadingTopics(false);
    }).catch(() => {
      setTopics([]);
      setLoadingTopics(false);
    });
  }, [form.crs_id]);

  const handleSubmit = async () => {
    if (!form.quiz_title.trim() || !form.duration || form.duration === "0") {
      alert("Please fill Quiz Title and Duration");
      return;
    }
    if (!form.academic_batch_id || !form.semester_id || !form.crs_id) {
      alert("Please select Batch, Semester, and Course");
      return;
    }
    if (form.section_ids.length === 0 && form.topic_ids.length === 0) {
      if (!window.confirm("No sections or topics selected. Continue anyway?")) return;
    }
    setLoading(true);
    try {
      await axiosInstance.post(ApiEndpoint.quiz.create, form);
      alert("Quiz created successfully!");
      if (onSuccess) onSuccess();
      if (onCancel) onCancel();
    } catch (err: any) {
      console.error("Create failed:", err);
      alert(`Create failed: ${err.response?.data?.detail || err.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  if (error && academicBatches.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Failed to load curriculum data</h2>
          <p className="text-gray-600 mb-6 max-w-md">{error}</p>
          <button
            onClick={() => { batchesLoadedRef.current = false; setError(null); }}
            className="bg-[#1f4e5f] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#163a48] transition-all"
          >
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold flex justify-between items-center">
        <span>Create New Quiz</span>
        <button
          onClick={() => navigate("/ems/manageQuiz")}
          className="text-white hover:opacity-75 px-3 py-1 rounded text-sm bg-white/10"
        >
          ← Back
        </button>
      </div>

      <div className="border bg-white p-6 rounded-b-md shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl">
          <div className="lg:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title *</label>
            <input
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Enter quiz title"
              value={form.quiz_title}
              onChange={(e) => setForm({ ...form, quiz_title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
            <input
              type="number"
              min="1"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="60"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Academic Batch {loadingBatches && <span className="text-blue-500 animate-pulse">⟳</span>}
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
              value={form.academic_batch_id || ""}
              onChange={(e) => {
                const val = Number(e.target.value);
                setForm({ ...form, academic_batch_id: val, semester_id: 0, crs_id: 0, section_ids: [], topic_ids: [] });
                prevBatch.current = 0; // allow useEffect to run
              }}
              disabled={loadingBatches}
            >
              <option value="">Select Batch</option>
              {academicBatches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {(batch as any).label || (batch as any).academic_batch_desc || `Batch ${batch.id}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Semester {loadingSemesters && <span className="text-blue-500 animate-pulse">⟳</span>}
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
              value={form.semester_id || ""}
              onChange={(e) => {
                const val = Number(e.target.value);
                setForm({ ...form, semester_id: val, crs_id: 0, section_ids: [], topic_ids: [] });
                prevTerm.current = 0; // allow useEffect to run
              }}
              disabled={!form.academic_batch_id || loadingSemesters}
            >
              <option value="">Select Semester</option>
              {semesters.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {(sem as any).label || (sem as any).semester_desc || (sem as any).semester || `Sem ${sem.id}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Course {loadingCourses && <span className="text-blue-500 animate-pulse">⟳</span>}
            </label>
            <select
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:opacity-50"
              value={form.crs_id || ""}
              onChange={(e) => {
                const val = Number(e.target.value);
                setForm({ ...form, crs_id: val, topic_ids: [] });
                prevCourse.current = 0; // allow useEffect to run
              }}
              disabled={!form.semester_id || loadingCourses}
            >
              <option value="">Select Course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {(course as any).label || (course as any).crs_title || `Course ${course.id}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sections {loadingSections && <span className="text-blue-500 animate-pulse">⟳</span>}
            </label>
            <select
              multiple
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 h-32 focus:outline-none disabled:opacity-50"
              value={form.section_ids.map(String)}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, (opt: any) => Number(opt.value));
                setForm({ ...form, section_ids: selected });
              }}
              disabled={loadingSections}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {(section as any).label || (section as any).section || `Section ${section.id}`}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {form.section_ids.length} sections selected (Hold Ctrl/Cmd to select multiple)
            </p>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Topics {loadingTopics && <span className="text-blue-500 animate-pulse">⟳</span>}
            </label>
            <select
              multiple
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 h-32 focus:outline-none disabled:opacity-50"
              value={form.topic_ids.map(String)}
              onChange={(e) => {
                const selected = Array.from(e.target.selectedOptions, (opt: any) => Number(opt.value));
                setForm({ ...form, topic_ids: selected });
              }}
              disabled={loadingTopics}
            >
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {(topic as any).label || (topic as any).topic_title || `Topic ${topic.id}`}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {form.topic_ids.length} topics selected (Hold Ctrl/Cmd to select multiple)
            </p>
          </div>

          <div className="md:col-span-2 lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.co_map_flag} onChange={(e) => setForm({ ...form, co_map_flag: e.target.checked ? 1 : 0 })} />
              CO Mapping
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.bl_map_flag} onChange={(e) => setForm({ ...form, bl_map_flag: e.target.checked ? 1 : 0 })} />
              Bloom's Mapping
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.shuffle_questions} onChange={(e) => setForm({ ...form, shuffle_questions: e.target.checked ? 1 : 0 })} />
              Shuffle Questions
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.shuffle_options} onChange={(e) => setForm({ ...form, shuffle_options: e.target.checked ? 1 : 0 })} />
              Shuffle Options
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.practice_quiz} onChange={(e) => setForm({ ...form, practice_quiz: e.target.checked ? 1 : 0 })} />
              Practice Quiz
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={!!form.answer_key_share_flag} onChange={(e) => setForm({ ...form, answer_key_share_flag: e.target.checked ? 1 : 0 })} />
              Share Answer Key
            </label>
          </div>
        </div>

        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-100">
          <button
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-8 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
            disabled={loading}
            onClick={handleSubmit}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Creating...
              </>
            ) : (
              "Create Quiz"
            )}
          </button>
          <button
            className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-2.5 rounded-lg font-medium transition-colors"
            onClick={() => { if (onCancel) onCancel(); else navigate("/ems/manageQuiz"); }}
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default FixedAddQuizPage;
