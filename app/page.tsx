// page.tsx
"use client";

import { useState, useEffect } from "react";
import AuthContainer from "@/components/auth-container";
import Dashboard from "@/components/dashboard";
import { User } from "@/components/dashboard";

// Define a special password for admin and parent roles
const ADMIN_PASSWORD = "admin123";

// Define a base set of mock users
const MOCK_BASE_USERS: User[] = [
  { id: "admin1", name: "Admin User", email: "admin@ims.com", role: "admin" },
  { id: "parent1", name: "Mr. Gupta", email: "parent@ims.com", role: "parent" },
];

// 🪄 Function to generate mock teacher users (classes 8 to 12)
const generateMockTeachers = () => {
  const teachers: User[] = [];
  for (let i = 8; i <= 12; i++) {
    teachers.push({
      id: `teacher${i}`,
      name: `Ms. Teacher ${i}`,
      email: `teacher${i}@ims.com`,
      role: "teacher",
      class: i.toString(),
      subject: `Subject ${i}` // Example subject
    });
  }
  return teachers;
};

// 🪄 Combine all mock users into a single list
const MOCK_ALL_USERS = [...MOCK_BASE_USERS, ...generateMockTeachers()];

// Your data interfaces
interface TimetableEntry {
  id: string;
  time: string;
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  mondayTeacher?: string;
  tuesdayTeacher?: string;
  wednesdayTeacher?: string;
  thursdayTeacher?: string;
  fridayTeacher?: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
  subject: string;
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  status: "present" | "absent" | "late" | "excused";
  subject?: string;
  markedBy: string;
}

interface Marks {
  studentId: string;
  subject: string;
  score: number;
}

interface Assignment {
  id: string;
  title: string;
  deadline: string;
  class: string;
  assignedBy: string;
}

interface Fees {
    studentId: string;
    totalFees: number;
    paidAmount: number;
}

export default function Page() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [globalTimetable, setGlobalTimetable] = useState<TimetableEntry[]>([]);
  const [globalTeachers, setGlobalTeachers] = useState<Teacher[]>([]);
  const [globalAttendance, setGlobalAttendance] = useState<AttendanceRecord[]>([]);
  const [globalMarks, setGlobalMarks] = useState<Marks[]>(() => {
    if (typeof window !== 'undefined') {
      const savedMarks = localStorage.getItem("globalMarks");
      return savedMarks ? JSON.parse(savedMarks) : [];
    }
    return [];
  });
  const [globalAssignments, setGlobalAssignments] = useState<Assignment[]>([]);
  const [globalFees, setGlobalFees] = useState<Fees[]>(() => {
    if (typeof window !== 'undefined') {
      const savedFees = localStorage.getItem("globalFees");
      return savedFees ? JSON.parse(savedFees) : [];
    }
    return [];
  });
  const [studentUsers, setStudentUsers] = useState<any>({});

  // Load user from localStorage on initial render
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
      const savedStudentUsers = localStorage.getItem("studentUsers");
      if (savedStudentUsers) {
        setStudentUsers(JSON.parse(savedStudentUsers));
      }
    }
  }, []);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('currentUser');
        setIsAuthenticated(false);
      }
    }
  }, [currentUser]);

  // Save other states to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem("studentUsers", JSON.stringify(studentUsers));
    }
  }, [studentUsers]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem("globalMarks", JSON.stringify(globalMarks));
    }
  }, [globalMarks]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem("globalFees", JSON.stringify(globalFees));
    }
  }, [globalFees]);


  // 🪄 Enhanced login function
  const handleLogin = async (email: string, password: string) => {
    // Check mock admin, teacher, and parent users
    const userFromMocks = MOCK_ALL_USERS.find((u) => u.email === email);
    if (userFromMocks) {
      // Check passwords based on role
      if (userFromMocks.role === 'admin' || userFromMocks.role === 'parent') {
        if (password === ADMIN_PASSWORD) {
          setCurrentUser(userFromMocks);
          return true;
        }
      } else if (userFromMocks.role === 'teacher') {
        // Teacher password format: teacher[class] (e.g., teacher8)
        const expectedPassword = `teacher${userFromMocks.class}`;
        if (password === expectedPassword) {
          setCurrentUser(userFromMocks);
          return true;
        }
      }
    }

    // Check mock student users (created by admin)
    const studentUser = studentUsers[email];
    if (studentUser && password === studentUser.password) {
      // The student user already has an ID, so we use it to create the object.
      const user: User = { 
        id: studentUser.id, 
        name: studentUser.name, 
        email: email, 
        role: "student",
        course: studentUser.course,
        rollno: studentUser.rollno
      };
      setCurrentUser(user);
      return true;
    }

    return false;
  };

  const handleSignup = async (username: string, email: string, password: string) => {
    // Check if user already exists
    const existingUser = MOCK_ALL_USERS.find(u => u.email === email);
    if (existingUser || studentUsers[email]) {
        alert("A user with this email already exists.");
        return false;
    }

    // Create a new mock student account with provided details
    const newStudentId = `student-${Date.now()}`;
    const newStudent = { 
        id: newStudentId, 
        name: username, 
        email: email, 
        role: "student", 
        password: password,
        course: "Unknown", // You can set this later via Admin panel
        rollno: `STU${Date.now()}` // Mock roll number
    };

    // Add the new student to the mock student database
    setStudentUsers((prev: any) => ({ ...prev, [email]: newStudent }));

    // Log in the new student automatically
    setCurrentUser({ ...newStudent, role: "student" });
    alert("Signup successful! You are now logged in.");
    return true;
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // 🪄 Corrected conditional rendering logic
  if (!currentUser) {
    return <AuthContainer onLogin={handleLogin} onSignup={handleSignup} />;
  }

  // Pass all necessary props to the Dashboard
  return (
    <Dashboard
      user={currentUser}
      onLogout={handleLogout}
      globalTimetable={globalTimetable}
      setGlobalTimetable={setGlobalTimetable}
      globalTeachers={globalTeachers}
      setGlobalTeachers={setGlobalTeachers}
      globalAttendance={globalAttendance}
      setGlobalAttendance={setGlobalAttendance}
      globalMarks={globalMarks}
      setGlobalMarks={setGlobalMarks}
      globalAssignments={globalAssignments}
      setGlobalAssignments={setGlobalAssignments}
      setStudentUsers={setStudentUsers}
      studentUsers={studentUsers}
      globalFees={globalFees}
      setGlobalFees={setGlobalFees}
      students={[]} // Placeholder
      setStudents={() => {}} // Placeholder
      notices={[]} // Placeholder
      setNotices={() => {}} // Placeholder
    />
  );
}