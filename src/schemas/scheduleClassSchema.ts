import * as yup from "yup";

export interface ScheduleClassFormData {
  courseTypeId: string;
  courseId: string;
  sectionId: string;
  topicId: string;
  classDate: string;
  startTime: string;
  endTime: string;
  location?: string;
}

export interface ValidationError {
  [key: string]: string;
}

export const scheduleClassSchema = yup.object({
  courseTypeId: yup.string().required("Course Type is required"),
  courseId: yup.string().required("Course is required"),
  courseCode: yup.string().optional(),
  sectionId: yup.string().required("Section is required"),
  topicId: yup.string().required("Topic is required"),
  topicDescription: yup.string().optional(),
  classDate: yup.string().required("Class Date is required"),
  duration: yup.number().optional().positive().min(0.5),
  startTime: yup.string().required("Start Time is required"),
  endTime: yup
    .string()
    .required("End Time is required")
    .test("time-check", "End Time must be after Start Time", function (this: yup.TestContext, value: string | undefined) {
      if (!value || !this.parent?.startTime) return false;
      return value > (this.parent.startTime as string);
    }),
  location: yup.string().optional(),
  notes: yup.string().optional(),
});

export const validateScheduleClass = (data: ScheduleClassFormData): ValidationError => {
  const errors: ValidationError = {};

  // Course Type validation
  if (!data.courseTypeId) {
    errors.courseTypeId = "Course Type required";
  }

  // Course validation
  if (!data.courseId) {
    errors.courseId = "Course required";
  }

  // Section validation
  if (!data.sectionId) {
    errors.sectionId = "Section required";
  }

  // Topic validation
  if (!data.topicId) {
    errors.topicId = "Topic required";
  }

  // Date validation
  if (!data.classDate) {
    errors.classDate = "Date required";
  }

  // Start time validation
  if (!data.startTime) {
    errors.startTime = "Start time required";
  }

  // End time validation
  if (!data.endTime) {
    errors.endTime = "End time required";
  } else if (data.startTime && data.endTime <= data.startTime) {
    errors.endTime = "End time must be after start time";
  }

  return errors;
};

export const hasValidationErrors = (errors: ValidationError): boolean => {
  return Object.keys(errors).length > 0;
};
