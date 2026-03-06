import React, { useState, useMemo, useEffect } from 'react';
import DataTable from '../../components/Table/DataTable';
import UIButton from '../../components/FormBuilder/fields/Button';
import ScheduleClassForm from './ScheduleClassForm';
import { courses, sections, topics, getCourseNameById, getSectionNameById, getTopicNameById } from '../../constants/scheduleConstants';
import { scheduleClassApi } from '../../api/scheduleClassApi';
import { toast } from 'react-toastify';

interface ScheduledClass {
  id: string;
  date: string;
  time: string;
  courseType: 'Theory' | 'Practical';
  course: string;
  section: string;
  topic: string;
  location?: string;
}

const ScheduleClassManagement: React.FC = () => {
  const [scheduledClasses, setScheduledClasses] = useState<ScheduledClass[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Load classes from localStorage on component mount
  useEffect(() => {
    loadScheduledClasses();
  }, []);

  const loadScheduledClasses = async () => {
    try {
      setLoading(true);
      const response: any = await scheduleClassApi.getAll();
      setScheduledClasses(response.data || []);
    } catch (error) {
      console.error('Failed to load scheduled classes:', error);
      toast.error('Failed to load scheduled classes');
    } finally {
      setLoading(false);
    }
  };

  const columnDefs = useMemo(() => [
    {
      headerName: 'Date',
      field: 'date',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 120
    },
    {
      headerName: 'Time',
      field: 'time',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 150
    },
    {
      headerName: 'Course Type',
      field: 'courseType',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 120,
      cellRenderer: (params: any) => {
        const courseType = params.value;
        const bgColor = courseType === 'Theory' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${bgColor}`}>
            {courseType}
          </span>
        );
      }
    },
    {
      headerName: 'Course',
      field: 'course',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 150
    },
    {
      headerName: 'Section',
      field: 'section',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 100
    },
    {
      headerName: 'Topic',
      field: 'topic',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 150
    },
    {
      headerName: 'Location',
      field: 'location',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 120,
      valueFormatter: (params: any) => params.value || '-'
    },
    {
      headerName: 'Actions',
      field: 'actions',
      sortable: false,
      filter: false,
      flex: 1,
      minWidth: 100,
      cellRenderer: (params: any) => {
        const handleDelete = async () => {
          try {
            await scheduleClassApi.delete(params.data.id);
            setScheduledClasses(prev => prev.filter(cls => cls.id !== params.data.id));
            toast.success('Class deleted successfully!');
          } catch (error) {
            console.error('Failed to delete class:', error);
            toast.error('Failed to delete class');
          }
        };

        return (
          <UIButton
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
          >
            Delete
          </UIButton>
        );
      }
    }
  ], []);

  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
    flex: 1,
    minWidth: 100
  }), []);

  const handleScheduleNewClass = () => {
    setShowForm(true);
  };

  const handleSaveClass = async (classData: any) => {
    try {
      setLoading(true);
      const response: any = await scheduleClassApi.saveSchedule(classData);
      setScheduledClasses(prev => [...prev, response.data]);
      setShowForm(false);
      toast.success('Class scheduled successfully!');
    } catch (error) {
      console.error('Failed to save class:', error);
      toast.error('Failed to schedule class');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Scheduled Classes</h1>
        <UIButton
          onClick={handleScheduleNewClass}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <span className="text-lg">+</span>
          Schedule New Class
        </UIButton>
      </div>

      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="flex justify-center items-center p-8">
            <div className="text-gray-500">Loading scheduled classes...</div>
          </div>
        ) : (
          <DataTable
            columnDefs={columnDefs}
            rowData={scheduledClasses}
            pagination={true}
            pageSize={10}
          />
        )}
      </div>

      {showForm && (
        <ScheduleClassForm
          onClose={handleCloseForm}
          onSave={handleSaveClass}
        />
      )}
    </div>
  );
};

export default ScheduleClassManagement;
