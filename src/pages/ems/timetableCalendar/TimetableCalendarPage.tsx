import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, RotateCcw, Trash2, Calendar as CalendarIcon, Check, X, AlertTriangle, Loader2, ClipboardCheck } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../../utils/api";
import { timetableApi } from "../../../api/timetableApi";
import { scheduleClassApi } from "../../../api/scheduleClassApi";
import { getCourseNameById, getSectionNameById, getTopicNameById } from "../../../constants/scheduleConstants";

// ─── Types ────────────────────────────────────────────────────────────────────
interface LessonSlot {
    id: number;
    courseId: string;
    subject: string;
    instructor: string;
    room: string;
    time: string;
    type: "lecture" | "lab" | "tutorial" | "free";
}

interface CalendarCell {
    day: string;

    period: number;
    slot: LessonSlot | null;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const PERIODS = [
    { period: 1, time: "08:30 – 09:30" },
    { period: 2, time: "09:30 – 10:30" },
    { period: 3, time: "10:30 – 11:30" },
    { period: 4, time: "11:30 – 12:30" },
    { period: 5, time: "01:30 – 02:30" },
    { period: 6, time: "02:30 – 03:30" },
    { period: 7, time: "03:30 – 04:30" },
];

const SLOT_COLORS: Record<string, string> = {
    lecture: "bg-blue-100 border-blue-400 text-blue-800",
    lab: "bg-green-100 border-green-400 text-green-800",
    tutorial: "bg-yellow-100 border-yellow-400 text-yellow-800",
    free: "bg-gray-50 border-gray-200 text-gray-400",
};

// ─── Demo Timetable Data ──────────────────────────────────────────────────────
const DEMO_TIMETABLE: Record<string, Record<number, LessonSlot>> = {
    Monday: {
        1: { id: 1, courseId: "CS201", subject: "Data Structures", instructor: "Dr. Ravi Kumar", room: "CS-101", time: "08:30 – 09:30", type: "lecture" },
        2: { id: 2, courseId: "CS202", subject: "Computer Networks", instructor: "Prof. Anjali S", room: "CS-102", time: "09:30 – 10:30", type: "lecture" },
        4: { id: 3, courseId: "CS203L", subject: "DBMS Lab", instructor: "Dr. Priya N", room: "Lab-3", time: "11:30 – 12:30", type: "lab" },
        5: { id: 4, courseId: "CS204T", subject: "OS Tutorial", instructor: "Prof. Mohan R", room: "CS-104", time: "01:30 – 02:30", type: "tutorial" },
    },
    Tuesday: {
        1: { id: 5, courseId: "CS204", subject: "Operating Systems", instructor: "Prof. Mohan R", room: "CS-103", time: "08:30 – 09:30", type: "lecture" },
        3: { id: 6, courseId: "CS205", subject: "Web Technologies", instructor: "Harish Metagudd", room: "CS-102", time: "10:30 – 11:30", type: "lecture" },
        5: { id: 7, courseId: "CS206L", subject: "Networks Lab", instructor: "Prof. Anjali S", room: "Lab-1", time: "01:30 – 02:30", type: "lab" },
        6: { id: 8, courseId: "CS206L", subject: "Networks Lab", instructor: "Prof. Anjali S", room: "Lab-1", time: "02:30 – 03:30", type: "lab" },
    },
    Wednesday: {
        2: { id: 9, courseId: "CS201", subject: "Data Structures", instructor: "Dr. Ravi Kumar", room: "CS-101", time: "09:30 – 10:30", type: "lecture" },
        3: { id: 10, courseId: "CS207", subject: "DBMS", instructor: "Dr. Priya N", room: "CS-105", time: "10:30 – 11:30", type: "lecture" },
        6: { id: 11, courseId: "CS201T", subject: "DS Tutorial", instructor: "Dr. Ravi Kumar", room: "CS-101", time: "02:30 – 03:30", type: "tutorial" },
        7: { id: 12, courseId: "CS205", subject: "Web Technologies", instructor: "Harish Metagudd", room: "CS-102", time: "03:30 – 04:30", type: "lecture" },
    },
    Thursday: {
        1: { id: 13, courseId: "CS202", subject: "Computer Networks", instructor: "Prof. Anjali S", room: "CS-102", time: "08:30 – 09:30", type: "lecture" },
        2: { id: 14, courseId: "CS204", subject: "Operating Systems", instructor: "Prof. Mohan R", room: "CS-103", time: "09:30 – 10:30", type: "lecture" },
        4: { id: 15, courseId: "CS201L", subject: "Data Structures Lab", instructor: "Dr. Ravi Kumar", room: "Lab-2", time: "11:30 – 12:30", type: "lab" },
        5: { id: 16, courseId: "CS201L", subject: "Data Structures Lab", instructor: "Dr. Ravi Kumar", room: "Lab-2", time: "01:30 – 02:30", type: "lab" },
    },
    Friday: {
        1: { id: 17, courseId: "CS207", subject: "DBMS", instructor: "Dr. Priya N", room: "CS-105", time: "08:30 – 09:30", type: "lecture" },
        3: { id: 18, courseId: "CS202", subject: "Computer Networks", instructor: "Prof. Anjali S", room: "CS-102", time: "10:30 – 11:30", type: "lecture" },
        5: { id: 19, courseId: "CS208L", subject: "Web Technologies Lab", instructor: "Harish Metagudd", room: "Lab-4", time: "01:30 – 02:30", type: "lab" },
        6: { id: 20, courseId: "CS208L", subject: "Web Technologies Lab", instructor: "Harish Metagudd", room: "Lab-4", time: "02:30 – 03:30", type: "lab" },
        7: { id: 21, courseId: "CS207T", subject: "DBMS Tutorial", instructor: "Dr. Priya N", room: "CS-105", time: "03:30 – 04:30", type: "tutorial" },
    },
    Saturday: {
        1: { id: 22, courseId: "CS204", subject: "Operating Systems", instructor: "Prof. Mohan R", room: "CS-103", time: "08:30 – 09:30", type: "lecture" },
        2: { id: 23, courseId: "CS201", subject: "Data Structures", instructor: "Dr. Ravi Kumar", room: "CS-101", time: "09:30 – 10:30", type: "lecture" },
    },
};

// ─── Component ────────────────────────────────────────────────────────────────
const TimetableCalendarPage: React.FC = () => {
    const navigate = useNavigate();
    const [selectedSlot, setSelectedSlot] = useState<LessonSlot | null>(null);
    const [selectedDay, setSelectedDay] = useState<string>("");
    const [filters, setFilters] = useState({ department: "CSE", semester: "5", section: "A", batch: "2023-27" });
    const [dynamicClasses, setDynamicClasses] = useState<any[]>([]);

    // State for Management Actions
    const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);

    const [copyFromDate, setCopyFromDate] = useState(new Date().toISOString().split('T')[0]);
    const [copyToDate, setCopyToDate] = useState(new Date().toISOString().split('T')[0]);
    const [resetDate, setResetDate] = useState(new Date().toISOString().split('T')[0]);

    // Timetable List and Selected ID
    const [timetables, setTimetables] = useState<any[]>([]);
    const [selectedTimetableId, setSelectedTimetableId] = useState<number | null>(null);

    React.useEffect(() => {
        fetchTimetables();
        fetchClasses();
    }, [filters.semester, filters.section]); // Re-fetch when term/section changes

    React.useEffect(() => {
        // Automatically sync selectedTimetableId when list changes
        if (timetables.length > 0) {
            setSelectedTimetableId(timetables[0].sem_time_table_id);
        } else {
            setSelectedTimetableId(null);
        }
    }, [timetables]);

    const fetchClasses = async () => {
        const res = await scheduleClassApi.getAll();
        if (res.success && Array.isArray(res.data)) {
            setDynamicClasses(res.data);
        }
    };

    const fetchTimetables = async () => {
        const res = await timetableApi.getTimetables(filters.semester, filters.section);
        if (res.success && Array.isArray(res.data)) {
            setTimetables(res.data);
            if (res.data && res.data.length > 0) {
                setSelectedTimetableId(res.data[0].sem_time_table_id);
            }
        }
    };

    const handleSlotClick = (day: string, slot: LessonSlot | null) => {
        if (slot) {
            setSelectedDay(day);
            setSelectedSlot(slot);
        }
    };

    const closeModal = () => {
        setSelectedSlot(null);
        setSelectedDay("");
    };

    const handleCopyDay = async () => {
        try {
            setIsActionLoading(true);
            const res = await timetableApi.copyDay({
                fromDay: copyFromDate,
                toDay: copyToDate
            });
            if (res.success) {
                setIsCopyModalOpen(false);
                setDynamicClasses([]);
                fetchTimetables();
                fetchClasses();
                toast.success("Timetable copied successfully!");
            } else {
                toast.error(res.message || "Failed to copy timetable");
            }
        } catch (error) {
            console.error("Copy day error:", error);
            toast.error("Failed to copy timetable");
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleResetDate = async () => {
        if (!selectedTimetableId) {
            toast.error("No timetable selected to reset.");
            return;
        }
        try {
            setIsActionLoading(true);
            const res = await timetableApi.resetDate(selectedTimetableId);
            if (res.success) {
                setIsResetModalOpen(false);
                fetchClasses();
            }
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleDeleteTimetable = async () => {
        if (!selectedTimetableId) {
            toast.error("No timetable selected to delete.");
            return;
        }
        try {
            setIsActionLoading(true);
            const res = await timetableApi.deleteEntry(selectedTimetableId);
            if (res.success) {
                setDynamicClasses([]);
                setIsDeleteModalOpen(false);
                fetchTimetables();
                fetchClasses();
            } else {
                toast.error(res.message || "Failed to delete timetable");
            }
        } catch (error) {
            console.error("Delete timetable error:", error);
            toast.error("Failed to delete timetable");
        } finally {
            setIsActionLoading(false);
        }
    };

    const getSlot = (day: string, period: number): LessonSlot | null => {
        // First check dynamic classes
        const dayClasses = dynamicClasses.filter(cls => {
            let matchDay = false;
            if (cls.day && cls.day === day) {
                matchDay = true;
            } else if (cls.date) {
                const clsDate = new Date(cls.date);
                // Map 0-6 (Sun-Sat) to the DAYS array or skip if it's Sunday (index 0)
                const dow = clsDate.getDay();
                if (dow !== 0 && DAYS[dow - 1] === day) {
                    matchDay = true;
                }
            }

            if (!matchDay) return false;

            // Normalize time splitting for both - and –
            const splitRegex = /\s*[-–]\s*/;
            const startTime = cls.time?.split(splitRegex)[0];
            const pTime = PERIODS.find(p => p.period === period)?.time.split(splitRegex)[0];
            return startTime === pTime;
        });

        if (dayClasses.length > 0) {
            const cls = dayClasses[0];
            return {
                id: cls.id,
                courseId: cls.id.toString(),
                subject: cls.course,
                instructor: "Assigned Instructor",
                room: cls.location || "TBD",
                time: cls.time,
                type: (cls.courseType?.toLowerCase() === "theory" ? "lecture" : "lab") as "lecture" | "lab"
            };
        }

        return DEMO_TIMETABLE[day]?.[period] || null;
    };

    return (
        <div className="p-6">
            {/* ── Page Header ── */}
            <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
                Timetable Calendar
            </div>

            <div className="border rounded-b-md bg-white p-4">
                {/* ── Filters ── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                        <select
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={filters.department}
                            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                        >
                            <option value="CSE">CSE</option>
                            <option value="ISE">ISE</option>
                            <option value="ECE">ECE</option>
                            <option value="MECH">MECH</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Semester</label>
                        <select
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={filters.semester}
                            onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Section</label>
                        <select
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={filters.section}
                            onChange={(e) => setFilters({ ...filters, section: e.target.value })}
                        >
                            {["A", "B", "C", "D"].map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Batch</label>
                        <select
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={filters.batch}
                            onChange={(e) => setFilters({ ...filters, batch: e.target.value })}
                        >
                            <option value="2023-27">2023-27</option>
                            <option value="2022-26">2022-26</option>
                            <option value="2021-25">2021-25</option>
                        </select>
                    </div>
                </div>

                {/* ── Legend ── */}
                <div className="flex flex-wrap gap-3 mb-4">
                    {(["lecture", "lab", "tutorial", "free"] as const).map((type) => (
                        <div key={type} className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded border ${SLOT_COLORS[type]}`}>
                            <span className="w-2 h-2 rounded-full bg-current opacity-70"></span>
                            <span className="capitalize">{type}</span>
                        </div>
                    ))}
                    <span className="text-xs text-gray-400 ml-2 self-center">Click a slot to view lesson schedule</span>
                </div>

                {/* ── Actions Toolbar ── */}
                <div className="flex flex-wrap items-center gap-3 mb-4 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 ml-1">Active Timetable</span>
                        <select
                            className="text-xs border rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                            value={selectedTimetableId || ""}
                            onChange={(e) => setSelectedTimetableId(Number(e.target.value))}
                        >
                            <option value="" disabled>Select Timetable</option>
                            {timetables.map(t => (
                                <option key={t.sem_time_table_id} value={t.sem_time_table_id}>
                                    ID: {t.sem_time_table_id}
                                </option>
                            ))}
                            {timetables.length === 0 && <option value="" disabled>No Timetables Found</option>}
                        </select>
                    </div>

                    <div className="h-8 w-px bg-gray-200 self-center mx-1"></div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block w-full mb-1 ml-1">Management Actions</span>

                        <button
                            onClick={() => setIsCopyModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white text-blue-600 border border-blue-100 rounded-md text-xs font-medium hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
                        >
                            <Copy className="w-3.5 h-3.5" />
                            Copy Class Day
                        </button>

                        <button
                            onClick={() => setIsResetModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white text-orange-600 border border-orange-100 rounded-md text-xs font-medium hover:bg-orange-50 hover:border-orange-200 transition-all shadow-sm"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reset Timetable Date
                        </button>

                        <button
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white text-red-600 border border-red-100 rounded-md text-xs font-medium hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Timetable
                        </button>
                    </div>
                </div>

                {/* ── Timetable Grid ── */}
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="w-full text-xs border-collapse">
                        <thead>
                            <tr className="bg-[#1f4e5f] text-white">
                                <th className="border border-[#17404e] px-3 py-2.5 text-left font-semibold w-28">Period / Day</th>
                                {DAYS.map((day) => (
                                    <th key={day} className="border border-[#17404e] px-2 py-2.5 text-center font-semibold min-w-[130px]">{day}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {PERIODS.map(({ period, time }) => (
                                <tr key={period} className={period % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                                    {/* Period label */}
                                    <td className="border border-gray-200 px-3 py-2 font-medium text-gray-700 bg-gray-100 whitespace-nowrap">
                                        <div className="font-semibold text-[#1f4e5f]">P{period}</div>
                                        <div className="text-gray-400 text-[10px]">{time}</div>
                                    </td>

                                    {/* Day cells */}
                                    {DAYS.map((day) => {
                                        const slot = getSlot(day, period);
                                        return (
                                            <td key={day} className="border border-gray-200 p-1">
                                                {slot ? (
                                                    <button
                                                        onClick={() => handleSlotClick(day, slot)}
                                                        className={`w-full text-left rounded border px-2 py-1.5 transition-all hover:shadow-sm hover:scale-[1.02] cursor-pointer ${SLOT_COLORS[slot.type]}`}
                                                    >
                                                        <div className="font-semibold text-[11px] leading-tight truncate">{slot.subject}</div>
                                                        <div className="text-[10px] mt-0.5 opacity-70 truncate">{slot.instructor}</div>
                                                        <div className="text-[10px] opacity-60">{slot.room}</div>
                                                    </button>
                                                ) : (
                                                    <div className="w-full h-10 rounded border border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                                                        <span className="text-gray-300 text-[10px]">Free</span>
                                                    </div>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* ── Summary ── */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { label: "Total Lectures", value: "15", color: "bg-blue-50 border-blue-200 text-blue-700" },
                        { label: "Lab Sessions", value: "8", color: "bg-green-50 border-green-200 text-green-700" },
                        { label: "Tutorials", value: "4", color: "bg-yellow-50 border-yellow-200 text-yellow-700" },
                        { label: "Free Periods", value: "15", color: "bg-gray-50 border-gray-200 text-gray-500" },
                    ].map((stat) => (
                        <div key={stat.label} className={`rounded-lg border px-4 py-3 ${stat.color}`}>
                            <div className="text-xl font-bold">{stat.value}</div>
                            <div className="text-xs mt-0.5 opacity-80">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Modals ── */}
            {selectedSlot && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className={`px-4 py-3 rounded-t-lg flex justify-between items-center ${selectedSlot.type === "lecture" ? "bg-blue-600" :
                            selectedSlot.type === "lab" ? "bg-green-600" :
                                selectedSlot.type === "tutorial" ? "bg-yellow-500" : "bg-gray-500"
                            } text-white`}>
                            <div>
                                <p className="font-semibold text-sm">{selectedSlot.subject}</p>
                                <p className="text-xs opacity-80 capitalize">{selectedSlot.type} — {selectedDay}</p>
                            </div>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-3">
                            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                                {[
                                    { label: "📚 Subject", value: selectedSlot.subject },
                                    { label: "👤 Instructor", value: selectedSlot.instructor },
                                    { label: "🏛️ Room / Venue", value: selectedSlot.room },
                                    { label: "⏰ Time", value: selectedSlot.time },
                                    { label: "📅 Day", value: selectedDay },
                                    { label: "🏷️ Type", value: selectedSlot.type.charAt(0).toUpperCase() + selectedSlot.type.slice(1) },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex items-start gap-3">
                                        <span className="text-xs text-gray-500 w-32 shrink-0">{label}</span>
                                        <span className="text-sm font-medium text-gray-800">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-between gap-3">
                            <button 
                                onClick={() => {
                                    const params = new URLSearchParams({
                                        curriculum: filters.batch || 'B. E in BT 2020-2024',
                                        term: filters.semester + ' - Semester',
                                        courseId: selectedSlot.courseId,
                                        section: filters.section,
                                        date: new Date().toISOString().split('T')[0],
                                        session: selectedSlot.time.replace(' – ', ' - ')
                                    });
                                    navigate(`/attendance-management?${params.toString()}`);
                                }}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 flex items-center justify-center gap-2 shadow-sm"
                            >
                                <ClipboardCheck className="w-4 h-4" />
                                Mark Attendance
                            </button>
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {isCopyModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all">
                        <div className="bg-blue-600 px-4 py-3 flex justify-between items-center text-white">
                            <div className="flex items-center gap-2">
                                <Copy className="w-4 h-4" />
                                <h3 className="font-semibold text-sm">Copy Class Day</h3>
                            </div>
                            <button onClick={() => setIsCopyModalOpen(false)} className="hover:opacity-75"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Source Date (Copy From)</label>
                                <input
                                    type="date"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    value={copyFromDate}
                                    onChange={(e) => setCopyFromDate(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-center">
                                <div className="bg-blue-50 p-2 rounded-full">
                                    <RotateCcw className="w-4 h-4 text-blue-500 rotate-90" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Target Date (Copy To)</label>
                                <input
                                    type="date"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    value={copyToDate}
                                    onChange={(e) => setCopyToDate(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="px-5 py-4 bg-gray-50 flex gap-2">
                            <button onClick={() => setIsCopyModalOpen(false)} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-white transition-colors disabled:opacity-50">Cancel</button>
                            <button onClick={handleCopyDay} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                                {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {isActionLoading ? 'Copying...' : 'Copy Day'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isResetModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
                        <div className="bg-orange-500 px-4 py-3 flex justify-between items-center text-white">
                            <div className="flex items-center gap-2">
                                <RotateCcw className="w-4 h-4" />
                                <h3 className="font-semibold text-sm">Reset Timetable Date</h3>
                            </div>
                            <button onClick={() => setIsResetModalOpen(false)} className="hover:opacity-75"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div className="bg-orange-50 p-3 rounded-lg flex gap-3 border border-orange-100">
                                <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
                                <p className="text-xs text-orange-700 leading-relaxed">Warning: This will clear all manual schedule adjustments for this timetable. This action cannot be undone.</p>
                            </div>
                        </div>
                        <div className="px-5 py-4 bg-gray-50 flex gap-2">
                            <button onClick={() => setIsResetModalOpen(false)} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-white transition-colors disabled:opacity-50">Cancel</button>
                            <button onClick={handleResetDate} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600 shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                                {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {isActionLoading ? 'Resetting...' : 'Reset Date'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-red-50">
                                <Trash2 className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Timetable?</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">Are you sure you want to delete this entire timetable? All scheduled classes will be permanently removed.</p>
                        </div>
                        <div className="px-6 py-4 bg-gray-50 flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-white transition-colors disabled:opacity-50">No, Keep it</button>
                            <button onClick={handleDeleteTimetable} disabled={isActionLoading} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-70">
                                {isActionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                {isActionLoading ? 'Deleting...' : 'Yes, Delete All'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimetableCalendarPage;
