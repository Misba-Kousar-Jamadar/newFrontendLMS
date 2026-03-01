import React, { useMemo, useState } from "react";
import DataTable from "../../../components/Table/DataTable";

// ─── Types ────────────────────────────────────────────────────────────────────
type QuizStatus = "Draft" | "Shared" | "Closed";
type ModalMode = "createQuiz" | "editQuiz" | "addQuestion" | "editQuestion" | "shareQuiz" | "shareAnswerKey" | "viewStudents" | null;

interface Question {
    id: number;
    question: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    answer: string;
    marks: number;
}

interface Quiz {
    id: number;
    title: string;
    course: string;
    totalMarks: number;
    timeLimit: string;
    status: QuizStatus;
    createdOn: string;
    questions: Question[];
}

interface StudentResult {
    id: number;
    name: string;
    usno: string;
    score: number;
    total: number;
    submittedAt: string;
    status: "Submitted" | "Pending";
}

// ─── Demo Data ────────────────────────────────────────────────────────────────
const DEMO_QUIZZES: Quiz[] = [
    {
        id: 1,
        title: "React Fundamentals Quiz",
        course: "Web Technologies",
        totalMarks: 20,
        timeLimit: "30 min",
        status: "Shared",
        createdOn: "26-Feb-2026",
        questions: [
            { id: 1, question: "What is JSX?", optionA: "A database", optionB: "JavaScript XML syntax", optionC: "A styling tool", optionD: "A backend framework", answer: "B", marks: 5 },
            { id: 2, question: "Which hook manages state in React?", optionA: "useEffect", optionB: "useContext", optionC: "useState", optionD: "useRef", answer: "C", marks: 5 },
        ],
    },
    {
        id: 2,
        title: "Component Lifecycle MCQ",
        course: "Web Technologies",
        totalMarks: 10,
        timeLimit: "20 min",
        status: "Draft",
        createdOn: "28-Feb-2026",
        questions: [],
    },
    {
        id: 3,
        title: "CSS & Flexbox Quiz",
        course: "Web Technologies",
        totalMarks: 15,
        timeLimit: "25 min",
        status: "Closed",
        createdOn: "01-Mar-2026",
        questions: [
            { id: 1, question: "Which property aligns items on the main axis?", optionA: "align-items", optionB: "justify-content", optionC: "align-self", optionD: "flex-wrap", answer: "B", marks: 5 },
        ],
    },
];

const DEMO_STUDENTS: StudentResult[] = [
    { id: 1, name: "Anjali Kumar", usno: "1CR21CS001", score: 18, total: 20, submittedAt: "26-Feb-2026 10:45", status: "Submitted" },
    { id: 2, name: "Rohit Sharma", usno: "1CR21CS002", score: 14, total: 20, submittedAt: "26-Feb-2026 11:00", status: "Submitted" },
    { id: 3, name: "Priya Nair", usno: "1CR21CS003", score: 0, total: 20, submittedAt: "—", status: "Pending" },
    { id: 4, name: "Amit Verma", usno: "1CR21CS004", score: 20, total: 20, submittedAt: "26-Feb-2026 10:30", status: "Submitted" },
];

const STATUS_COLORS: Record<QuizStatus, string> = {
    Draft: "bg-yellow-100 text-yellow-700 border-yellow-300",
    Shared: "bg-green-100 text-green-700 border-green-300",
    Closed: "bg-red-100 text-red-700 border-red-300",
};

const defaultQuizForm = { title: "", course: "", timeLimit: "", instructions: "" };
const defaultQuestion: Omit<Question, "id"> = { question: "", optionA: "", optionB: "", optionC: "", optionD: "", answer: "A", marks: 5 };

// ─── Component ────────────────────────────────────────────────────────────────
const ManageQuizPage: React.FC = () => {
    const [quizzes, setQuizzes] = useState<Quiz[]>(DEMO_QUIZZES);
    const [modalMode, setModalMode] = useState<ModalMode>(null);
    const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
    const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
    const [quizForm, setQuizForm] = useState(defaultQuizForm);
    const [questionForm, setQuestionForm] = useState(defaultQuestion);
    const [activeView, setActiveView] = useState<"list" | "questions">("list");

    // ── Helpers ──────────────────────────────────────────────────────────────────
    const closeModal = () => {
        setModalMode(null);
        setSelectedQuestion(null);
        setQuizForm(defaultQuizForm);
        setQuestionForm(defaultQuestion);
    };

    const openCreate = () => {
        setQuizForm(defaultQuizForm);
        setSelectedQuiz(null);
        setModalMode("createQuiz");
    };

    const openEdit = (quiz: Quiz) => {
        setQuizForm({ title: quiz.title, course: quiz.course, timeLimit: quiz.timeLimit, instructions: "" });
        setSelectedQuiz(quiz);
        setModalMode("editQuiz");
    };

    const openAddQuestion = (quiz: Quiz) => {
        setSelectedQuiz(quiz);
        setActiveView("questions");
        setQuestionForm(defaultQuestion);
        setSelectedQuestion(null);
        setModalMode("addQuestion");
    };

    const openEditQuestion = (question: Question) => {
        setSelectedQuestion(question);
        setQuestionForm({ question: question.question, optionA: question.optionA, optionB: question.optionB, optionC: question.optionC, optionD: question.optionD, answer: question.answer, marks: question.marks });
        setModalMode("editQuestion");
    };

    const openViewStudents = (quiz: Quiz) => {
        setSelectedQuiz(quiz);
        setModalMode("viewStudents");
    };

    const openShareQuiz = (quiz: Quiz) => {
        setSelectedQuiz(quiz);
        setModalMode("shareQuiz");
    };

    const openShareAnswerKey = (quiz: Quiz) => {
        setSelectedQuiz(quiz);
        setModalMode("shareAnswerKey");
    };

    const handleSaveQuiz = () => {
        if (!quizForm.title || !quizForm.course) return;
        if (modalMode === "createQuiz") {
            const newQuiz: Quiz = {
                id: quizzes.length + 1,
                title: quizForm.title,
                course: quizForm.course,
                totalMarks: 0,
                timeLimit: quizForm.timeLimit || "30 min",
                status: "Draft",
                createdOn: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
                questions: [],
            };
            setQuizzes([...quizzes, newQuiz]);
        } else if (modalMode === "editQuiz" && selectedQuiz) {
            setQuizzes(quizzes.map((q) => q.id === selectedQuiz.id ? { ...q, title: quizForm.title, course: quizForm.course, timeLimit: quizForm.timeLimit } : q));
        }
        closeModal();
    };

    const handleSaveQuestion = () => {
        if (!questionForm.question || !selectedQuiz) return;
        const updatedQuizzes = quizzes.map((q) => {
            if (q.id !== selectedQuiz.id) return q;
            if (modalMode === "addQuestion") {
                const newQ: Question = { id: q.questions.length + 1, ...questionForm };
                return { ...q, questions: [...q.questions, newQ], totalMarks: q.totalMarks + questionForm.marks };
            } else if (modalMode === "editQuestion" && selectedQuestion) {
                return { ...q, questions: q.questions.map((ques) => ques.id === selectedQuestion.id ? { ...ques, ...questionForm } : ques) };
            }
            return q;
        });
        setQuizzes(updatedQuizzes);
        setSelectedQuiz(updatedQuizzes.find((q) => q.id === selectedQuiz?.id) || null);
        closeModal();
    };

    const handleShare = (type: "quiz" | "answerKey") => {
        if (!selectedQuiz) return;
        if (type === "quiz") {
            setQuizzes(quizzes.map((q) => q.id === selectedQuiz.id ? { ...q, status: "Shared" } : q));
            alert(`"${selectedQuiz.title}" shared successfully with selected class!`);
        } else {
            alert(`Answer key for "${selectedQuiz.title}" released!`);
        }
        closeModal();
    };

    const handleDeleteQuiz = (quiz: Quiz) => {
        if (window.confirm(`Delete quiz "${quiz.title}"?`)) {
            setQuizzes(quizzes.filter((q) => q.id !== quiz.id));
            if (selectedQuiz?.id === quiz.id) { setSelectedQuiz(null); setActiveView("list"); }
        }
    };

    // ── Columns ──────────────────────────────────────────────────────────────────
    const quizColumns = useMemo(() => [
        { headerName: "Sl No.", valueGetter: (p: any) => p.node.rowIndex + 1, width: 75, flex: 0 },
        { headerName: "Quiz Title", field: "title", flex: 2 },
        { headerName: "Course", field: "course", flex: 1 },
        { headerName: "Total Marks", field: "totalMarks", width: 110, flex: 0 },
        { headerName: "Time Limit", field: "timeLimit", width: 110, flex: 0 },
        { headerName: "Created On", field: "createdOn", width: 130, flex: 0 },
        {
            headerName: "Status", field: "status", width: 110, flex: 0,
            cellRenderer: (p: any) => (
                <span className={`text-xs px-2 py-0.5 rounded border font-medium ${STATUS_COLORS[p.value as QuizStatus]}`}>{p.value}</span>
            ),
        },
        {
            headerName: "Actions", field: "action", width: 290, flex: 0,
            cellRenderer: (p: any) => (
                <div className="flex gap-1 items-center h-full flex-wrap">
                    <button onClick={() => openEdit(p.data)} className="text-[11px] bg-blue-600 hover:bg-blue-700 text-white px-1.5 py-0.5 rounded">Edit</button>
                    <button onClick={() => { setSelectedQuiz(p.data); setActiveView("questions"); }} className="text-[11px] bg-indigo-600 hover:bg-indigo-700 text-white px-1.5 py-0.5 rounded">Questions</button>
                    <button onClick={() => openShareQuiz(p.data)} className="text-[11px] bg-green-600 hover:bg-green-700 text-white px-1.5 py-0.5 rounded">Share</button>
                    <button onClick={() => openShareAnswerKey(p.data)} className="text-[11px] bg-teal-600 hover:bg-teal-700 text-white px-1.5 py-0.5 rounded">Answer Key</button>
                    <button onClick={() => openViewStudents(p.data)} className="text-[11px] bg-purple-600 hover:bg-purple-700 text-white px-1.5 py-0.5 rounded">Students</button>
                    <button onClick={() => handleDeleteQuiz(p.data)} className="text-[11px] bg-red-500 hover:bg-red-600 text-white px-1.5 py-0.5 rounded">Delete</button>
                </div>
            ),
        },
    ], [quizzes]);

    const questionColumns = useMemo(() => [
        { headerName: "Sl No.", valueGetter: (p: any) => p.node.rowIndex + 1, width: 75, flex: 0 },
        { headerName: "Question", field: "question", flex: 3 },
        { headerName: "Answer", field: "answer", width: 90, flex: 0 },
        { headerName: "Marks", field: "marks", width: 80, flex: 0 },
        {
            headerName: "Actions", field: "action", width: 120, flex: 0,
            cellRenderer: (p: any) => (
                <div className="flex gap-1 items-center h-full">
                    <button onClick={() => openEditQuestion(p.data)} className="text-[11px] bg-blue-600 hover:bg-blue-700 text-white px-1.5 py-0.5 rounded">Edit</button>
                </div>
            ),
        },
    ], [selectedQuiz]);

    // ── Render ────────────────────────────────────────────────────────────────────
    return (
        <div className="p-6">
            {/* ── Page Header ── */}
            <div className="bg-[#1f4e5f] text-white px-4 py-2 rounded-t-md font-semibold text-sm">
                Manage Quiz
            </div>

            <div className="border rounded-b-md bg-white p-4">
                {/* ── Breadcrumb nav ── */}
                <div className="flex items-center gap-2 mb-4 text-sm">
                    <button onClick={() => { setActiveView("list"); setSelectedQuiz(null); }} className={`font-medium ${activeView === "list" ? "text-[#1f4e5f]" : "text-gray-400 hover:text-gray-600"}`}>
                        Quiz List
                    </button>
                    {activeView === "questions" && selectedQuiz && (
                        <>
                            <span className="text-gray-300">/</span>
                            <span className="text-[#1f4e5f] font-medium">{selectedQuiz.title} — Questions</span>
                        </>
                    )}
                </div>

                {/* ── QUIZ LIST VIEW ── */}
                {activeView === "list" && (
                    <DataTable
                        columnDefs={quizColumns}
                        rowData={quizzes}
                        pagination
                        pageSize={10}
                        showAddButton
                        showAddButtonName="Create Quiz"
                        addButtonHandler={openCreate}
                        showExportButton
                        showExportButtonName="Export"
                        showExportFileName="manage_quiz"
                    />
                )}

                {/* ── QUESTIONS VIEW ── */}
                {activeView === "questions" && selectedQuiz && (
                    <div>
                        {/* Quiz info banner */}
                        <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-indigo-800">{selectedQuiz.title}</p>
                                <p className="text-xs text-indigo-600">{selectedQuiz.course} · {selectedQuiz.timeLimit} · {selectedQuiz.questions.length} question(s) · {selectedQuiz.totalMarks} marks</p>
                            </div>
                            <button
                                onClick={() => openAddQuestion(selectedQuiz)}
                                className="text-sm bg-[#1f4e5f] text-white px-3 py-1.5 rounded hover:bg-[#17404e]"
                            >
                                + Add Question
                            </button>
                        </div>

                        {selectedQuiz.questions.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <div className="text-4xl mb-2">❓</div>
                                <p className="text-sm">No questions yet. Click "Add Question" to start.</p>
                            </div>
                        ) : (
                            <DataTable columnDefs={questionColumns} rowData={selectedQuiz.questions} pagination pageSize={10} />
                        )}
                    </div>
                )}
            </div>

            {/* ═══════════════════════════════════════════ MODAL — Create / Edit Quiz ═ */}
            {(modalMode === "createQuiz" || modalMode === "editQuiz") && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4">
                        <div className="bg-[#1f4e5f] text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">{modalMode === "createQuiz" ? "Create Quiz" : "Edit Quiz"}</span>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quiz Title <span className="text-red-500">*</span></label>
                                <input type="text" className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" placeholder="e.g. React Basics Quiz" value={quizForm.title} onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Course <span className="text-red-500">*</span></label>
                                <select className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" value={quizForm.course} onChange={(e) => setQuizForm({ ...quizForm, course: e.target.value })}>
                                    <option value="">Select Course</option>
                                    <option value="Web Technologies">Web Technologies</option>
                                    <option value="Data Structures">Data Structures</option>
                                    <option value="DBMS">DBMS</option>
                                    <option value="Computer Networks">Computer Networks</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time Limit</label>
                                <select className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" value={quizForm.timeLimit} onChange={(e) => setQuizForm({ ...quizForm, timeLimit: e.target.value })}>
                                    <option value="">Select Time</option>
                                    {["10 min", "15 min", "20 min", "25 min", "30 min", "45 min", "60 min", "90 min"].map((t) => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                                <textarea rows={3} className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f] resize-none" placeholder="Optional instructions for students..." value={quizForm.instructions} onChange={(e) => setQuizForm({ ...quizForm, instructions: e.target.value })} />
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSaveQuiz} disabled={!quizForm.title || !quizForm.course} className="px-4 py-2 text-sm bg-[#1f4e5f] text-white rounded hover:bg-[#17404e] disabled:opacity-50">
                                {modalMode === "createQuiz" ? "Create Quiz" : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════ MODAL — Add / Edit Question ═ */}
            {(modalMode === "addQuestion" || modalMode === "editQuestion") && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="bg-[#1f4e5f] text-white px-4 py-3 rounded-t-lg flex justify-between items-center sticky top-0">
                            <span className="font-semibold text-sm">{modalMode === "addQuestion" ? "Add Question" : "Edit Question"}</span>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Question <span className="text-red-500">*</span></label>
                                <textarea rows={2} className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f] resize-none" placeholder="Enter the question text" value={questionForm.question} onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })} />
                            </div>
                            {(["optionA", "optionB", "optionC", "optionD"] as const).map((opt, i) => (
                                <div key={opt}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Option {String.fromCharCode(65 + i)}</label>
                                    <input type="text" className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" placeholder={`Option ${String.fromCharCode(65 + i)}`} value={questionForm[opt]} onChange={(e) => setQuestionForm({ ...questionForm, [opt]: e.target.value })} />
                                </div>
                            ))}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer <span className="text-red-500">*</span></label>
                                    <select className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" value={questionForm.answer} onChange={(e) => setQuestionForm({ ...questionForm, answer: e.target.value })}>
                                        {["A", "B", "C", "D"].map((o) => <option key={o} value={o}>Option {o}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Marks</label>
                                    <input type="number" min={1} className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1f4e5f]" value={questionForm.marks} onChange={(e) => setQuestionForm({ ...questionForm, marks: Number(e.target.value) })} />
                                </div>
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2 sticky bottom-0">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button onClick={handleSaveQuestion} disabled={!questionForm.question} className="px-4 py-2 text-sm bg-[#1f4e5f] text-white rounded hover:bg-[#17404e] disabled:opacity-50">
                                {modalMode === "addQuestion" ? "Add Question" : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ════════════════════════════════════════════════ MODAL — Share Quiz ═ */}
            {modalMode === "shareQuiz" && selectedQuiz && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className="bg-green-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">Share Quiz — {selectedQuiz.title}</span>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Department</label>
                                <select className="w-full border rounded px-3 py-2 text-sm"><option>CSE</option><option>ISE</option><option>ECE</option></select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Semester</label>
                                <select className="w-full border rounded px-3 py-2 text-sm">{[1, 2, 3, 4, 5, 6, 7, 8].map((s) => <option key={s}>{s}</option>)}</select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Section</label>
                                <select className="w-full border rounded px-3 py-2 text-sm"><option>A</option><option>B</option><option>All</option></select>
                            </div>
                            <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700">
                                ✅ This will share the quiz with all students in the selected class. Students will receive a notification.
                            </div>
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button onClick={() => handleShare("quiz")} className="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700">Share Quiz</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════ MODAL — Share Answer Key ═ */}
            {modalMode === "shareAnswerKey" && selectedQuiz && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className="bg-teal-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <span className="font-semibold text-sm">Release Answer Key — {selectedQuiz.title}</span>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-5 space-y-4">
                            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-700">
                                ⚠️ Once the answer key is released, students will be able to see the correct answers. This cannot be undone.
                            </div>
                            {selectedQuiz.questions.length > 0 ? (
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {selectedQuiz.questions.map((q, i) => (
                                        <div key={q.id} className="flex items-start gap-3 border rounded p-2 text-sm">
                                            <span className="text-gray-500 w-5 shrink-0">Q{i + 1}.</span>
                                            <div className="flex-1">
                                                <p className="text-gray-700 text-xs">{q.question}</p>
                                                <p className="text-teal-700 font-semibold text-xs mt-1">Answer: Option {q.answer}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400 text-center py-4">No questions added to this quiz yet.</p>
                            )}
                        </div>
                        <div className="px-5 py-3 bg-gray-50 rounded-b-lg flex justify-end gap-2">
                            <button onClick={closeModal} className="px-4 py-2 text-sm border rounded text-gray-600 hover:bg-gray-100">Cancel</button>
                            <button onClick={() => handleShare("answerKey")} className="px-4 py-2 text-sm bg-teal-600 text-white rounded hover:bg-teal-700">Release Answer Key</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══════════════════════════════════════════ MODAL — View Students ═ */}
            {modalMode === "viewStudents" && selectedQuiz && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4">
                        <div className="bg-purple-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-sm">{selectedQuiz.title} — Student Results</p>
                                <p className="text-xs opacity-80">{DEMO_STUDENTS.filter((s) => s.status === "Submitted").length} of {DEMO_STUDENTS.length} submitted</p>
                            </div>
                            <button onClick={closeModal} className="text-white hover:opacity-75 text-xl leading-none">&times;</button>
                        </div>
                        <div className="p-4">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="bg-gray-100">
                                        {["Sl No.", "Name", "USN", "Score", "Submitted At", "Status"].map((h) => (
                                            <th key={h} className="border px-3 py-2 text-left text-gray-600 font-semibold text-xs">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {DEMO_STUDENTS.map((s, i) => (
                                        <tr key={s.id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                            <td className="border px-3 py-2 text-xs">{i + 1}</td>
                                            <td className="border px-3 py-2 text-xs">{s.name}</td>
                                            <td className="border px-3 py-2 font-mono text-xs">{s.usno}</td>
                                            <td className="border px-3 py-2 text-xs font-semibold">
                                                {s.status === "Submitted" ? <span className="text-green-700">{s.score}/{s.total}</span> : <span className="text-gray-400">—</span>}
                                            </td>
                                            <td className="border px-3 py-2 text-xs text-gray-500">{s.submittedAt}</td>
                                            <td className="border px-3 py-2 text-xs">
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.status === "Submitted" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{s.status}</span>
                                            </td>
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

export default ManageQuizPage;
