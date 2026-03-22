export interface MetaOption {
  id: number;
  name?: string;
  academic_batch_desc?: string;
  academic_year?: string;
  semester?: string;
  semester_desc?: string;
  crs_title?: string;
  crs_code?: string;
  section?: string;
  topic_title?: string;
  topic_code?: string;
}

export interface CreateQuizPayload {
  quiz_title: string;
  duration: string;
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

export interface Quiz {
  quiz_id: number;
  quiz_title: string;
  duration?: string;
  academic_batch_id?: number;
  semester_id?: number;
  crs_id?: number;
  quiz_date?: string;
  quiz_time?: string;
  status: number;
  created_by: number;
  created_date?: string;
  question_count?: number;
  student_count?: number;
  started_count?: number;
  answer_count?: number;
}

export interface QuizStudent {
  quiz_student_map_id?: number;
  quiz_id: number;
  ssd_id: number;
  student_usn: string;
  student_name?: string;
  answer_count: number;
}

export interface QuizDetails {
  quiz: Quiz;
  section_ids: number[];
  topic_ids: number[];
  questions: QuizQuestion[];
  students: QuizStudent[];
  started_count: number;
  answers_count: number;
  is_edit_blocked: boolean;
}

export interface QuizQuestionOption {
  qq_option_id?: number;
  option_value: string;
  is_answer: number;
  explanation?: string;
}

export interface QuizQuestion {
  qq_id: number;
  quiz_id: number;
  main_que_code?: string;
  sub_que_code?: string;
  question: string;
  question_type: number;
  marks?: number;
  options: QuizQuestionOption[];
  clo_ids: number[];
  bloom_ids: number[];
}

