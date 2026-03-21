import React, { useState, useEffect, useCallback, useRef } from "react";
import axiosInstance from "../../../utils/api";
import { LocalStorageHelper } from "../../../utils/localStorageHelper";
import { loginData } from "../../login/loginModel";
import { toast } from "react-toastify";

// ─── API URLs ─────────────────────────────────────────────────────────────────
const API = {
    userTypes: "/api/v1/announcements/announcements/send/user-types",
    departments: "/api/v1/announcements/announcements/send/departments",
    programs: "/api/v1/announcements/announcements/send/programs",
    curriculums: "/api/v1/announcements/announcements/send/curriculums",
    recipients: "/api/v1/announcements/announcements/send/recipients",
    create: "/api/v1/announcements/announcements/send/create",
    sent: "/api/v1/announcements/announcements/send/sent",
    received: (userId: number) => `/api/v1/announcements/announcements/received/${userId}`,
    markSeen: (annId: number, userId: number) => `/api/v1/announcements/announcements/mark-seen/${annId}/${userId}`,
    unseenCount: (userId: number) => `/api/v1/announcements/announcements/unseen-count/${userId}`,
};

// ─── Types ───────────────────────────────────────────────────────────────────
interface Department { dept_id: number; dept_name: string; }
interface Program { pgm_id: number; pgm_title: string; }
interface Curriculum { crclm_id: number; start_year: string; }
interface Recipient { recipient_id: number; full_name: string; usn?: string; username?: string; }
interface UserType { id: number | string; label: string; }
interface SentItem {
    id: number;
    notify_description: string;
    target_user_type: string;
    created_at: string;
    delivery_date: string | null;
    recipient_count?: number;
}
interface ReceivedItem {
    id: number;
    description?: string;
    notify_description?: string;
    file_name?: string | null;
    created_at: string;
    seen_flag: number;
    seen_on: string | null;
    sender_name?: string;
}

// ─── Helper ───────────────────────────────────────────────────────────────────
const fmtDate = (v: string | null | undefined) => {
    if (!v) return "—";
    const d = new Date(v);
    return isNaN(d.getTime()) ? v : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

// Simple Rich Text toolbar (bold, italic, alignment, lists, link)
const TOOLBAR_ACTIONS = [
    { cmd: "bold", label: "B", style: "font-bold" },
    { cmd: "italic", label: "I", style: "italic" },
    { cmd: "justifyLeft", label: "≡l" },
    { cmd: "justifyCenter", label: "≡c" },
    { cmd: "justifyRight", label: "≡r" },
    { cmd: "justifyFull", label: "≡f" },
    { cmd: "insertUnorderedList", label: "•" },
    { cmd: "insertOrderedList", label: "1." },
    { cmd: "outdent", label: "←" },
    { cmd: "indent", label: "→" },
];

// ─── Component ────────────────────────────────────────────────────────────────
const AnnouncementPage: React.FC = () => {
    const authState = LocalStorageHelper.getObject<loginData>("auth_state");
    const userId: number = (authState as any)?.user_id ?? (authState as any)?.id ?? 1;

    // ── Active top-level tab: "received" | "send"
    const [activeTab, setActiveTab] = useState<"received" | "send">("received");

    // ──────────────────────────────────────────────────────────────────────────
    // RECEIVED tab state
    // ──────────────────────────────────────────────────────────────────────────
    const [received, setReceived] = useState<ReceivedItem[]>([]);
    const [loadingReceived, setLoadingReceived] = useState(false);
    const [receivedPage, setReceivedPage] = useState(1);
    const [receivedSearch, setReceivedSearch] = useState("");
    const [unseenCount, setUnseenCount] = useState(0);
    const [selectedAnn, setSelectedAnn] = useState<ReceivedItem | null>(null);

    const PAGE_SIZE = 10;

    const fetchReceived = useCallback(async () => {
        if (!userId) return;
        setLoadingReceived(true);
        try {
            const r = await axiosInstance.get<{ data: ReceivedItem[] }>(API.received(userId));
            const data = r.data?.data ?? [];
            setReceived(Array.isArray(data) ? data : []);
            setUnseenCount(data.filter((a: ReceivedItem) => a.seen_flag === 0).length);
        } catch {
            // silently fail
        } finally {
            setLoadingReceived(false);
        }
    }, [userId]);

    useEffect(() => { fetchReceived(); }, [fetchReceived]);

    const markSeen = useCallback(async (ann: ReceivedItem) => {
        if (ann.seen_flag === 1 || !userId) return;
        try {
            await axiosInstance.post(API.markSeen(ann.id, userId));
            setReceived(prev => prev.map(a => a.id === ann.id ? { ...a, seen_flag: 1, seen_on: new Date().toISOString() } : a));
            setUnseenCount(c => Math.max(0, c - 1));
        } catch { /* no-op */ }
    }, [userId]);

    // Received table filtering + pagination
    const filteredReceived = received.filter(a => {
        const desc = (a.description || a.notify_description || "").toLowerCase();
        return desc.includes(receivedSearch.toLowerCase());
    });
    const totalRecPages = Math.max(1, Math.ceil(filteredReceived.length / PAGE_SIZE));
    const receivedPage_ = Math.min(receivedPage, totalRecPages);
    const pageReceived = filteredReceived.slice((receivedPage_ - 1) * PAGE_SIZE, receivedPage_ * PAGE_SIZE);

    // ──────────────────────────────────────────────────────────────────────────
    // SEND tab state
    // ──────────────────────────────────────────────────────────────────────────
    const [userTypes, setUserTypes] = useState<UserType[]>([
        { id: "student", label: "Student" },
        { id: "faculty", label: "Faculty" },
        { id: "parent", label: "Parent" },
    ]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [programs, setPrograms] = useState<Program[]>([]);
    const [curriculums, setCurriculums] = useState<Curriculum[]>([]);
    const [selUserType, setSelUserType] = useState("");
    const [selDept, setSelDept] = useState("");
    const [selProgram, setSelProgram] = useState("");
    const [selCurriculum, setSelCurriculum] = useState("");
    const [deliveryDate, setDeliveryDate] = useState("");
    const [deliveryTime, setDeliveryTime] = useState("");
    const [hideDate, setHideDate] = useState("");
    const [hideTime, setHideTime] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [displayInTimetable, setDisplayInTimetable] = useState(false);
    const [sending, setSending] = useState(false);

    // Select Users modal state
    const [showRecipientModal, setShowRecipientModal] = useState(false);
    const [recipients, setRecipients] = useState<Recipient[]>([]);
    const [loadingRecip, setLoadingRecip] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [confirmedRecipients, setConfirmedRecipients] = useState<Recipient[]>([]);
    // Modal filters
    const [modalSemester, setModalSemester] = useState("");
    const [modalSection, setModalSection] = useState("");

    // ContentEditable ref for rich-text editor
    const editorRef = useRef<HTMLDivElement>(null);
    const [charCount, setCharCount] = useState(0);

    // ── Load meta data ────────────────────────────────────────────────────────
    useEffect(() => {
        axiosInstance.get<{ data: Department[] }>(API.departments)
            .then(r => { const d = r.data?.data; setDepartments(Array.isArray(d) ? d : []); })
            .catch(() => { });
        // Backend returns {key, label} — map to {id, label} so option values work correctly
        axiosInstance.get<{ data: Array<{ key?: string; id?: string | number; label: string }> }>(API.userTypes)
            .then(r => {
                const d = r.data?.data;
                if (Array.isArray(d) && d.length) {
                    setUserTypes(d.map(t => ({ id: String(t.key ?? t.id ?? ""), label: t.label })));
                }
            })
            .catch(() => { });
    }, []);

    // Load programs when dept changes
    useEffect(() => {
        setPrograms([]); setSelProgram("");
        if (!selDept) return;
        axiosInstance.get<{ data: Program[] }>(API.programs, { params: { dept_id: selDept } })
            .then(r => { const d = r.data?.data; setPrograms(Array.isArray(d) ? d : []); })
            .catch(() => {});
    }, [selDept]);

    // Load curriculums when dept + program change
    useEffect(() => {
        setCurriculums([]); setSelCurriculum("");
        if (!selDept) return;
        axiosInstance.get<{ data: Curriculum[] }>(API.curriculums, {
            params: { dept_id: selDept, pgm_id: selProgram || undefined }
        }).then(r => { const d = r.data?.data; setCurriculums(Array.isArray(d) ? d : []); })
          .catch(() => {});
    }, [selDept, selProgram]);

    // Reset recipient selection when user type changes
    useEffect(() => {
        setConfirmedRecipients([]);
        setSelectedIds(new Set());
    }, [selUserType]);

    const loadRecipients = useCallback(async () => {
        const userType = selUserType?.trim();
        if (!userType || !["student", "faculty", "parent"].includes(userType)) {
            toast.error("Please select a valid User Type (Student / Faculty / Parent) first");
            return;
        }
        setLoadingRecip(true);
        try {
            const params: Record<string, any> = { user_type: userType };
            if (selDept) params.dept_id = selDept;
            if (selProgram) params.pgm_id = selProgram;
            if (modalSemester) params.semester = modalSemester;
            if (modalSection) params.section = modalSection;
            const r = await axiosInstance.get<{ data: { total: number; items: Recipient[] } }>(API.recipients, { params });
            const items = r.data?.data?.items;
            setRecipients(Array.isArray(items) ? items : []);
        } catch {
            toast.error("Failed to load recipients");
        } finally {
            setLoadingRecip(false);
        }
    }, [selUserType, selDept, selProgram, modalSemester, modalSection]);

    const execCmd = (cmd: string) => {
        document.execCommand(cmd, false);
        editorRef.current?.focus();
    };

    const handleLink = () => {
        const url = prompt("Enter URL:");
        if (url) document.execCommand("createLink", false, url);
        editorRef.current?.focus();
    };

    const handleEditorInput = () => {
        const text = editorRef.current?.innerText || "";
        setCharCount(text.length);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const allowed = ["image/jpeg", "image/jpg", "application/pdf", "image/png"];
        if (!allowed.includes(f.type)) { toast.error("Only .jpeg, .jpg, .pdf, .png allowed"); return; }
        if (f.size > 5 * 1024 * 1024) { toast.error("Max file size is 5MB"); return; }
        setFile(f);
    };

    const handleSend = async () => {
        const html = editorRef.current?.innerHTML?.trim() || "";
        const text = editorRef.current?.innerText?.trim() || "";
        if (!selUserType) { toast.error("User Type is required"); return; }
        if (!selDept) { toast.error("Department is required"); return; }
        if (!text) { toast.error("Announcement description is required"); return; }
        setSending(true);
        try {
            const payload = {
                notify_description: html,
                created_by: userId,
                target_user_type: selUserType,
                delivery_date: deliveryDate || null,
                delivery_time: deliveryTime || null,
                delivery_hide_date: hideDate || null,
                delivery_hide_time: hideTime || null,
                display_to_timetable: displayInTimetable ? 1 : 0,
                dept_id: selDept ? Number(selDept) : null,
                pgm_id: selProgram ? Number(selProgram) : null,
                recipient_ids: confirmedRecipients.map(r => r.recipient_id),
                recipient_usns: confirmedRecipients.map(r => r.usn ?? "").filter(Boolean),
            };
            await axiosInstance.post(API.create, payload);
            toast.success("Announcement sent successfully!");
            // Reset
            setSelUserType(""); setSelDept(""); setSelProgram(""); setSelCurriculum("");
            setDeliveryDate(""); setDeliveryTime("");
            setHideDate(""); setHideTime("");
            setFile(null); setFileInputKey(k => k + 1);
            setDisplayInTimetable(false);
            setConfirmedRecipients([]); setSelectedIds(new Set());
            if (editorRef.current) editorRef.current.innerHTML = "";
            setCharCount(0);
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to send announcement");
        } finally {
            setSending(false);
        }
    };

    // Select-users helpers
    const allChecked = recipients.length > 0 && recipients.every(r => selectedIds.has(r.recipient_id));
    const toggleAll = () => setSelectedIds(allChecked ? new Set() : new Set(recipients.map(r => r.recipient_id)));
    const toggleOne = (id: number) => setSelectedIds(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
    const confirmSelection = () => {
        const sel = recipients.filter(r => selectedIds.has(r.recipient_id));
        setConfirmedRecipients(sel);
        setShowRecipientModal(false);
    };

    // ─── Render ───────────────────────────────────────────────────────────────
    return (
        <>
        <div className="p-4">
            {/* Page header */}
            <div className="bg-[#1a3c4d] text-white px-4 py-2.5 font-semibold text-sm rounded-t flex items-center gap-2">
                Send / Receive Announcement
            </div>

            <div className="border border-t-0 bg-white rounded-b">
                {/* ── Tab bar ── */}
                <div className="flex border-b relative">
                    {/* Received badge */}
                    <button
                        onClick={() => setActiveTab("received")}
                        className={`relative px-8 py-2.5 text-sm font-medium transition-colors border-r ${activeTab === "received" ? "bg-white text-gray-800 border-b-2 border-b-white -mb-px font-bold" : "bg-gray-50 text-blue-500 hover:text-blue-700"}`}
                    >
                        Received
                        {unseenCount > 0 && (
                            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                                {unseenCount}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab("send")}
                        className={`px-8 py-2.5 text-sm font-medium transition-colors ${activeTab === "send" ? "bg-white text-gray-800 border-b-2 border-b-white -mb-px font-bold" : "bg-gray-50 text-blue-500 hover:text-blue-700"}`}
                    >
                        Send
                    </button>
                </div>

                {/* ══════════════════════════════════════════════════════════
                    RECEIVED TAB
                ══════════════════════════════════════════════════════════ */}
                {activeTab === "received" && (
                    <div className="p-4">
                        {/* Show N entries + Search */}
                        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                Show
                                <select className="border rounded px-2 py-1 text-sm" defaultValue="10">
                                    {[10, 25, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                                entries
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                Search:
                                <input
                                    type="text"
                                    value={receivedSearch}
                                    onChange={e => { setReceivedSearch(e.target.value); setReceivedPage(1); }}
                                    className="border rounded px-2 py-1 text-sm w-40 focus:outline-none focus:border-blue-400"
                                />
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="bg-[#c5d9e2] text-gray-700">
                                        <th className="px-3 py-2 text-left font-semibold border-b border-gray-200 cursor-pointer select-none">
                                            Sl No. <span className="text-gray-400 text-xs">⇅</span>
                                        </th>
                                        <th className="px-3 py-2 text-left font-semibold border-b border-gray-200 cursor-pointer select-none">
                                            Notice <span className="text-gray-400 text-xs">⇅</span>
                                        </th>
                                        <th className="px-3 py-2 text-left font-semibold border-b border-gray-200 cursor-pointer select-none">
                                            File Name <span className="text-gray-400 text-xs">⇅</span>
                                        </th>
                                        <th className="px-3 py-2 text-left font-semibold border-b border-gray-200 cursor-pointer select-none">
                                            Sent On <span className="text-gray-400 text-xs">⇅</span>
                                        </th>
                                        <th className="px-3 py-2 text-left font-semibold border-b border-gray-200 cursor-pointer select-none">
                                            Sender <span className="text-gray-400 text-xs">⇅</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loadingReceived ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-gray-400 text-sm">Loading…</td>
                                        </tr>
                                    ) : pageReceived.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-orange-500 text-sm">No data found</td>
                                        </tr>
                                    ) : pageReceived.map((ann, idx) => {
                                        const notice = ann.description || ann.notify_description || "";
                                        const isUnread = ann.seen_flag === 0;
                                        return (
                                            <tr
                                                key={ann.id}
                                                className={`border-b hover:bg-gray-50 cursor-pointer ${isUnread ? "font-semibold" : ""}`}
                                                onClick={() => { setSelectedAnn(ann); markSeen(ann); }}
                                            >
                                                <td className="px-3 py-2">{(receivedPage_ - 1) * PAGE_SIZE + idx + 1}</td>
                                                <td className="px-3 py-2 max-w-xs truncate" title={notice}>{notice.replace(/<[^>]*>/g, '').slice(0, 80)}{notice.length > 80 ? "..." : ""}</td>
                                                <td className="px-3 py-2">{ann.file_name || "—"}</td>
                                                <td className="px-3 py-2">{fmtDate(ann.created_at)}</td>
                                                <td className="px-3 py-2">{ann.sender_name || "—"}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination footer */}
                        <div className="flex items-center justify-between mt-3 text-sm text-gray-500 flex-wrap gap-2">
                            <span>
                                Showing {filteredReceived.length === 0 ? 0 : (receivedPage_ - 1) * PAGE_SIZE + 1} to {Math.min(receivedPage_ * PAGE_SIZE, filteredReceived.length)} of {filteredReceived.length} entries
                            </span>
                            <div className="flex gap-2">
                                <button
                                    disabled={receivedPage_ <= 1}
                                    onClick={() => setReceivedPage(p => p - 1)}
                                    className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 text-xs"
                                >Previous</button>
                                <button
                                    disabled={receivedPage_ >= totalRecPages}
                                    onClick={() => setReceivedPage(p => p + 1)}
                                    className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100 text-xs"
                                >Next</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════════════════════════
                    SEND TAB
                ══════════════════════════════════════════════════════════ */}
                {activeTab === "send" && (
                    <div className="p-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                            {/* User Type */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    User Type: <span className="text-red-500">*</span>
                                </label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                                    value={selUserType}
                                    onChange={e => setSelUserType(e.target.value)}
                                >
                                    <option value="">Select User Type</option>
                                    {userTypes.map(t => <option key={String(t.id)} value={String(t.id)}>{t.label}</option>)}
                                </select>
                            </div>
                            {/* Department */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Department: <span className="text-red-500">*</span>
                                </label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                                    value={selDept}
                                    onChange={e => setSelDept(e.target.value)}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d.dept_id} value={d.dept_id}>{d.dept_name}</option>)}
                                </select>
                            </div>
                            {/* Program */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Program</label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                                    value={selProgram}
                                    onChange={e => setSelProgram(e.target.value)}
                                    disabled={!selDept}
                                >
                                    <option value="">All Programs</option>
                                    {programs.map(p => <option key={p.pgm_id} value={p.pgm_id}>{p.pgm_title}</option>)}
                                </select>
                            </div>
                            {/* Curriculum + Select Users */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Curriculum</label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                                    value={selCurriculum}
                                    onChange={e => setSelCurriculum(e.target.value)}
                                    disabled={!selDept}
                                >
                                    <option value="">Select Curriculum</option>
                                    {curriculums.map(c => <option key={c.crclm_id} value={c.crclm_id}>{c.start_year}</option>)}
                                </select>
                                <button
                                    type="button"
                                    className="mt-1.5 text-sm text-blue-600 hover:underline font-medium"
                                    onClick={() => { setShowRecipientModal(true); loadRecipients(); }}
                                    disabled={!selUserType}
                                >
                                    {confirmedRecipients.length > 0
                                        ? `✓ ${confirmedRecipients.length} user(s) selected — Change`
                                        : "Select Users"}
                                </button>
                            </div>
                        </div>

                        {/* Date & Time of delivery */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Date &amp; time of delivery : <span className="text-red-500">*</span>
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <input
                                            type="date"
                                            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                                            value={deliveryDate}
                                            onChange={e => setDeliveryDate(e.target.value)}
                                            placeholder="DD-MM-YYYY"
                                        />
                                    </div>
                                    <div className="relative flex-1">
                                        <input
                                            type="time"
                                            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                                            value={deliveryTime}
                                            onChange={e => setDeliveryTime(e.target.value)}
                                            placeholder="HH:MM"
                                        />
                                    </div>
                                </div>
                            </div>
                            {/* Hide notice after */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Hide notice after :
                                </label>
                                <div className="flex gap-2">
                                    <div className="relative flex-1">
                                        <input
                                            type="date"
                                            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                                            value={hideDate}
                                            onChange={e => setHideDate(e.target.value)}
                                            placeholder="DD-MM-YYYY"
                                        />
                                    </div>
                                    <div className="relative flex-1">
                                        <input
                                            type="time"
                                            className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                                            value={hideTime}
                                            onChange={e => setHideTime(e.target.value)}
                                            placeholder="HH:MM"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Announcement Description (Rich Text) */}
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Announcement Description: <span className="text-red-500">*</span>
                            </label>
                            <div className="border rounded overflow-hidden">
                                {/* Toolbar */}
                                <div className="bg-gray-100 border-b flex flex-wrap items-center gap-0.5 px-2 py-1">
                                    <button type="button" onClick={() => {}} className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-200 rounded">↩</button>
                                    <button type="button" onClick={() => {}} className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-200 rounded">↪</button>
                                    <span className="px-2 py-1 text-xs border border-gray-300 rounded bg-white text-gray-600 mx-1">Formats ▾</span>
                                    {TOOLBAR_ACTIONS.map(a => (
                                        <button
                                            key={a.cmd}
                                            type="button"
                                            onMouseDown={e => { e.preventDefault(); execCmd(a.cmd); }}
                                            className={`px-2 py-1 text-xs hover:bg-gray-200 rounded ${a.style ?? ""}`}
                                            title={a.cmd}
                                        >
                                            {a.label}
                                        </button>
                                    ))}
                                    <button
                                        type="button"
                                        onMouseDown={e => { e.preventDefault(); handleLink(); }}
                                        className="px-2 py-1 text-xs hover:bg-gray-200 rounded"
                                        title="Insert Link"
                                    >🔗</button>
                                </div>
                                {/* Editable area */}
                                <div
                                    ref={editorRef}
                                    contentEditable
                                    suppressContentEditableWarning
                                    onInput={handleEditorInput}
                                    className="min-h-[100px] px-3 py-2 text-sm text-gray-700 focus:outline-none"
                                    style={{ maxHeight: "200px", overflowY: "auto" }}
                                />
                            </div>
                            <div className="text-right text-xs text-gray-400 mt-0.5">{charCount}/2000</div>
                        </div>

                        {/* Choose File */}
                        <div className="mb-3">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Choose File:</label>
                            <div className="flex items-center border rounded overflow-hidden">
                                <input
                                    readOnly
                                    className="flex-1 px-3 py-2 text-sm text-gray-500 bg-gray-50 focus:outline-none"
                                    value={file?.name || ""}
                                    placeholder="File Name"
                                />
                                <label className="px-4 py-2 bg-[#1f74b4] text-white text-sm cursor-pointer hover:bg-blue-600 transition-colors">
                                    Browse
                                    <input
                                        key={fileInputKey}
                                        type="file"
                                        className="hidden"
                                        accept=".jpeg,.jpg,.pdf,.png"
                                        onChange={handleFileChange}
                                    />
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Note*: Only .jpeg, .jpg, .pdf, .png file formats are allowed.</p>
                            <p className="text-xs text-gray-500">Note*: Maximum file size is 5MB.</p>
                        </div>

                        {/* Display in timetable + Submit */}
                        <div className="flex items-center justify-between flex-wrap gap-4 mt-3">
                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={displayInTimetable}
                                    onChange={e => setDisplayInTimetable(e.target.checked)}
                                    className="w-4 h-4"
                                />
                                Display this notice in the timetable (attachment will not be displayed.)
                            </label>
                            <button
                                onClick={handleSend}
                                disabled={sending}
                                className="px-5 py-2 bg-[#1f74b4] text-white text-sm rounded hover:bg-blue-600 disabled:opacity-50 transition-colors font-medium"
                            >
                                {sending ? "Sending…" : "Submit"}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ═══ MODAL — View Received Announcement ═══ */}
            {selectedAnn && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                        <div className="bg-[#1a3c4d] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">Announcement Detail</span>
                            <button onClick={() => setSelectedAnn(null)} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-3">
                            <div className="bg-gray-50 rounded p-4 space-y-2">
                                {[
                                    { label: "Sent On", value: fmtDate(selectedAnn.created_at) },
                                    { label: "Sender", value: selectedAnn.sender_name || "—" },
                                    { label: "File", value: selectedAnn.file_name || "—" },
                                    { label: "Status", value: selectedAnn.seen_flag === 1 ? "Read" : "Unread" },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex items-start gap-3">
                                        <span className="text-xs text-gray-500 w-24 shrink-0">{label}</span>
                                        <span className="text-sm font-medium text-gray-800">{value}</span>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <p className="text-xs font-medium text-gray-600 mb-1">Notice</p>
                                <div
                                    className="border rounded p-3 text-sm text-gray-700 leading-relaxed"
                                    dangerouslySetInnerHTML={{ __html: selectedAnn.description || selectedAnn.notify_description || "" }}
                                />
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end">
                            <button onClick={() => setSelectedAnn(null)} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
            {/* ═══ MODAL — Select Recipients ═══ */}
            {showRecipientModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
                        <div className="bg-[#1a3c4d] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm capitalize">Select {selUserType || "Users"}</span>
                            <button onClick={() => setShowRecipientModal(false)} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>

                        {/* Filters inside modal */}
                        <div className="p-4 border-b bg-gray-50 space-y-3">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Semester</label>
                                    <select
                                        className="w-full border rounded px-2 py-1.5 text-sm"
                                        value={modalSemester}
                                        onChange={e => setModalSemester(e.target.value)}
                                    >
                                        <option value="">All</option>
                                        {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 mb-1">Section</label>
                                    <select
                                        className="w-full border rounded px-2 py-1.5 text-sm"
                                        value={modalSection}
                                        onChange={e => setModalSection(e.target.value)}
                                    >
                                        <option value="">All</option>
                                        {["A","B","C","D"].map(s => <option key={s} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                            <button
                                onClick={loadRecipients}
                                disabled={loadingRecip}
                                className="text-sm bg-[#1a3c4d] text-white px-4 py-1.5 rounded hover:bg-[#17404e] disabled:opacity-50"
                            >
                                {loadingRecip ? "Loading..." : "🔍 Search"}
                            </button>
                        </div>

                        {/* List */}
                        <div className="overflow-y-auto flex-1 p-2">
                            {loadingRecip ? (
                                <div className="text-center py-10 text-gray-400 text-sm">Loading...</div>
                            ) : recipients.length === 0 ? (
                                <div className="text-center py-10 text-gray-400 text-sm">No records found. Try different filters or click Search.</div>
                            ) : (
                                <table className="w-full text-sm">
                                    <thead className="sticky top-0 bg-gray-100">
                                        <tr>
                                            <th className="p-2 text-left w-10">
                                                <input type="checkbox" checked={allChecked} onChange={toggleAll} />
                                            </th>
                                            <th className="p-2 text-left text-xs font-semibold text-gray-600">Name</th>
                                            <th className="p-2 text-left text-xs font-semibold text-gray-600">USN / Username</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recipients.map(r => (
                                            <tr
                                                key={r.recipient_id}
                                                onClick={() => toggleOne(r.recipient_id)}
                                                className={`cursor-pointer border-b hover:bg-blue-50 transition-colors ${selectedIds.has(r.recipient_id) ? "bg-blue-50" : ""}`}
                                            >
                                                <td className="p-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.has(r.recipient_id)}
                                                        onChange={() => toggleOne(r.recipient_id)}
                                                        onClick={e => e.stopPropagation()}
                                                    />
                                                </td>
                                                <td className="p-2 font-medium text-gray-800 text-xs">{r.full_name}</td>
                                                <td className="p-2 font-mono text-xs text-gray-600">{r.usn || r.username || r.recipient_id}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div className="px-4 py-3 bg-gray-50 rounded-b-lg flex justify-between items-center border-t">
                            <span className="text-sm text-gray-600 font-medium">{selectedIds.size} selected</span>
                            <div className="flex gap-2">
                                <button onClick={() => setShowRecipientModal(false)} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                                <button onClick={confirmSelection} className="px-4 py-2 text-sm bg-[#1a3c4d] text-white rounded hover:bg-[#17404e]">Confirm Selection</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AnnouncementPage;
