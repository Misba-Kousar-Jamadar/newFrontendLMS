import React, { useMemo, useState } from "react";
import DataTable from "../../../components/Table/DataTable";

// ─── Types ────────────────────────────────────────────────────────────────────
interface MaterialRow {
    id: number;
    title: string;
    type: string;
    uploadedBy: string;
    date: string;
    sharedWith: string;
}

interface StudentRow {
    id: number;
    name: string;
    usno: string;
    department: string;
    semester: string;
}

type ModalMode = "add" | "edit" | "import" | "viewStudents" | null;

const MATERIAL_TYPES = ["PDF", "Video", "PPT", "Document", "Link", "Other"];

const DUMMY_MATERIALS: MaterialRow[] = [
    { id: 1, title: "Introduction to React", type: "PDF", uploadedBy: "Harish Metagudd", date: "19-Feb-2026", sharedWith: "CSE - Sem 5" },
    { id: 2, title: "Component Lifecycle Video", type: "Video", uploadedBy: "Harish Metagudd", date: "19-Feb-2026", sharedWith: "CSE - Sem 5" },
    { id: 3, title: "State Management Slides", type: "PPT", uploadedBy: "Harish Metagudd", date: "20-Feb-2026", sharedWith: "CSE - Sem 6" },
];

const DUMMY_STUDENTS: StudentRow[] = [
    { id: 1, name: "Anjali Kumar", usno: "1CR21CS001", department: "CSE", semester: "5" },
    { id: 2, name: "Rohit Sharma", usno: "1CR21CS002", department: "CSE", semester: "5" },
    { id: 3, name: "Priya Nair", usno: "1CR21CS003", department: "CSE", semester: "5" },
    { id: 4, name: "Amit Verma", usno: "1CR21CS004", department: "CSE", semester: "5" },
];

// ─── Default Form State ────────────────────────────────────────────────────────
const defaultForm = { title: "", type: "", description: "", sharedWith: "" };

// ─── Component ────────────────────────────────────────────────────────────────
const ManageShareMaterialsPage: React.FC = () => {
    const [materials, setMaterials] = useState<MaterialRow[]>(DUMMY_MATERIALS);
    const [modalMode, setModalMode] = useState<ModalMode>(null);
    const [selectedMaterial, setSelectedMaterial] = useState<MaterialRow | null>(null);
    const [form, setForm] = useState(defaultForm);
    const [importFile, setImportFile] = useState<File | null>(null);
    const [activeTab, setActiveTab] = useState<"materials" | "students">("materials");

    // ── Handlers ────────────────────────────────────────────────────────────────
    const openAdd = () => {
        setForm(defaultForm);
        setSelectedMaterial(null);
        setModalMode("add");
    };

    const openEdit = (row: MaterialRow) => {
        setForm({ title: row.title, type: row.type, description: "", sharedWith: row.sharedWith });
        setSelectedMaterial(row);
        setModalMode("edit");
    };

    const openImport = () => {
        setImportFile(null);
        setModalMode("import");
    };

    const openViewStudents = (row: MaterialRow) => {
        setSelectedMaterial(row);
        setModalMode("viewStudents");
    };

    const closeModal = () => {
        setModalMode(null);
        setSelectedMaterial(null);
        setForm(defaultForm);
    };

    const handleSave = () => {
        if (!form.title || !form.type) return;
        if (modalMode === "add") {
            const newRow: MaterialRow = {
                id: materials.length + 1,
                title: form.title,
                type: form.type,
                uploadedBy: "Harish Metagudd",
                date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
                sharedWith: form.sharedWith || "—",
            };
            setMaterials([...materials, newRow]);
        } else if (modalMode === "edit" && selectedMaterial) {
            setMaterials(materials.map((m) => m.id === selectedMaterial.id ? { ...m, title: form.title, type: form.type, sharedWith: form.sharedWith } : m));
        }
        closeModal();
    };

    const handleDelete = (row: MaterialRow) => {
        if (window.confirm(`Delete "${row.title}"?`)) {
            setMaterials(materials.filter((m) => m.id !== row.id));
        }
    };

    const handleImportSubmit = () => {
        if (!importFile) return;
        alert(`"${importFile.name}" imported successfully!`);
        closeModal();
    };

    // ── Column Definitions ──────────────────────────────────────────────────────
    const materialColumns = useMemo(() => [
        { headerName: "Sl No.", valueGetter: (p: any) => p.node.rowIndex + 1, width: 80, flex: 0 },
        { headerName: "Title", field: "title", flex: 2 },
        { headerName: "Type", field: "type", width: 110, flex: 0 },
        { headerName: "Uploaded By", field: "uploadedBy", flex: 1 },
        { headerName: "Date", field: "date", width: 140, flex: 0 },
        { headerName: "Shared With", field: "sharedWith", flex: 1 },
        {
            headerName: "Actions",
            field: "action",
            width: 200,
            flex: 0,
            cellRenderer: (params: any) => (
                <div className="flex gap-2 items-center h-full">
                    <button onClick={() => openEdit(params.data)} className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded">Edit</button>
                    <button onClick={() => openViewStudents(params.data)} className="text-xs bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded">Students</button>
                    <button onClick={() => handleDelete(params.data)} className="text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded">Delete</button>
                </div>
            ),
        },
    ], [materials]);

    const studentColumns = useMemo(() => [
        { headerName: "Sl No.", valueGetter: (p: any) => p.node.rowIndex + 1, width: 80, flex: 0 },
        { headerName: "Name", field: "name", flex: 2 },
        { headerName: "USN", field: "usno", flex: 1 },
        { headerName: "Department", field: "department", flex: 1 },
        { headerName: "Semester", field: "semester", width: 110, flex: 0 },
    ], []);

    // ── Render ──────────────────────────────────────────────────────────────────
    return (
        <div className="p-6">
            {/* ── Page Header ── */}
            <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
                Manage Share Materials
            </div>

            <div className="border rounded-b-md bg-white">
                {/* ── Tabs ── */}
                <div className="flex border-b">
                    <button
                        onClick={() => setActiveTab("materials")}
                        className={`px-5 py-2 text-sm font-medium transition-colors ${activeTab === "materials" ? "border-b-2 border-[#1f4e5f] text-[#1f4e5f]" : "text-gray-500 hover:text-gray-700"}`}
                    >
                        Materials
                    </button>
                    <button
                        onClick={() => setActiveTab("students")}
                        className={`px-5 py-2 text-sm font-medium transition-colors ${activeTab === "students" ? "border-b-2 border-[#1f4e5f] text-[#1f4e5f]" : "text-gray-500 hover:text-gray-700"}`}
                    >
                        View Students
                    </button>
                </div>

                <div className="p-4">
                    {activeTab === "materials" ? (
                        <DataTable
                            columnDefs={materialColumns}
                            rowData={materials}
                            pagination
                            pageSize={10}
                            showAddButton
                            showAddButtonName="Add Material"
                            addButtonHandler={openAdd}
                            showImportButton
                            importButtonHandler={openImport}
                            showExportButton
                            showExportButtonName="Export"
                            showExportFileName="share_materials"
                        />
                    ) : (
                        <DataTable
                            columnDefs={studentColumns}
                            rowData={DUMMY_STUDENTS}
                            pagination
                            pageSize={10}
                        />
                    )}
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════
          MODAL — Add / Edit Material
      ═══════════════════════════════════════════════════ */}
            {(modalMode === "add" || modalMode === "edit") && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                        {/* Header */}
                        <div className="bg-[#1f4e5f] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">
                                {modalMode === "add" ? "Add Material" : "Edit Material"}
                            </span>
                            <button onClick={closeModal} className="text-white hover:text-gray-300 text-xl leading-none">&times;</button>
                        </div>

                        {/* Body */}
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                                    placeholder="Enter material title"
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type <span className="text-red-500">*</span></label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                                    value={form.type}
                                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                                >
                                    <option value="">Select Type</option>
                                    {MATERIAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Share With</label>
                                <select
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]"
                                    value={form.sharedWith}
                                    onChange={(e) => setForm({ ...form, sharedWith: e.target.value })}
                                >
                                    <option value="">Select Class/Group</option>
                                    <option value="CSE - Sem 5">CSE - Sem 5</option>
                                    <option value="CSE - Sem 6">CSE - Sem 6</option>
                                    <option value="ISE - Sem 5">ISE - Sem 5</option>
                                    <option value="All Students">All Students</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f] resize-none"
                                    placeholder="Optional description..."
                                    value={form.description}
                                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                                />
                            </div>
                            {modalMode === "add" && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload File</label>
                                    <input type="file" className="w-full text-sm text-gray-600 border rounded px-3 py-2" />
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 text-sm bg-[#1f4e5f] text-white rounded hover:bg-[#17404e] disabled:opacity-50"
                                disabled={!form.title || !form.type}
                            >
                                {modalMode === "add" ? "Add Material" : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════
          MODAL — Import Material
      ═══════════════════════════════════════════════════ */}
            {modalMode === "import" && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className="bg-[#1f4e5f] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">Import Material</span>
                            <button onClick={closeModal} className="text-white hover:text-gray-300 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4">
                            <p className="text-sm text-gray-600">Upload a file to import materials. Supported formats: CSV, XLSX, PDF, ZIP.</p>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <div className="text-4xl mb-2">📂</div>
                                <p className="text-sm text-gray-500 mb-2">Drag & drop or click to select</p>
                                <input
                                    type="file"
                                    accept=".csv,.xlsx,.pdf,.zip"
                                    className="text-sm"
                                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                />
                            </div>
                            {importFile && (
                                <p className="text-sm text-green-600 font-medium">Selected: {importFile.name}</p>
                            )}
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button
                                onClick={handleImportSubmit}
                                className="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                                disabled={!importFile}
                            >
                                Import
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════════════
          MODAL — View Students
      ═══════════════════════════════════════════════════ */}
            {modalMode === "viewStudents" && selectedMaterial && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        <div className="bg-[#1f4e5f] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">Students — {selectedMaterial.title}</span>
                            <button onClick={closeModal} className="text-white hover:text-gray-300 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-4">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border px-3 py-2 text-left text-gray-600 font-semibold">Sl No.</th>
                                        <th className="border px-3 py-2 text-left text-gray-600 font-semibold">Name</th>
                                        <th className="border px-3 py-2 text-left text-gray-600 font-semibold">USN</th>
                                        <th className="border px-3 py-2 text-left text-gray-600 font-semibold">Department</th>
                                        <th className="border px-3 py-2 text-left text-gray-600 font-semibold">Semester</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {DUMMY_STUDENTS.map((s, i) => (
                                        <tr key={s.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                            <td className="border px-3 py-2">{i + 1}</td>
                                            <td className="border px-3 py-2">{s.name}</td>
                                            <td className="border px-3 py-2 font-mono text-xs">{s.usno}</td>
                                            <td className="border px-3 py-2">{s.department}</td>
                                            <td className="border px-3 py-2">{s.semester}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="px-4 py-3 bg-gray-50 rounded-b-lg flex justify-end">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageShareMaterialsPage;
