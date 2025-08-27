"use client"

import React, { useState, useEffect, useMemo, useCallback } from "react"
import { User, Calendar, UserCheck, FileText, DollarSign, ClipboardList, X, ChevronRight, BookOpen, Search } from "lucide-react"

import AttendanceTracker from "../AttendanceTracker"
import {
  Student,
  Marks,
  Fees,
  Assignment,
  TimetableEntry,
  Teacher,
  AttendanceRecord,
} from "../dashboard"

interface StudentSectionProps {
  globalTimetable: TimetableEntry[]
  globalTeachers: Teacher[]
  globalAttendance: AttendanceRecord[]
  globalMarks: Marks[]
  globalAssignments: Assignment[]
  user: Student
  students: Student[]
  globalFees: Fees[] // Fees prop is now available
}

export default function StudentSection({
  globalTimetable,
  globalTeachers,
  globalAttendance,
  globalMarks,
  globalAssignments,
  user,
  students,
  globalFees, // Receiving the globalFees prop
}: StudentSectionProps) {
  const [activeSubSection, setActiveSubSection] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  
  const [fees, setFees] = useState<Fees | null>(null)
  const [selectedTimetableClass, setSelectedTimetableClass] = useState<string>("");

  const [marksSearchQuery, setMarksSearchQuery] = useState("");
  const [submittedMarksQuery, setSubmittedMarksQuery] = useState("");

  const [feeSearchQuery, setFeeSearchQuery] = useState("");
  const [submittedFeeQuery, setSubmittedFeeQuery] = useState("");
  const [foundFeeDetails, setFoundFeeDetails] = useState<Fees | null>(null);

  const availableClasses = useMemo(() => {
    // FIX: Add a check to ensure students is not undefined before calling .map()
    if (!students) {
      return [];
    }
    const classes = new Set(students.map(entry => entry.course));
    return Array.from(classes).sort();
  }, [students]);

  const filteredTimetable = useMemo(() => {
    if (!selectedTimetableClass) {
      return globalTimetable;
    }
    return globalTimetable.filter(entry => entry.class === selectedTimetableClass);
  }, [globalTimetable, selectedTimetableClass]);

  useEffect(() => {
    // A dummy fees data for the current user
    const userFees = {
      totalFees: 50000,
      paidAmount: 30000,
    };
    setFees(userFees);
  }, []);
  
  useEffect(() => {
    if (searchQuery) {
      const filtered = students.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollno.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredStudents(filtered);
    } else {
      setFilteredStudents([]);
    }
  }, [searchQuery, students]);

  const generateTimetable = () => {
    if (filteredTimetable.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">No timetable available. Please contact your administrator.</p>
        </div>
      )
    }

    return (
      <table className="min-w-full bg-white border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monday</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tuesday</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Wednesday
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thursday</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Friday</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredTimetable.map((entry) => (
            <tr key={entry.id}>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{entry.time}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{entry.monday || "-"}</div>
                {entry.mondayTeacher && <div className="text-xs text-blue-600 font-medium">{entry.mondayTeacher}</div>}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{entry.tuesday || "-"}</div>
                {entry.tuesdayTeacher && (
                  <div className="text-xs text-blue-600 font-medium">{entry.tuesdayTeacher}</div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{entry.wednesday || "-"}</div>
                {entry.wednesdayTeacher && (
                  <div className="text-xs text-blue-600 font-medium">{entry.wednesdayTeacher}</div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{entry.thursday || "-"}</div>
                {entry.thursdayTeacher && (
                  <div className="text-xs text-blue-600 font-medium">{entry.thursdayTeacher}</div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                <div>{entry.friday || "-"}</div>
                {entry.fridayTeacher && <div className="text-xs text-blue-600 font-medium">{entry.fridayTeacher}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  const studentCards = [
    {
      id: "profile",
      title: "My Profile",
      description: "Access your personal information, contact details, and academic records.",
      icon: User,
      color: "text-blue-800",
      iconColor: "text-blue-600",
    },
    {
      id: "timetable",
      title: "My Timetable",
      description: "View your class schedule for the current week or month.",
      icon: Calendar,
      color: "text-green-800",
      iconColor: "text-green-600",
    },
    {
      id: "teachers",
      title: "Our Teachers",
      description: "View information about all teachers and their subjects.",
      icon: BookOpen,
      color: "text-purple-800",
      iconColor: "text-purple-600",
    },
    {
      id: "attendance",
      title: "Attendance Records",
      description: "Track your daily and overall attendance percentages for all courses.",
      icon: UserCheck,
      color: "text-red-800",
      iconColor: "text-red-600",
    },
    {
      id: "marks",
      title: "Exam Results",
      description: "Access your examination scores, grades, and academic performance summaries.",
      icon: FileText,
      color: "text-yellow-800",
      iconColor: "text-yellow-600",
    },
    {
      id: "fees",
      title: "Fees & Payments",
      description: "Review your fee statements, payment history, and manage outstanding balances.",
      icon: DollarSign,
      color: "text-purple-800",
      iconColor: "text-purple-600",
    },
    {
      id: "assignments",
      title: "My Assignments",
      description: "View assigned homework, projects, and their submission deadlines.",
      icon: ClipboardList,
      color: "text-indigo-800",
      iconColor: "text-indigo-600",
    },
  ];

  const calculateAttendanceStats = useCallback((studentId: string, days?: number) => {
    const today = new Date();
    const records = globalAttendance.filter(record => record.studentId === studentId);
    
    const filteredRecords = days ? records.filter(record => {
        const recordDate = new Date(record.date);
        const diffInDays = Math.ceil((today.getTime() - recordDate.getTime()) / (1000 * 60 * 60 * 24));
        return diffInDays <= days;
    }) : records;

    const presentDays = filteredRecords.filter(record => record.status === "present").length;
    const absentDays = filteredRecords.filter(record => record.status === "absent").length;
    const excusedDays = filteredRecords.filter(record => record.status === "excused").length;
    const totalDays = presentDays + absentDays + excusedDays;

    const percentage = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : "0";

    return {
        present: presentDays,
        absent: absentDays,
        excused: excusedDays,
        percentage
    };
  }, [globalAttendance]);

  const userStats = useMemo(() => calculateAttendanceStats(user.id), [calculateAttendanceStats, user.id]);

  const getAttendanceForLast30Days = useCallback((studentId: string) => {
    const records = globalAttendance.filter(record => record.studentId === studentId);
    const sortedRecords = records.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const attendanceList = sortedRecords.map(record => ({
      date: record.date,
      status: record.status
    }));

    return attendanceList;
  }, [globalAttendance]);

  const handleMarksSearch = () => {
    setSubmittedMarksQuery(marksSearchQuery);
  };

  const handleFeeSearch = () => {
    const student = students.find(s => 
      s.name.toLowerCase() === feeSearchQuery.toLowerCase() ||
      s.rollno.toLowerCase() === feeSearchQuery.toLowerCase()
    );

    if (student) {
      const studentFees = globalFees.find(f => f.studentId === student.id);
      if (studentFees) {
        setFoundFeeDetails(studentFees);
      } else {
        setFoundFeeDetails(null);
      }
    } else {
      setFoundFeeDetails(null);
    }
    setSubmittedFeeQuery(feeSearchQuery);
  };

  const renderProfile = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <h4 className="text-xl font-semibold text-gray-800 mb-4">Your Student Profile</h4>
      {user ? (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 text-sm text-gray-900">{user.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{user.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Course</label>
              <p className="mt-1 text-sm text-gray-900">{user.course}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Roll Number</label>
              <p className="mt-1 text-sm text-gray-900">{user.rollno}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No student data to display.</p>
      )}
    </div>
  )

  const renderTimetable = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
          <h4 className="text-xl font-semibold text-gray-800">Your Class Schedule</h4>
          <select
            value={selectedTimetableClass}
            onChange={(e) => setSelectedTimetableClass(e.target.value)}
            className="p-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="">All Classes</option>
            {availableClasses.map(cls => (
                <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
      </div>
      <div className="overflow-x-auto">{generateTimetable()}</div>
    </div>
  )

  const renderTeachers = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <h4 className="text-xl font-semibold text-gray-800 mb-4">Our Faculty</h4>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {globalTeachers.length > 0 ? (
          globalTeachers.map((teacher) => (
            <div key={teacher.id} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="text-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="text-indigo-600" size={24} />
                </div>
                <h5 className="font-semibold text-gray-800 text-lg">{teacher.name}</h5>
                <p className="text-sm text-gray-600 mb-2">{teacher.subject}</p>
                <p className="text-xs text-gray-500">{teacher.email}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8">
            <p className="text-gray-500">No teachers information available.</p>
          </div>
        )}
      </div>
    </div>
  )

  const renderAttendance = () => {
    const studentToDisplay = selectedStudent || user;
    const stats = calculateAttendanceStats(studentToDisplay.id);
    const attendanceRecords = getAttendanceForLast30Days(studentToDisplay.id);

    return (
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-xl font-semibold text-gray-800">
            Attendance Records for {studentToDisplay.name}
          </h4>
          {selectedStudent && (
            <button
              onClick={() => setSelectedStudent(null)}
              className="text-indigo-600 hover:text-indigo-800 font-medium text-sm"
            >
              &larr; Back to My Report
            </button>
          )}
        </div>

        {!selectedStudent && (
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for other students by name or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            </div>
            {searchQuery && filteredStudents.length > 0 && (
              <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                {filteredStudents.map(student => (
                  <li
                    key={student.id}
                    onClick={() => {
                      setSelectedStudent(student);
                      setSearchQuery('');
                      setFilteredStudents([]);
                    }}
                    className="p-3 hover:bg-gray-100 cursor-pointer flex justify-between items-center"
                  >
                    <span>{student.name} ({student.rollno})</span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </li>
                ))}
              </ul>
            )}
            {searchQuery && filteredStudents.length === 0 && (
              <p className="mt-2 text-sm text-gray-500">No students found.</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
            <p className="text-green-800 font-semibold">Present</p>
            <p className="text-2xl font-bold text-green-700">{stats.present}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
            <p className="text-red-800 font-semibold">Absent</p>
            <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
            <p className="text-yellow-800 font-semibold">Excused</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.excused}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 text-center">
            <p className="text-indigo-800 font-semibold">Percentage</p>
            <p className="text-2xl font-bold text-indigo-700">{stats.percentage}%</p>
          </div>
        </div>

        <h5 className="text-lg font-semibold text-gray-700 mb-3">Last 30 Days Attendance</h5>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendanceRecords.length > 0 ? (
                attendanceRecords.map((record) => (
                  <tr key={record.date}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.date}</td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold ${
                      record.status === "present" ? 'text-green-600' :
                      record.status === "absent" ? 'text-red-600' :
                      'text-yellow-600'
                    }`}>
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={2} className="px-6 py-4 text-center text-gray-500">
                    No attendance records for the last 30 days.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderMarks = () => {
    const filteredMarks = globalMarks.filter(mark => {
      const student = students.find(s => s.id === mark.studentId);
      if (!student) return false;
      const lowerCaseQuery = submittedMarksQuery.toLowerCase();
      return (
        student.name.toLowerCase() === lowerCaseQuery ||
        student.rollno.toLowerCase() === lowerCaseQuery
      );
    });

    return (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Your Academic Performance</h4>
        
        <div className="mb-4 flex items-center space-x-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Enter your name or roll number..."
              value={marksSearchQuery}
              onChange={(e) => setMarksSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          </div>
          <button
            onClick={handleMarksSearch}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          >
            Show Result
          </button>
        </div>

        <div className="overflow-x-auto">
          {submittedMarksQuery ? (
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMarks.length > 0 ? (
                  filteredMarks.map((mark, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{mark.subject}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{mark.score}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {mark.score >= 90
                          ? "A+"
                          : mark.score >= 80
                          ? "A"
                          : mark.score >= 70
                          ? "B"
                          : mark.score >= 60
                          ? "C"
                          : "F"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-500">
                      No marks found for this query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <p className="text-center text-gray-500 p-4">Please enter your name or roll number to see your results.</p>
          )}
        </div>
      </div>
    )
  }

  const renderFees = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <h4 className="text-xl font-semibold text-gray-800 mb-4">Your Fee Details</h4>
      
      {/* Search bar for student's fee details */}
      <div className="mb-4 flex items-center space-x-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Enter your name or roll number..."
            value={feeSearchQuery}
            onChange={(e) => setFeeSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        </div>
        <button
          onClick={handleFeeSearch}
          className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Show Details
        </button>
      </div>

      {submittedFeeQuery && foundFeeDetails ? (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h5 className="text-md font-semibold text-gray-700 mb-2">Fee details for {feeSearchQuery}</h5>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <h5 className="text-lg font-semibold text-blue-600">Total Fees</h5>
              <p className="text-2xl font-bold text-blue-700">₹{foundFeeDetails.totalFees}</p>
            </div>
            <div className="text-center">
              <h5 className="text-lg font-semibold text-green-600">Paid Amount</h5>
              <p className="text-2xl font-bold text-green-700">₹{foundFeeDetails.paidAmount}</p>
            </div>
            <div className="text-center">
              <h5 className="text-lg font-semibold text-red-600">Balance</h5>
              <p className="text-2xl font-bold text-red-700">₹{foundFeeDetails.totalFees - foundFeeDetails.paidAmount}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="bg-gray-200 rounded-full h-4">
              <div
                className="bg-green-500 h-4 rounded-full"
                style={{ width: `${(foundFeeDetails.paidAmount / foundFeeDetails.totalFees) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Payment Progress: {((foundFeeDetails.paidAmount / foundFeeDetails.totalFees) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      ) : submittedFeeQuery && !foundFeeDetails ? (
          <p className="text-gray-500 text-sm">No fee details found for this student. Please check your input.</p>
      ) : (
        <p className="text-gray-500 text-sm">Please enter your name or roll number to see your fee details.</p>
      )}
    </div>
  )

  const renderAssignments = () => {
    const studentAssignments = globalAssignments.filter(
      (assignment) => !assignment.studentId || assignment.studentId === user.id,
    )

    return (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Assigned Tasks</h4>
        <div className="space-y-4">
          {studentAssignments.length > 0 ? (
            studentAssignments.map((assignment) => (
              <div key={assignment.id} className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-semibold text-gray-800">{assignment.title}</h5>
                    <p className="text-sm text-gray-600">Deadline: {assignment.deadline}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {assignment.studentId ? "Personal Assignment" : "Class Assignment"}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                    Pending
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No assignments available yet.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  const renderSubSection = () => {
    if (!activeSubSection) return null

    return (
      <div className="bg-white p-8 rounded-xl shadow-md mt-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-indigo-700">
            {studentCards.find((card) => card.id === activeSubSection)?.title}
          </h3>
          <button
            onClick={() => {
                setActiveSubSection(null);
                setSelectedStudent(null);
                setMarksSearchQuery("");
                setSubmittedMarksQuery("");
                setFeeSearchQuery("");
                setSubmittedFeeQuery("");
                setFoundFeeDetails(null);
            }}
            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
          >
            <X className="mr-1" size={20} />
            Back to Student Dashboard
          </button>
        </div>

        {activeSubSection === "profile" && renderProfile()}
        {activeSubSection === "timetable" && renderTimetable()}
        {activeSubSection === "teachers" && renderTeachers()}
        {activeSubSection === "attendance" && renderAttendance()}
        {activeSubSection === "marks" && renderMarks()}
        {activeSubSection === "fees" && renderFees()}
        {activeSubSection === "assignments" && renderAssignments()}
      </div>
    )
  }

  return (
    <section>
      <h2 className="text-3xl font-semibold text-indigo-700 mb-6 text-center">Student Dashboard</h2>

      {!activeSubSection && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {studentCards.map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.id}
                onClick={() => setActiveSubSection(card.id)}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-200 transition-transform transform hover:scale-105 hover:shadow-lg cursor-pointer"
              >
                <h3 className={`text-xl font-semibold ${card.color} mb-3 flex items-center`}>
                  <Icon className={`mr-2 ${card.iconColor}`} size={24} />
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm">{card.description}</p>
                <button
                  onClick={() => setActiveSubSection(card.id)}
                  className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
                >
                  View Details
                  <ChevronRight className="ml-1" size={16} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {renderSubSection()}
    </section>
  )
}