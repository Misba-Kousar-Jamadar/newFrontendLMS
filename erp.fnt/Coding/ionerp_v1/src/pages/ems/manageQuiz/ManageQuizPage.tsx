import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Users, Eye, Search, Edit } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useManageQuizService } from '../../../services/ems/manageQuizService';
import type { MetaOption, Quiz } from '../../../types/ems/quiz';
import FixedAddQuizPage from './FixedAddQuizPage';

export default function ManageQuizPage() {
  const navigate = useNavigate();
  const service = useManageQuizService();
  
  const [curriculums, setCurriculums] = useState<MetaOption[]>([]);
  const [terms, setTerms] = useState<MetaOption[]>([]);
  const [courses, setCourses] = useState<MetaOption[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [loadingBatch, setLoadingBatch] = useState(false);
  const [loadingTerm, setLoadingTerm] = useState(false);
  const [loadingCourse, setLoadingCourse] = useState(false);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [retryLoading, setRetryLoading] = useState(false);

  const loadCurriculums = useCallback(async () => {
    setLoadingBatch(true);
    try {
      const data = await service.getMetaCurriculums();
      setCurriculums(data as MetaOption[]);
      setError('');
    } catch (err: any) {
      setError('Failed to load batches');
    } finally {
      setLoadingBatch(false);
    }
  }, [service]);

  const loadTerms = useCallback(async () => {
    if (!selectedBatch) {
      setTerms([]);
      setSelectedTerm('');
      return;
    }
    setLoadingTerm(true);
    try {
      const data = await service.getMetaTerms(Number(selectedBatch));
      setTerms(data as MetaOption[]);
      setSelectedTerm('');
      setSelectedCourse('');
    } catch (err: any) {
      setError('Failed to load terms');
    } finally {
      setLoadingTerm(false);
    }
  }, [selectedBatch, service]);

  const loadCourses = useCallback(async () => {
    if (!selectedBatch || !selectedTerm) {
      setCourses([]);
      setSelectedCourse('');
      return;
    }
    setLoadingCourse(true);
    try {
      const data = await service.getMetaCourses(Number(selectedBatch), Number(selectedTerm));
      setCourses(data as MetaOption[]);
      setSelectedCourse('');
    } catch (err: any) {
      setError('Failed to load courses');
    } finally {
      setLoadingCourse(false);
    }
  }, [selectedBatch, selectedTerm, service]);

  const loadQuizzes = useCallback(async () => {
    if (!selectedCourse || !selectedBatch || !selectedTerm) {
      setQuizzes([]);
      return;
    }
    setLoading(true);
    try {
      const params = {
        academic_batch_id: Number(selectedBatch),
        semester_id: Number(selectedTerm),
        crs_id: Number(selectedCourse)
      };
      const data = await service.getQuizList(params);
      console.log("Quizzes loaded:", data);
      setQuizzes(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load quizzes');
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }, [selectedBatch, selectedTerm, selectedCourse, service]);

  useEffect(() => {
    loadCurriculums();
  }, [loadCurriculums]);

  useEffect(() => {
    loadTerms();
  }, [loadTerms]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    loadQuizzes();
  }, [selectedCourse]);

  const handleDelete = async (quizId: number) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await service.deleteQuiz(quizId);
      loadQuizzes();
    } catch (err) {
      alert('Failed to delete quiz');
    }
  };

  const handleAddQuiz = () => {
    if (!selectedBatch || !selectedTerm || !selectedCourse) {
      alert('Please select Batch, Term and Course first');
      return;
    }
    setShowAddModal(true);
  };

  const filteredQuizzes = quizzes.filter(quiz => 
    quiz.quiz_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: number) => {
    switch (status) {
      case 1: return 'bg-green-100 text-green-700';
      case 0: return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 1: return 'Active';
      case 0: return 'Closed';
      default: return 'Draft';
    }
  };

  const handleRetry = async () => {
    setRetryLoading(true);
    setError('');
    setCurriculums([]);
    setTerms([]);
    setCourses([]);
    await loadCurriculums();
    setRetryLoading(false);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen font-sans">
      {error && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Load Error</h3>
            <p className="text-red-600 mb-6">{error}</p>
            <div className="flex gap-3">
              <button 
                onClick={handleRetry}
                disabled={retryLoading}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {retryLoading ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    Retrying...
                  </>
                ) : (
                  'Retry'
                )}
              </button>
              <button 
                onClick={() => navigate('/')}
                className="flex-1 bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600"
              >
                Home
              </button>
            </div>
          </div>
        </div>
      )}
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-[#2c3e50] text-white px-6 py-3 flex justify-between items-center">
          <h1 className="text-lg font-semibold">Manage Quiz</h1>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div> 
              <label className="block text-sm font-medium text-gray-700 mb-1">Batch <span className="text-red-500">*</span></label>
              <select 
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                disabled={loadingBatch}
              >
                <option value="">Select Curriculum</option>
                {curriculums.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.academic_batch_desc} ({c.academic_year})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Term <span className="text-red-500">*</span></label>
              <select 
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value)}
                disabled={!selectedBatch || loadingTerm}
              >
                <option value="">Select Term</option>
                {terms.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name || t.semester_desc || t.semester}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course <span className="text-red-500">*</span></label>
              <div className="flex gap-2">
                <select 
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  disabled={!selectedTerm || loadingCourse}
                >
                  <option value="">Select Course</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name || c.crs_title}
                    </option>
                  ))}
                </select>
                <button 
                  onClick={handleAddQuiz}
                  className="bg-[#1a73e8] text-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-blue-700 transition-colors whitespace-nowrap disabled:opacity-50"
                  disabled={!selectedCourse || !selectedTerm || !selectedBatch || loading}
                >
                  <Plus size={18} /> Add Quiz
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Show</span>
              <select className="border border-gray-300 rounded px-2 py-1 text-sm" disabled={loading}>
                <option>100</option>
              </select>
              <span className="text-sm text-gray-600">entries</span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input 
                type="text" 
                className="border border-gray-300 rounded-md pl-10 pr-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search quizzes..."
                disabled={loading}
              />
            </div>
          </div>

          {loading && (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          )}

          {!loading && (
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-700 font-semibold border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 w-10"><input type="checkbox" disabled /></th>
                    <th className="px-4 py-3">SI No.</th>
                    <th className="px-4 py-3">Quiz Name (Total Marks)</th>
                    <th className="px-4 py-3">Section(s)</th>
                    <th className="px-4 py-3">Topic(s)</th>
                    <th className="px-4 py-3">Quiz Date</th>
                    <th className="px-4 py-3">Start Time</th>
                    <th className="px-4 py-3">Duration in Hrs</th>
                    <th className="px-4 py-3">Quiz Questions</th>
                    <th className="px-4 py-3">View Students</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredQuizzes.length > 0 ? filteredQuizzes.map((quiz, index) => (
                    <tr key={quiz.quiz_id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3"><input type="checkbox" disabled /></td>
                      <td className="px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3 text-blue-600 font-medium">
                        {quiz.quiz_title} ({quiz.duration || 'N/A'} mins)
                      </td>
                      <td className="px-4 py-3 text-center">
                        Batch: {quiz.academic_batch_id}<br/>
                        Sem: {quiz.semester_id}
                      </td>
                      <td className="px-4 py-3">N/A</td>
                      <td className="px-4 py-3">{quiz.quiz_date || 'N/A'}</td>
                      <td className="px-4 py-3">{quiz.quiz_time || 'N/A'}</td>
                      <td className="px-4 py-3">{(Number(quiz.duration || 0) / 60).toFixed(1)}</td>
                      <td className="px-4 py-3">
                        <Link to={`/ems/view-questions/${quiz.quiz_id}`} className="text-blue-600 hover:underline">
                          <Eye size={16} />
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button 
                          onClick={() => navigate(`/ems/manage-students/${quiz.quiz_id}`)} 
                          className="text-green-600 hover:text-green-700"
                          disabled={loading}
                        >
                          <Users size={18} />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleDelete(quiz.quiz_id)} 
                            className="text-red-500 hover:text-red-600 p-1"
                            disabled={loading}
                          >
                            <Trash2 size={18} />
                          </button>
                          <button className="text-gray-600 hover:text-gray-800 p-1" disabled>
                            <Edit size={18} />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusBadge(quiz.status)}`}>
                          {getStatusText(quiz.status)}
                        </span>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={12} className="px-4 py-12 text-center text-gray-500">
                        {selectedCourse ? 'No quizzes found' : 'Select filters to view quizzes'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-auto">
            <FixedAddQuizPage
              initialBatchId={Number(selectedBatch)}
              initialSemesterId={Number(selectedTerm)}
              initialCourseId={Number(selectedCourse)}
              onSuccess={() => {
                setShowAddModal(false);
                loadQuizzes();
              }}
              onCancel={() => setShowAddModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}