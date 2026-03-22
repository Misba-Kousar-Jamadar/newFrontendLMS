import React, { useState, useEffect, useCallback } from "react";
import axiosInstance from "../../../utils/api";
import { toast } from "react-toastify";

// ─── API routes ───────────────────────────────────────────────────────────────
const API = {
    curriculums: "/api/v1/attendance-report/meta/curriculums",
    terms:       "/api/v1/attendance-report/meta/terms",
    courses:     "/api/v1/attendance-report/meta/courses",
    sections:    "/api/v1/attendance-report/meta/sections",
    ranges:      "/api/v1/attendance-report/meta/ranges",
    report:      "/api/v1/attendance-report/report",
};

// ─── Types ────────────────────────────────────────────────────────────────────
interface Curriculum { academic_batch_id: number; academic_batch_code: string; academic_batch_desc: string; }
interface Term        { semester_id: number; semester: number; semester_desc: string; }
interface Course      { crs_id: number; crs_code: string; crs_title: string; }
interface Section     { section_id: number; section: string; }
interface Range       { range_id: number; range_from: number; range_to: number; range_desc: string; }

interface CourseInfo { crs_id: number; crs_code: string; crs_title: string; instructor_name: string; }
interface CourseAttendance {
    crs_id: number; crs_code: string; crs_title: string;
    total_classes: number; classes_attended: number; classes_missed: number;
    attendance_pct: number; instructor_name: string;
}
interface StudentRow {
    student_id: number; usno: string; student_name: string; section: string;
    overall_pct: number; courses: CourseAttendance[];
}
interface ReportData {
    report_type: string;
    courses: CourseInfo[];
    students: StudentRow[];
    total_students: number;
}

// ─── Component ────────────────────────────────────────────────────────────────
const AttendanceReportPage: React.FC = () => {
    // ── Filter state ──────────────────────────────────────────────────
    const [selBatch, setSelBatch] = useState("");
    const [selSem,   setSelSem]   = useState("");
    const [selCourses,  setSelCourses]  = useState<string[]>([]);
    const [selSections, setSelSections] = useState<string[]>([]);
    const [selRange, setSelRange] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate,   setToDate]   = useState("");
    const [reportType, setReportType] = useState<"vertical" | "horizontal">("vertical");

    // ── Meta lists ────────────────────────────────────────────────────
    const [curriculums, setCurriculums] = useState<Curriculum[]>([]);
    const [terms,       setTerms]       = useState<Term[]>([]);
    const [courses,     setCourses]     = useState<Course[]>([]);
    const [sections,    setSections]    = useState<Section[]>([]);
    const [ranges,      setRanges]      = useState<Range[]>([]);

    // ── Report state ──────────────────────────────────────────────────
    const [reportData,    setReportData]    = useState<ReportData | null>(null);
    const [loadingReport, setLoadingReport] = useState(false);
    const [hasSearched,   setHasSearched]   = useState(false);

    // ── Load curriculums + ranges on mount ────────────────────────────
    useEffect(() => {
        axiosInstance.get(API.curriculums)
            .then((r: any) => setCurriculums(Array.isArray(r.data?.data) ? r.data.data : []))
            .catch(() => {});
        axiosInstance.get(API.ranges)
            .then((r: any) => setRanges(Array.isArray(r.data?.data) ? r.data.data : []))
            .catch(() => {});
    }, []);

    // ── Load terms when batch changes ─────────────────────────────────
    useEffect(() => {
        setSelSem(""); setSelCourses([]); setSelSections([]);
        setTerms([]); setCourses([]); setSections([]);
        if (!selBatch) return;
        axiosInstance.get(API.terms, { params: { academic_batch_id: selBatch } })
            .then((r: any) => setTerms(Array.isArray(r.data?.data) ? r.data.data : []))
            .catch(() => {});
    }, [selBatch]);

    // ── Load courses + sections when term changes ─────────────────────
    useEffect(() => {
        setSelCourses([]); setSelSections([]);
        setCourses([]); setSections([]);
        if (!selBatch || !selSem) return;
        axiosInstance.get(API.courses, { params: { academic_batch_id: selBatch, semester_id: selSem } })
            .then((r: any) => setCourses(Array.isArray(r.data?.data) ? r.data.data : []))
            .catch(() => {});
        axiosInstance.get(API.sections, { params: { academic_batch_id: selBatch, semester_id: selSem } })
            .then((r: any) => setSections(Array.isArray(r.data?.data) ? r.data.data : []))
            .catch(() => {});
    }, [selBatch, selSem]);

    // ── Toggle multi-select ───────────────────────────────────────────
    const toggleItem = (id: string, list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>) => {
        setter(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
    };

    // ── Fetch report ──────────────────────────────────────────────────
    const fetchReport = useCallback(async () => {
        if (!selBatch || !selSem) {
            toast.warning("Please select Curriculum and Term first.");
            return;
        }
        setLoadingReport(true);
        setHasSearched(true);
        try {
            const params: Record<string, any> = {
                academic_batch_id: selBatch,
                semester_id:       selSem,
                report_type:       reportType,
            };
            if (selCourses.length)  params.crs_ids  = selCourses.join(",");
            if (selSections.length) params.sections  = selSections.join(",");
            if (selRange)           params.range_id  = selRange;
            if (fromDate)           params.from_date = fromDate;
            if (toDate)             params.to_date   = toDate;

            const r = await axiosInstance.get<{ data: ReportData }>(API.report, { params });
            setReportData(r.data?.data ?? null);
        } catch (e: any) {
            toast.error(e?.response?.data?.message || "Failed to load report");
            setReportData(null);
        } finally {
            setLoadingReport(false);
        }
    }, [selBatch, selSem, selCourses, selSections, selRange, fromDate, toDate, reportType]);

    // ── Percent badge color ───────────────────────────────────────────
    const pctColor = (pct: number) => {
        if (pct >= 75) return "text-green-700 font-semibold";
        if (pct >= 60) return "text-yellow-700 font-semibold";
        return "text-red-600 font-semibold";
    };

    // ─────────────────────────────────────────────────────────────────
    return (
        <div className="p-4">
            {/* ── Header bar ── */}
            <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
                Consolidated Attendance Report List Page
            </div>

            <div className="border rounded-b-md bg-white p-4 space-y-4">

                {/* ── Row 1: Filter dropdowns ── */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 items-end">

                    {/* Curriculum */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Curriculum: <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="att-curriculum"
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={selBatch}
                            onChange={e => setSelBatch(e.target.value)}
                        >
                            <option value="">Select Curriculum</option>
                            {curriculums.map(c => (
                                <option key={c.academic_batch_id} value={c.academic_batch_id}>
                                    {c.academic_batch_desc}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Term */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Term: <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="att-term"
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={selSem}
                            onChange={e => setSelSem(e.target.value)}
                            disabled={!selBatch}
                        >
                            <option value="">Select Term</option>
                            {terms.map(t => (
                                <option key={t.semester_id} value={t.semester_id}>
                                    {t.semester} - {t.semester_desc}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Course — multi-select dropdown */}
                    <div className="relative">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Course: <span className="text-red-500">*</span>
                        </label>
                        <details className="relative">
                            <summary className="w-full border rounded px-2 py-1.5 text-sm cursor-pointer list-none bg-white focus:outline-none truncate">
                                {selCourses.length === 0
                                    ? "Select Course"
                                    : `${selCourses.length} selected`}
                                <span className="float-right mt-0.5">▾</span>
                            </summary>
                            <div className="absolute z-50 bg-white border rounded shadow-lg mt-1 w-full max-h-52 overflow-y-auto">
                                {courses.length === 0
                                    ? <p className="text-xs text-gray-400 p-2">No courses</p>
                                    : courses.map(c => (
                                        <label key={c.crs_id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer text-sm">
                                            <input
                                                type="checkbox"
                                                checked={selCourses.includes(String(c.crs_id))}
                                                onChange={() => toggleItem(String(c.crs_id), selCourses, setSelCourses)}
                                                className="accent-[#1f4e5f]"
                                            />
                                            <span>{c.crs_code} — {c.crs_title}</span>
                                        </label>
                                    ))
                                }
                            </div>
                        </details>
                    </div>

                    {/* Section — multi-select dropdown */}
                    <div className="relative">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Section: <span className="text-red-500">*</span>
                        </label>
                        <details className="relative">
                            <summary className="w-full border rounded px-2 py-1.5 text-sm cursor-pointer list-none bg-white focus:outline-none truncate">
                                {selSections.length === 0 ? "Select Section" : selSections.join(", ")}
                                <span className="float-right mt-0.5">▾</span>
                            </summary>
                            <div className="absolute z-50 bg-white border rounded shadow-lg mt-1 w-full max-h-44 overflow-y-auto">
                                {sections.length === 0
                                    ? <p className="text-xs text-gray-400 p-2">No sections</p>
                                    : sections.map(s => (
                                        <label key={s.section_id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer text-sm">
                                            <input
                                                type="checkbox"
                                                checked={selSections.includes(s.section)}
                                                onChange={() => toggleItem(s.section, selSections, setSelSections)}
                                                className="accent-[#1f4e5f]"
                                            />
                                            <span>Section {s.section}</span>
                                        </label>
                                    ))
                                }
                            </div>
                        </details>
                    </div>

                    {/* Range(%) */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Range(%): <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="att-range"
                            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                            value={selRange}
                            onChange={e => setSelRange(e.target.value)}
                        >
                            <option value="">Select Range</option>
                            {ranges.map(r => (
                                <option key={r.range_id} value={r.range_id}>{r.range_desc}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* ── Row 2: Date + Report Type + Search ── */}
                <div className="flex flex-wrap items-end gap-6">
                    {/* Select Date range */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs font-medium text-gray-700 mb-1">Select Date</label>
                        <div className="flex items-center gap-2">
                            <input
                                type="date"
                                className="border rounded px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                                value={fromDate}
                                onChange={e => setFromDate(e.target.value)}
                                placeholder="From"
                            />
                            <span className="text-gray-400 text-xs">to</span>
                            <input
                                type="date"
                                className="border rounded px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-1 focus:ring-[#1f4e5f]"
                                value={toDate}
                                onChange={e => setToDate(e.target.value)}
                                placeholder="To"
                            />
                        </div>
                    </div>

                    {/* Report Type radio */}
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-2">Report Type</label>
                        <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer text-sm">
                                <input
                                    type="radio"
                                    name="report-type"
                                    checked={reportType === "vertical"}
                                    onChange={() => setReportType("vertical")}
                                    className="accent-[#1f4e5f]"
                                />
                                <span>Vertical Report</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer text-sm">
                                <input
                                    type="radio"
                                    name="report-type"
                                    checked={reportType === "horizontal"}
                                    onChange={() => setReportType("horizontal")}
                                    className="accent-[#1f4e5f]"
                                />
                                <span>Horizontal Report</span>
                            </label>
                        </div>
                    </div>

                    {/* Search button */}
                    <button
                        id="att-search-btn"
                        onClick={fetchReport}
                        disabled={loadingReport}
                        className="px-5 py-2 bg-[#1f4e5f] hover:bg-[#17404e] text-white text-sm rounded disabled:opacity-50"
                    >
                        {loadingReport ? "Loading..." : "🔍 Search"}
                    </button>
                </div>

                {/* ── Report Table ── */}
                <div className="border rounded mt-2">
                    {!hasSearched ? (
                        <p className="text-sm text-blue-600 p-3">No data available</p>
                    ) : loadingReport ? (
                        <p className="text-sm text-gray-400 p-4 text-center">Loading report...</p>
                    ) : !reportData || reportData.students.length === 0 ? (
                        <p className="text-sm text-gray-400 p-4 text-center">No data found for selected filters.</p>
                    ) : reportType === "vertical" ? (
                        <VerticalReport data={reportData} pctColor={pctColor} />
                    ) : (
                        <HorizontalReport data={reportData} pctColor={pctColor} />
                    )}
                </div>
            </div>
        </div>
    );
};

// ── Vertical Report: rows = students, columns = courses ────────────────────────
const VerticalReport: React.FC<{
    data: ReportData;
    pctColor: (pct: number) => string;
}> = ({ data, pctColor }) => {
    const { courses, students } = data;
    const courseMap = Object.fromEntries(courses.map(c => [c.crs_id, c]));

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-xs border-collapse">
                <thead className="bg-[#1f4e5f] text-white sticky top-0">
                    <tr>
                        <th className="px-3 py-2 text-left font-semibold border border-[#17404e] w-10">#</th>
                        <th className="px-3 py-2 text-left font-semibold border border-[#17404e] min-w-[80px]">USN</th>
                        <th className="px-3 py-2 text-left font-semibold border border-[#17404e] min-w-[130px]">Student Name</th>
                        <th className="px-3 py-2 text-center font-semibold border border-[#17404e] w-16">Section</th>
                        {courses.map(c => (
                            <th key={c.crs_id} className="px-2 py-1 text-center font-semibold border border-[#17404e] min-w-[90px]">
                                <div>{c.crs_code}</div>
                                <div className="text-[10px] opacity-80 font-normal truncate max-w-[90px]">{c.crs_title}</div>
                            </th>
                        ))}
                        <th className="px-3 py-2 text-center font-semibold border border-[#17404e] w-20">Overall %</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map((stu, idx) => {
                        const courseById = Object.fromEntries(stu.courses.map(c => [c.crs_id, c]));
                        return (
                            <tr key={stu.student_id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                <td className="px-3 py-1.5 border border-gray-200 text-center">{idx + 1}</td>
                                <td className="px-3 py-1.5 border border-gray-200 font-mono">{stu.usno}</td>
                                <td className="px-3 py-1.5 border border-gray-200">{stu.student_name}</td>
                                <td className="px-3 py-1.5 border border-gray-200 text-center">{stu.section || "—"}</td>
                                {courses.map(c => {
                                    const att = courseById[c.crs_id];
                                    return (
                                        <td key={c.crs_id} className="px-2 py-1.5 border border-gray-200 text-center">
                                            {att ? (
                                                <div>
                                                    <span className={pctColor(att.attendance_pct)}>
                                                        {att.attendance_pct.toFixed(1)}%
                                                    </span>
                                                    <div className="text-[10px] text-gray-400">
                                                        {att.classes_attended}/{att.total_classes}
                                                    </div>
                                                </div>
                                            ) : <span className="text-gray-300">—</span>}
                                        </td>
                                    );
                                })}
                                <td className={`px-3 py-1.5 border border-gray-200 text-center ${pctColor(stu.overall_pct)}`}>
                                    {stu.overall_pct.toFixed(1)}%
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <div className="px-4 py-2 text-xs text-gray-500 border-t">
                Total Students: <strong>{data.total_students}</strong>
            </div>
        </div>
    );
};

// ── Horizontal Report: rows = courses, columns = students ──────────────────────
const HorizontalReport: React.FC<{
    data: ReportData;
    pctColor: (pct: number) => string;
}> = ({ data, pctColor }) => {
    const { courses, students } = data;

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full text-xs border-collapse">
                <thead className="bg-[#1f4e5f] text-white sticky top-0">
                    <tr>
                        <th className="px-3 py-2 text-left font-semibold border border-[#17404e] min-w-[100px]">Course</th>
                        <th className="px-3 py-2 text-left font-semibold border border-[#17404e] min-w-[120px]">Instructor</th>
                        {students.map(s => (
                            <th key={s.student_id} className="px-2 py-1 text-center font-semibold border border-[#17404e] min-w-[80px]">
                                <div className="font-mono text-[10px]">{s.usno}</div>
                                <div className="text-[10px] opacity-80 font-normal truncate max-w-[80px]">{s.student_name.split(" ")[0]}</div>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {courses.map((c, idx) => (
                        <tr key={c.crs_id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="px-3 py-1.5 border border-gray-200">
                                <div className="font-semibold">{c.crs_code}</div>
                                <div className="text-[10px] text-gray-500 truncate max-w-[120px]">{c.crs_title}</div>
                            </td>
                            <td className="px-3 py-1.5 border border-gray-200 text-gray-600">
                                {c.instructor_name || "—"}
                            </td>
                            {students.map(s => {
                                const att = s.courses.find(x => x.crs_id === c.crs_id);
                                return (
                                    <td key={s.student_id} className="px-2 py-1.5 border border-gray-200 text-center">
                                        {att ? (
                                            <div>
                                                <span className={pctColor(att.attendance_pct)}>
                                                    {att.attendance_pct.toFixed(1)}%
                                                </span>
                                                <div className="text-[10px] text-gray-400">
                                                    {att.classes_attended}/{att.total_classes}
                                                </div>
                                            </div>
                                        ) : <span className="text-gray-300">—</span>}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                    {/* Overall row */}
                    <tr className="bg-blue-50 font-semibold">
                        <td className="px-3 py-2 border border-gray-200 text-[#1f4e5f]" colSpan={2}>Overall %</td>
                        {students.map(s => (
                            <td key={s.student_id} className={`px-2 py-2 border border-gray-200 text-center ${pctColor(s.overall_pct)}`}>
                                {s.overall_pct.toFixed(1)}%
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
            <div className="px-4 py-2 text-xs text-gray-500 border-t">
                Total Students: <strong>{data.total_students}</strong>
            </div>
        </div>
    );
};

export default AttendanceReportPage;
