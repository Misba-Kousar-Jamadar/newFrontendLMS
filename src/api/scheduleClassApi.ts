// Using localStorage as mock storage since backend is not available
const STORAGE_KEY = "scheduled_classes";

export const scheduleClassApi = {
  saveSchedule: (data: any) => {
    return new Promise((resolve, reject) => {
      // Simulate API delay
      setTimeout(() => {
        try {
          // Get existing classes from localStorage
          const existingData = localStorage.getItem(STORAGE_KEY);
          const scheduledClasses = existingData ? JSON.parse(existingData) : [];
          
          // Create new class object
          const newClass = {
            id: Date.now(),
            ...data,
            createdAt: new Date().toISOString()
          };
          
          // Add new class to list
          scheduledClasses.push(newClass);
          
          // Save to localStorage
          localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduledClasses));
          
          resolve({ data: newClass, message: "Class scheduled successfully!" });
        } catch (error) {
          reject(new Error("Failed to save class to storage"));
        }
      }, 500); // Simulate 500ms network delay
    });
  },
  
  // Get all scheduled classes
  getAll: () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const existingData = localStorage.getItem(STORAGE_KEY);
        const scheduledClasses = existingData ? JSON.parse(existingData) : [];
        resolve({ data: scheduledClasses });
      }, 300);
    });
  },
  
  // Delete a scheduled class
  delete: (id: number) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const existingData = localStorage.getItem(STORAGE_KEY);
          let scheduledClasses = existingData ? JSON.parse(existingData) : [];
          
          scheduledClasses = scheduledClasses.filter((cls: any) => cls.id !== id);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduledClasses));
          
          resolve({ data: { success: true } });
        } catch (error) {
          reject(new Error("Failed to delete class"));
        }
      }, 300);
    });
  }
};
