// Types for Quiz feature

export interface CreateQuizPayload {
  quiz_title: string;
  duration: string | number;
  created_by: number;
  section_ids: number[];
  topic_ids: number[];
  academic_batch_id: number;
  semester_id: number;
  crs_id: number;
  marks_flag: number;
  co_map_flag: number;
  bl_map_flag: number;
  practice_quiz: number;
  shuffle_questions: number;
  shuffle_options: number;
  answer_key_share_flag: number;
  status: number;
}

// Generic meta option shape — fields are optional since different endpoints return different shapes
export interface MetaOption {
  id: number;
  name?: string;
  // Academic batch fields
  academic_batch_desc?: string;
  academic_year?: string;
  // Semester fields
  semester_desc?: string;
  semester?: string;
  // Course fields
  crs_title?: string;
  crs_code?: string;
  // Section fields
  section?: string;
  // Topic fields
  topic_title?: string;
  topic_code?: string;
}

// The API returns { quiz: {...}, questions: [...] } — so QuizDetails wraps the quiz info
export interface QuizInfo {
  id: number;
  quiz_title: string;
  duration: string | number;
  quiz_date?: string;
  quiz_time?: string;
  created_by: number;
  academic_batch_id: number;
  semester_id: number;
  crs_id: number;
  section_ids?: number[];
  topic_ids?: number[];
  marks_flag?: number;
  co_map_flag?: number;
  bl_map_flag?: number;
  practice_quiz?: number;
  shuffle_questions?: number;
  shuffle_options?: number;
  answer_key_share_flag?: number;
  status?: number;
  created_at?: string;
  updated_at?: string;
}

// The top-level response from getQuizDetails has a nested `quiz` object
export interface QuizDetails {
  quiz: QuizInfo;
  questions?: QuizQuestion[];
}

export interface QuizStudent {
  id: number;
  student_name?: string;
  usn?: string;
  roll_no?: string;
  section?: string;
  score?: number | null;
  status?: string;
}

export interface QuizQuestionOption {
  option_text: string;
  is_correct: boolean;
}

export interface QuizQuestion {
  id: number;
  qq_id: number;
  question_text: string;
  marks?: number;
  clo_id?: number;
  bloom_id?: number;
  topic_id?: number;
  options?: QuizQuestionOption[];
}

// Alias so ManageQuizPage can import { Quiz } — maps to QuizInfo for backwards compatibility
export type Quiz = QuizInfo;
