export const courseTypes = [
  { id: 1, name: "Theory" },
  { id: 2, name: "Practical" }
];

export const courses = [
  { id: 101, name: "Data Structures" },
  { id: 102, name: "DBMS" },
  { id: 103, name: "Operating Systems" },
  { id: 104, name: "Computer Networks" },
  { id: 105, name: "Software Engineering" },
  { id: 106, name: "Artificial Intelligence" },
  { id: 107, name: "Machine Learning" },
  { id: 108, name: "Web Development" }
];

export const sections = [
  { id: 201, name: "CSE-A" },
  { id: 202, name: "CSE-B" },
  { id: 203, name: "CSE-C" },
  { id: 204, name: "CSE-D" }
];

// Topics organized by course ID
export const topicsByCourse = {
  101: [ // Data Structures
    { id: 301, name: "Arrays" },
    { id: 302, name: "Linked List" },
    { id: 303, name: "Stacks" },
    { id: 304, name: "Queues" },
    { id: 305, name: "Trees" },
    { id: 306, name: "Graphs" },
    { id: 307, name: "Sorting" },
    { id: 308, name: "Searching" }
  ],
  102: [ // DBMS
    { id: 401, name: "ER Diagrams" },
    { id: 402, name: "Normalization" },
    { id: 403, name: "SQL Queries" },
    { id: 404, name: "Transactions" },
    { id: 405, name: "Indexing" },
    { id: 406, name: "Concurrency" }
  ],
  103: [ // Operating Systems
    { id: 501, name: "Process Management" },
    { id: 502, name: "Memory Management" },
    { id: 503, name: "File Systems" },
    { id: 504, name: "CPU Scheduling" },
    { id: 505, name: "Deadlocks" },
    { id: 506, name: "Synchronization" }
  ],
  104: [ // Computer Networks
    { id: 601, name: "OSI Model" },
    { id: 602, name: "TCP/IP" },
    { id: 603, name: "Routing" },
    { id: 604, name: "DNS" },
    { id: 605, name: "HTTP/HTTPS" },
    { id: 606, name: "Network Security" }
  ],
  105: [ // Software Engineering
    { id: 701, name: "SDLC" },
    { id: 702, name: "UML Diagrams" },
    { id: 703, name: "Requirements" },
    { id: 704, name: "Testing" },
    { id: 705, name: "Agile" },
    { id: 706, name: "Project Management" }
  ],
  106: [ // Artificial Intelligence
    { id: 801, name: "Search Algorithms" },
    { id: 802, name: "Neural Networks" },
    { id: 803, name: "NLP" },
    { id: 804, name: "Expert Systems" },
    { id: 805, name: "Game Theory" },
    { id: 806, name: "Planning" }
  ],
  107: [ // Machine Learning
    { id: 901, name: "Linear Regression" },
    { id: 902, name: "Classification" },
    { id: 903, name: "Clustering" },
    { id: 904, name: "Decision Trees" },
    { id: 905, name: "Random Forest" },
    { id: 906, name: "Deep Learning" }
  ],
  108: [ // Web Development
    { id: 1001, name: "HTML/CSS" },
    { id: 1002, name: "JavaScript" },
    { id: 1003, name: "React" },
    { id: 1004, name: "Node.js" },
    { id: 1005, name: "Databases" },
    { id: 1006, name: "REST API" }
  ]
};

export const topics = [
  // Data Structures (101)
  { id: 301, courseId: 101, name: "Arrays" },
  { id: 302, courseId: 101, name: "Linked List" },
  { id: 303, courseId: 101, name: "Stacks" },
  { id: 304, courseId: 101, name: "Queues" },
  { id: 305, courseId: 101, name: "Trees" },
  { id: 306, courseId: 101, name: "Graphs" },
  { id: 307, courseId: 101, name: "Sorting" },
  { id: 308, courseId: 101, name: "Searching" },
  // DBMS (102)
  { id: 401, courseId: 102, name: "ER Diagrams" },
  { id: 402, courseId: 102, name: "Normalization" },
  { id: 403, courseId: 102, name: "SQL Queries" },
  { id: 404, courseId: 102, name: "Transactions" },
  { id: 405, courseId: 102, name: "Indexing" },
  { id: 406, courseId: 102, name: "Concurrency" },
  // Operating Systems (103)
  { id: 501, courseId: 103, name: "Process Management" },
  { id: 502, courseId: 103, name: "Memory Management" },
  { id: 503, courseId: 103, name: "File Systems" },
  { id: 504, courseId: 103, name: "CPU Scheduling" },
  { id: 505, courseId: 103, name: "Deadlocks" },
  { id: 506, courseId: 103, name: "Synchronization" },
  // Computer Networks (104)
  { id: 601, courseId: 104, name: "OSI Model" },
  { id: 602, courseId: 104, name: "TCP/IP" },
  { id: 603, courseId: 104, name: "Routing" },
  { id: 604, courseId: 104, name: "DNS" },
  { id: 605, courseId: 104, name: "HTTP/HTTPS" },
  { id: 606, courseId: 104, name: "Network Security" },
  // Software Engineering (105)
  { id: 701, courseId: 105, name: "SDLC" },
  { id: 702, courseId: 105, name: "UML Diagrams" },
  { id: 703, courseId: 105, name: "Requirements" },
  { id: 704, courseId: 105, name: "Testing" },
  { id: 705, courseId: 105, name: "Agile" },
  { id: 706, courseId: 105, name: "Project Management" },
  // Artificial Intelligence (106)
  { id: 801, courseId: 106, name: "Search Algorithms" },
  { id: 802, courseId: 106, name: "Neural Networks" },
  { id: 803, courseId: 106, name: "NLP" },
  { id: 804, courseId: 106, name: "Expert Systems" },
  { id: 805, courseId: 106, name: "Game Theory" },
  { id: 806, courseId: 106, name: "Planning" },
  // Machine Learning (107)
  { id: 901, courseId: 107, name: "Linear Regression" },
  { id: 902, courseId: 107, name: "Classification" },
  { id: 903, courseId: 107, name: "Clustering" },
  { id: 904, courseId: 107, name: "Decision Trees" },
  { id: 905, courseId: 107, name: "Random Forest" },
  { id: 906, courseId: 107, name: "Deep Learning" },
  // Web Development (108)
  { id: 1001, courseId: 108, name: "HTML/CSS" },
  { id: 1002, courseId: 108, name: "JavaScript" },
  { id: 1003, courseId: 108, name: "React" },
  { id: 1004, courseId: 108, name: "Node.js" },
  { id: 1005, courseId: 108, name: "Databases" },
  { id: 1006, courseId: 108, name: "REST API" }
];

// Scheduled classes data - Exactly 8 entries
export const scheduledClasses = [
  {
    id: 1,
    date: "2024-03-15",
    time: "09:00 - 10:30",
    courseType: "Theory",
    course: "Data Structures",
    section: "CSE-A",
    topic: "Arrays",
    location: "Room 101",
    day: "Monday",
    courseId: 101,
    sectionId: 201,
    topicId: 301,
    startTime: "09:00",
    endTime: "10:30",
    status: "Scheduled",
    createdAt: "2024-03-10T08:00:00.000Z"
  },
  {
    id: 2,
    date: "2024-03-15",
    time: "11:00 - 12:30",
    courseType: "Theory",
    course: "Database Management Systems",
    section: "CSE-A",
    topic: "ER Diagrams",
    location: "Online",
    day: "Tuesday",
    courseId: 102,
    sectionId: 201,
    topicId: 401,
    startTime: "11:00",
    endTime: "12:30",
    status: "Scheduled",
    createdAt: "2024-03-10T08:00:00.000Z"
  },
  {
    id: 3,
    date: "2024-03-15",
    time: "14:00 - 16:00",
    courseType: "Practical",
    course: "Data Structures",
    section: "CSE-B",
    topic: "Linked List",
    location: "Lab A",
    day: "Tuesday",
    courseId: 101,
    sectionId: 202,
    topicId: 302,
    startTime: "14:00",
    endTime: "16:00",
    status: "Completed",
    createdAt: "2024-03-09T08:00:00.000Z"
  },
  {
    id: 4,
    date: "2024-03-16",
    time: "09:00 - 10:30",
    courseType: "Theory",
    course: "Operating Systems",
    section: "CSE-A",
    topic: "Process Management",
    location: "Room 205",
    day: "Wednesday",
    courseId: 103,
    sectionId: 201,
    topicId: 501,
    startTime: "09:00",
    endTime: "10:30",
    status: "Scheduled",
    createdAt: "2024-03-10T08:00:00.000Z"
  },
  {
    id: 5,
    date: "2024-03-16",
    time: "11:00 - 12:30",
    courseType: "Theory",
    course: "Computer Networks",
    section: "CSE-B",
    topic: "OSI Model",
    location: "Seminar Hall",
    day: "Thursday",
    courseId: 104,
    sectionId: 202,
    topicId: 601,
    startTime: "11:00",
    endTime: "12:30",
    status: "Scheduled",
    createdAt: "2024-03-10T08:00:00.000Z"
  },
  {
    id: 6,
    date: "2024-03-16",
    time: "14:00 - 15:30",
    courseType: "Practical",
    course: "Web Development",
    section: "CSE-C",
    topic: "React",
    location: "Lab B",
    day: "Friday",
    courseId: 108,
    sectionId: 203,
    topicId: 1003,
    startTime: "14:00",
    endTime: "15:30",
    status: "Scheduled",
    createdAt: "2024-03-10T08:00:00.000Z"
  },
  {
    id: 7,
    date: "2024-03-17",
    time: "09:00 - 10:30",
    courseType: "Theory",
    course: "Artificial Intelligence",
    section: "CSE-D",
    topic: "Search Algorithms",
    location: "Room 301",
    day: "Saturday",
    courseId: 106,
    sectionId: 204,
    topicId: 801,
    startTime: "09:00",
    endTime: "10:30",
    status: "Scheduled",
    createdAt: "2024-03-11T08:00:00.000Z"
  },
  {
    id: 8,
    date: "2024-03-17",
    time: "11:00 - 12:30",
    courseType: "Theory",
    course: "Machine Learning",
    section: "CSE-A",
    topic: "Linear Regression",
    location: "Conference Room",
    day: "Monday",
    courseId: 107,
    sectionId: 201,
    topicId: 901,
    startTime: "11:00",
    endTime: "12:30",
    status: "Scheduled",
    createdAt: "2024-03-11T08:00:00.000Z"
  },
];
