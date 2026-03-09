import React, { useState, useEffect } from 'react';
import UIButton from '../../components/FormBuilder/fields/Button';
import { courses, sections, topicsByCourse, getCourseNameById } from '../../constants/scheduleConstants';
import { validateScheduleClass, hasValidationErrors } from '../../schemas/scheduleClassSchema';
import { toast } from 'react-toastify';
import { scheduleClassApi } from '../../api/scheduleClassApi';

interface ScheduleClassFormProps {
  onClose: () => void;
  onSave: (classData: any) => void;
  initialData?: any;
}

const ScheduleClassForm: React.FC<ScheduleClassFormProps> = ({ onClose, onSave, initialData }) => {
  const [formData, setFormData] = useState({
    courseTypeId: '1',
    courseId: '101',
    sectionId: '201',
    topicId: '301',
    classDate: '',
    startTime: '',
    endTime: '',
    location: '',
    course: '',
    section: '',
    topic: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [availableTopics, setAvailableTopics] = useState(topicsByCourse[101] || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        courseTypeId: initialData.courseType === 'Theory' ? '1' : '2',
        courseId: initialData.courseId?.toString() || '101',
        sectionId: initialData.sectionId?.toString() || '201',
        topicId: initialData.topicId?.toString() || '301',
        classDate: initialData.date || '',
        startTime: initialData.startTime || '',
        endTime: initialData.endTime || '',
        location: initialData.location || '',
        course: getCourseNameById(Number(initialData.courseId)) || '',
        section: initialData.section || '',
        topic: initialData.topic || ''
      });
    }
  }, [initialData]);

  useEffect(() => {
    const courseIdNum = Number(formData.courseId);
    const courseName = getCourseNameById(courseIdNum);
    setFormData(prev => ({ ...prev, course: courseName }));

    const topics = topicsByCourse[courseIdNum as keyof typeof topicsByCourse] || [];
    setAvailableTopics(topics);

    if (topics.length > 0) {
      setFormData(prev => ({
        ...prev,
        topicId: topics[0].id.toString(),
        topic: topics[0].name
      }));
    }
  }, [formData.courseId]);

  useEffect(() => {
    const section = sections.find(s => s.id === Number(formData.sectionId));
    if (section) {
      setFormData(prev => ({ ...prev, section: section.name }));
    }
  }, [formData.sectionId]);

  useEffect(() => {
    const topic = availableTopics.find(t => t.id === Number(formData.topicId));
    if (topic) {
      setFormData(prev => ({ ...prev, topic: topic.name }));
    }
  }, [formData.topicId, availableTopics]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    const validationErrors = validateScheduleClass(formData);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const time = `${formData.startTime} - ${formData.endTime}`;
      const classData = {
        id: initialData?.id || String(Date.now()),
        date: formData.classDate,
        time,
        courseTypeId: Number(formData.courseTypeId),
        courseId: Number(formData.courseId),
        sectionId: Number(formData.sectionId),
        topicId: Number(formData.topicId),
        courseType: formData.courseTypeId === '1' ? 'Theory' : 'Practical',
        course: formData.course,
        section: formData.section,
        topic: formData.topic,
        location: formData.location
      };

      const response = await scheduleClassApi.saveSchedule(classData);

      if (response && (response.success || response.data)) {
        if (response.isDuplicate) {
          toast.info("Class is already scheduled for this time/location.");
        } else {
          toast.success("Scheduled successfully!");
          onSave(response.data || response);
          onClose();
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Error scheduling class');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-bold mb-4 text-[#1f4e5f]">
          {initialData?.id ? 'Edit Class' : 'Schedule New Class'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1">Date</label>
              <input type="date" name="classDate" value={formData.classDate} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 text-sm" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-1">From</label>
                <input type="time" name="startTime" value={formData.startTime} onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-black uppercase text-slate-400 mb-1">To</label>
                <input type="time" name="endTime" value={formData.endTime} onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm" required />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1">Course</label>
            <select name="courseId" value={formData.courseId} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm">
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1">Type</label>
              <select name="courseTypeId" value={formData.courseTypeId} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm">
                <option value="1">Theory</option>
                <option value="2">Practical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-1">Section</label>
              <select name="sectionId" value={formData.sectionId} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm">
                {sections.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1">Topic</label>
            <select name="topicId" value={formData.topicId} onChange={handleChange} className="w-full px-3 py-2 border rounded-md text-sm">
              {availableTopics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-slate-400 mb-1">Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange}
              placeholder="e.g. Room 101" className="w-full px-3 py-2 border rounded-md text-sm" />
          </div>

          <div className="flex gap-2 pt-4">
            <UIButton type="button" onClick={onClose} className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 rounded">Cancel</UIButton>
            <UIButton type="submit" disabled={loading} className="flex-1 bg-[#1f4e5f] hover:bg-[#153541] text-white font-bold py-2 rounded uppercase text-xs tracking-widest">
              {loading ? 'Processing...' : 'Schedule'}
            </UIButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleClassForm;
