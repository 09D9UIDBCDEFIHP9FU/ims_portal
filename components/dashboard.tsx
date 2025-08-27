"use client"

import { useState, useEffect } from "react"
import AdminSection from "./sections/admin-section"
import StudentSection from "./sections/student-section"
import TeacherSection from "./sections/teacher-section"
import ParentSection from "./sections/parent-section"
import NoticesSection from "./sections/notices-section"
import Header from "./header"
import Sidebar from "./sidebar"
import HomeSection from "./sections/home-section"


interface Student {
    id: string
    name: string
    email: string
    role: "admin" | "student" | "teacher" | "parent"
    course: string
    rollno: string
}

export interface TimetableEntry {
    id: string;
    time: string;
    class: string;
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    mondayTeacher: string;
    tuesdayTeacher: string;
    wednesdayTeacher: string;
    thursdayTeacher: string;
    fridayTeacher: string;
}
 
interface Teacher {
    id: string
    name: string
    email: string
    subject: string
}

interface AttendanceRecord {
    id: string
    studentId: string
    studentName: string
    date: string
    status: "present" | "absent" | "late" | "excused"
    subject?: string
    markedBy: string
}

interface Marks {
    studentId: string
    subject: string
    score: number
}

export interface Assignment {
    id: string
    title: string
    description: string
    deadline: string
    class: string
    assignedBy: string
}

interface Fees {
    studentId: string
    totalFees: number
    paidAmount: number
}

export interface Notice {
    id: string
    title: string
    content: string
    audience: string
    date: string
}

interface DashboardProps {
    user: Student
    onLogout: () => void
    globalTimetable: TimetableEntry[]
    setGlobalTimetable: (timetable: TimetableEntry[]) => void
    globalTeachers: Teacher[]
    setGlobalTeachers: (teachers: Teacher[]) => void
    globalAttendance: AttendanceRecord[]
    setGlobalAttendance: (attendance: AttendanceRecord[]) => void
    globalMarks: Marks[]
    setGlobalMarks: (marks: Marks[]) => void
    globalAssignments: Assignment[]
    setGlobalAssignments: (assignments: Assignment[]) => void
    setStudentUsers: React.Dispatch<React.SetStateAction<any>>;
    studentUsers: any;
    globalFees: Fees[]
    setGlobalFees: React.Dispatch<React.SetStateAction<Fees[]>>
}

export default function Dashboard({
    user,
    onLogout,
    globalTimetable,
    setGlobalTimetable,
    globalTeachers,
    setGlobalTeachers,
    globalAttendance,
    setGlobalAttendance,
    globalMarks,
    setGlobalMarks,
    globalAssignments,
    setGlobalAssignments,
    setStudentUsers,
    studentUsers,
    globalFees,
    setGlobalFees,
}: DashboardProps) {
    const getInitialSection = (role: string) => {
        switch (role) {
            case "admin":
                return "admin";
            case "teacher":
                return "teacher";
            case "student":
                return "student";
            case "parent":
                return "parent";
            default:
                return "home";
        }
    };

    const [currentSection, setCurrentSection] = useState(getInitialSection(user.role));
    
    const [assignments, setAssignments] = useState<Assignment[]>(() => {
        if (typeof window !== 'undefined') {
            const savedAssignments = localStorage.getItem("assignments");
            return savedAssignments ? JSON.parse(savedAssignments) : [];
        }
        return [];
    });

    const [notices, setNotices] = useState<Notice[]>(() => {
        if (typeof window !== 'undefined') {
            const savedNotices = localStorage.getItem("notices");
            return savedNotices ? JSON.parse(savedNotices) : [];
        }
        return [];
    });

    const [students, setStudents] = useState<Student[]>(() => {
        if (typeof window !== 'undefined') {
            const savedStudents = localStorage.getItem("students");
            return savedStudents ? JSON.parse(savedStudents) : [];
        }
        return [];
    })
    
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem("notices", JSON.stringify(notices));
        }
    }, [notices]);
    
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem("assignments", JSON.stringify(assignments));
        }
    }, [assignments]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem("students", JSON.stringify(students));
        }
    }, [students]);

    const hasAccessToSection = (section: string) => {
        switch (section) {
            case "admin":
                return user.role === "admin"
            case "teacher":
                return user.role === "teacher" || user.role === "admin"
            case "student":
                return user.role === "student" || user.role === "admin"
            case "parent":
                return user.role === "parent" || user.role === "admin"
            case "notices":
            case "home":
                return true
            default:
                return false
        }
    }

    const renderCurrentSection = () => {
        if (!hasAccessToSection(currentSection)) {
            return (
                <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
                        <p className="text-gray-600">You don't have permission to access this section.</p>
                        <button
                            onClick={() => setCurrentSection("home")}
                            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                        >
                            Go to Home
                        </button>
                    </div>
                </div>
            )
        }

        switch (currentSection) {
            case "home":
                return <HomeSection onNavigate={setCurrentSection} userRole={user.role} />
            case "admin":
                return (
                    <AdminSection
                        globalTimetable={globalTimetable}
                        setGlobalTimetable={setGlobalTimetable}
                        globalTeachers={globalTeachers}
                        setGlobalTeachers={setGlobalTeachers}
                        globalAttendance={globalAttendance}
                        setGlobalAttendance={setGlobalAttendance}
                        students={students}
                        setStudents={setStudents}
                        setStudentUsers={setStudentUsers}
                        studentUsers={studentUsers}
                        marks={globalMarks}
                        setMarks={setGlobalMarks}
                        fees={globalFees}
                        setFees={setGlobalFees}
                        assignments={assignments}
                        setAssignments={setAssignments}
                        notices={notices}
                        setNotices={setNotices}
                    />
                )
            case "student":
                return (
                    <StudentSection
                        globalTimetable={globalTimetable}
                        globalTeachers={globalTeachers}
                        globalAttendance={globalAttendance}
                        globalMarks={globalMarks}
                        globalAssignments={assignments}
                        user={user}
                        students={students}
                        globalFees={globalFees}
                        notices={notices}
                    />
                )
            case "teacher":
                return <TeacherSection
                    students={students}
                    setStudents={setStudents}
                    globalAttendance={globalAttendance}
                    setGlobalAttendance={setGlobalAttendance}
                    marks={globalMarks}
                    setMarks={setGlobalMarks}
                    notices={notices}
                    setNotices={setNotices}
                    globalAssignments={assignments}
                    setGlobalAssignments={setAssignments}
                    teachers={globalTeachers}
                    setTeachers={setGlobalTeachers}
                />
            case "parent":
                return <ParentSection 
                    user={user}
                    students={students}
                    globalAttendance={globalAttendance}
                    globalMarks={globalMarks}
                    globalFees={globalFees}
                    globalTimetable={globalTimetable}
                    notices={notices}
                />
            case "notices":
                return <NoticesSection notices={notices} setNotices={setNotices} />
            default:
                return <HomeSection onNavigate={setCurrentSection} userRole={user.role} />
        }
    }

    const getSectionTitle = () => {
        switch (currentSection) {
            case "home":
                return "Dashboard Overview"
            case "admin":
                return "Admin Panel"
            case "student":
                return "Student Area"
            case "teacher":
                return "Teacher Dashboard"
            case "parent":
                return "Parent Portal"
            case "notices":
                return "Notice Board"
            default:
                return "Dashboard Overview"
        }
    }

    return (
        <div className="flex h-screen bg-gray-100 font-sans antialiased">
            <Sidebar
                currentSection={currentSection}
                onNavigate={setCurrentSection}
                onLogout={onLogout}
                userRole={user.role}
                hasAccessToSection={hasAccessToSection}
            />

            <div className="flex-1 flex flex-col overflow-hidden">
                <Header title={getSectionTitle()} userName={user.name} userRole={user.role} />

                <main className="flex-1 overflow-y-auto bg-gray-100 p-8">{renderCurrentSection()}</main>
            </div>
        </div>
    )
}