"use client";

import type React from "react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Users, BookOpen, UserCheck, Upload, Bell, X, ChevronRight, Edit, Trash2 } from "lucide-react";

import { Student, Marks, AttendanceRecord, Notice, Assignment } from "../dashboard";

interface TeacherSectionProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  globalAttendance: AttendanceRecord[];
  setGlobalAttendance: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  marks: Marks[];
  setMarks: React.Dispatch<React.SetStateAction<Marks[]>>;
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  teacherClass?: string;
  globalMarks: Marks[];
  setGlobalMarks: React.Dispatch<React.SetStateAction<Marks[]>>;
  globalAssignments: Assignment[];
  setGlobalAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  teachers: any[];
  setTeachers: any;
}

export default function TeacherSection({
  students,
  setStudents,
  globalAttendance,
  setGlobalAttendance,
  marks,
  setMarks,
  notices,
  setNotices,
  teacherClass, 
  globalMarks,
  setGlobalMarks,
  globalAssignments,
  setGlobalAssignments,
  teachers,
  setTeachers,
}: TeacherSectionProps) {
  const [activeSubSection, setActiveSubSection] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [tempAttendance, setTempAttendance] = useState<AttendanceRecord[]>([]);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedReportClass, setSelectedReportClass] = useState("");
  
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  // ⭐ NEW STATE for editing assignments
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  const availableClasses = useMemo(() => {
    const classes = new Set(students.map(s => s.course));
    return Array.from(classes).sort();
  }, [students]);

  useEffect(() => {
    if (globalAttendance) {
      const existingAttendance = globalAttendance.filter((record) => record.date === selectedDate);
      setTempAttendance(existingAttendance);
    }
  }, [selectedDate, globalAttendance]);

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const audience = formData.get("audience") as string;

    if (editingNotice) {
      setNotices(notices.map((n) => (n.id === editingNotice.id ? { ...n, title, content, audience } : n)));
      setEditingNotice(null);
    } else {
      const newNotice = {
        id: Date.now().toString(),
        title,
        content,
        audience,
        date: new Date().toISOString().split("T")[0],
      };
      setNotices([newNotice, ...notices]);
    }
    (e.target as HTMLFormElement).reset();
  };

  const handleEditNotice = (notice: Notice) => {
    setEditingNotice(notice);
  };

  const handleDeleteNotice = (id: string) => {
    if (window.confirm("Are you sure you want to delete this notice?")) {
      setNotices(notices.filter((notice) => notice.id !== id));
    }
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const studentData: Student = {
      id: editingStudent ? editingStudent.id : Date.now().toString(),
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      course: formData.get("course") as string,
      rollno: formData.get("rollno") as string,
    };

    if (editingStudent) {
      setStudents(students.map((s) => (s.id === editingStudent.id ? studentData : s)));
      setEditingStudent(null);
    } else {
      setStudents([...students, studentData]);
    }
    (e.target as HTMLFormElement).reset();
  };

  const deleteStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const addMarks = () => {
    const studentSelect = document.getElementById("gradebook-student-select") as HTMLSelectElement;
    const subjectInput = document.getElementById("gradebook-subject") as HTMLInputElement;
    const marksInput = document.getElementById("gradebook-marks") as HTMLInputElement;

    if (studentSelect?.value && subjectInput?.value && marksInput?.value) {
      const newMark = {
        studentId: studentSelect.value,
        subject: subjectInput.value,
        score: Number.parseInt(marksInput.value),
      };

      const existingMarkIndex = marks.findIndex(
        (m) => m.studentId === newMark.studentId && m.subject === newMark.subject,
      );
      if (existingMarkIndex >= 0) {
        const updatedMarks = [...marks];
        updatedMarks[existingMarkIndex] = newMark;
        setMarks(updatedMarks);
      } else {
        setMarks([...marks, newMark]);
      }

      subjectInput.value = "";
      marksInput.value = "";
    }
  };

  const processAttendanceData = useMemo(() => {
    const data: {
        [studentId: string]: {
          name: string;
          rollno: string;
          present: number;
          absent: number;
          excused: number;
          percentage: string;
        };
    } = {};

    students.forEach(student => {
        data[student.id] = {
            name: student.name,
            rollno: student.rollno,
            present: 0,
            absent: 0,
            excused: 0,
            percentage: "0.0%"
        };
    });

    globalAttendance.forEach(record => {
        if (data[record.studentId]) {
            if (record.status === "present") data[record.studentId].present++;
            else if (record.status === "absent") data[record.studentId].absent++;
            else if (record.status === "excused") data[record.studentId].excused++;
        }
    });

    for (const studentId in data) {
        const student = data[studentId];
        const totalDays = student.present + student.absent + student.excused;
        if (totalDays > 0) {
            student.percentage = ((student.present / totalDays) * 100).toFixed(1) + "%";
        }
    }

    const classFilteredStudents = selectedReportClass
        ? students.filter(student => student.course === selectedReportClass)
        : students;

    const filteredReportData = classFilteredStudents.map(student => data[student.id]);
    
    return filteredReportData;

  }, [students, globalAttendance, selectedReportClass]);

  const handleMarkAttendance = (studentId: string, status: "present" | "absent" | "excused") => {
    const newRecord = {
      id: `${studentId}-${selectedDate}`,
      studentId,
      studentName: students.find((s) => s.id === studentId)?.name || "",
      date: selectedDate,
      status,
      markedBy: "Teacher",
    };

    setTempAttendance((prev) => {
      const filtered = prev.filter((record) => record.id !== newRecord.id);
      return [...filtered, newRecord];
    });
  };

  const handleSaveAttendance = () => {
    const updatedGlobalAttendance = globalAttendance.filter((record) => record.date !== selectedDate);
    setGlobalAttendance([...updatedGlobalAttendance, ...tempAttendance]);
    alert("Attendance saved successfully!");
  };
  
  // ⭐ UPDATED Assignment logic to handle both adding and editing
  const handleAssignmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const deadline = formData.get("deadline") as string;
    const assignedClass = formData.get("class") as string;

    if (title && description && deadline && assignedClass) {
        const assignmentData = {
            id: editingAssignment?.id || Date.now().toString(),
            title,
            description,
            deadline,
            class: assignedClass,
            assignedBy: "Teacher"
        };

        if (editingAssignment) {
            globalAssignments(globalAssignments.map(a => a.id === editingAssignment.id ? assignmentData : a));
            setEditingAssignment(null);
        } else {
            setGlobalAssignments([...globalAssignments, assignmentData]);
        }
        (e.target as HTMLFormElement).reset();
    } else {
        alert("Please fill in all assignment details.");
    }
  };
  
  // ⭐ Function to handle editing an assignment
  const handleEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
  };
  
  // ⭐ Function to handle deleting an assignment
  const handleDeleteAssignment = (id: string) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
        setGlobalAssignments(globalAssignments.filter(a => a.id !== id));
    }
  };

  const teacherCards = [
    {
      id: "students",
      title: "Student Management",
      description: "Add, view, and manage student profiles and their details.",
      icon: Users,
      color: "text-cyan-800",
      iconColor: "text-cyan-600",
    },
    {
      id: "attendance",
      title: "Attendance Management",
      description: "Record and manage attendance for your students and classes.",
      icon: UserCheck,
      color: "text-green-800",
      iconColor: "text-green-600",
    },
    {
      id: "assignments",
      title: "Assignments Upload",
      description: "Upload new assignments and manage existing ones for your courses.",
      icon: Upload,
      color: "text-purple-800",
      iconColor: "text-purple-600",
    },
    {
      id: "notices",
      title: "Notices & Announcements",
      description: "Post and manage announcements for your students.",
      icon: Bell,
      color: "text-orange-800",
      iconColor: "text-orange-600",
    },
  ];

  const renderSubSection = () => {
    if (!activeSubSection) return null;

    const renderStudentManagement = () => (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">
            {editingStudent ? "Edit Student" : "Add New Student"}
          </h4>
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Student Name</label>
              <input
                type="text"
                name="name"
                defaultValue={editingStudent?.name}
                placeholder="Enter student name"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Email ID</label>
              <input
                type="email"
                name="email"
                defaultValue={editingStudent?.email}
                placeholder="Enter email ID"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Roll Number</label>
              <input
                type="text"
                name="rollno"
                defaultValue={editingStudent?.rollno}
                placeholder="Enter roll number"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Course</label>
              <input
                type="text"
                name="course"
                defaultValue={editingStudent?.course}
                placeholder="Enter course name"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              {editingStudent ? "Update Student" : "Add Student"}
            </button>
            {editingStudent && (
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="w-full bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">Current Students</h4>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            {students.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {students.map((student) => (
                  <li key={student.id} className="py-3 flex justify-between items-center">
                    <div>
                      <h5 className="font-semibold text-gray-800">{student.name}</h5>
                      <p className="text-sm text-gray-600">{student.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingStudent(student)}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteStudent(student.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No students have been added yet.</p>
            )}
          </div>
        </div>
      </div>
    );

    const renderAttendance = () => (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          Daily Attendance Management
        </h4>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-8">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <h5 className="text-lg font-semibold text-gray-800">
              Mark Attendance for{" "}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="p-1 border rounded-md"
              />
            </h5>
          </div>
          <div className="p-6">
            {students.length > 0 ? (
              students.map((student) => {
                const currentAttendance = tempAttendance.find((record) => record.studentId === student.id);
                return (
                  <div key={student.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <div>
                      <h6 className="font-medium text-gray-900">{student.name}</h6>
                      <p className="text-sm text-gray-500">Roll No: {student.rollno}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMarkAttendance(student.id, "present")}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          currentAttendance?.status === "present"
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-green-100"
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() => handleMarkAttendance(student.id, "absent")}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          currentAttendance?.status === "absent"
                            ? "bg-red-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-red-100"
                        }`}
                      >
                        Absent
                      </button>
                      <button
                        onClick={() => handleMarkAttendance(student.id, "excused")}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          currentAttendance?.status === "excused"
                            ? "bg-yellow-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-yellow-100"
                        }`}
                      >
                        Excused
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500">
                No students added yet. Add students from 'Student Management' to mark attendance.
              </p>
            )}
          </div>
          <div className="p-6 border-t">
            <button
              onClick={handleSaveAttendance}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-medium hover:bg-indigo-700 transition-colors"
            >
              Save Attendance
            </button>
          </div>
        </div>

        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          Comprehensive Attendance Report
        </h4>
        <div className="bg-white p-6 rounded-lg shadow-md overflow-hidden">
          <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-1">
                  Filter by Class:
              </label>
              <select
                  value={selectedReportClass}
                  onChange={(e) => setSelectedReportClass(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              >
                  <option value="">All Classes</option>
                  {availableClasses.map(cls => (
                      <option key={cls} value={cls}>{cls}</option>
                  ))}
              </select>
          </div>
          <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roll No.</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Present</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Absent</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Excused</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage</th>
                      </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                      {processAttendanceData.length > 0 ? (
                          processAttendanceData.map((studentData, index) => (
                              <tr key={studentData.rollno}>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{studentData.name}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{studentData.rollno}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-semibold">{studentData.present}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-semibold">{studentData.absent}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600 font-semibold">{studentData.excused}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                          parseFloat(studentData.percentage) >= 75 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                      }`}>
                                          {studentData.percentage}
                                      </span>
                                  </td>
                              </tr>
                          ))
                      ) : (
                          <tr>
                              <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                                  No attendance data to display for the selected class.
                              </td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>
        </div>
      </div>
    );

    const renderAssignments = () => (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          {editingAssignment ? "Edit Assignment" : "Add New Assignment"}
        </h4>
        <form onSubmit={handleAssignmentSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              name="title"
              placeholder="Assignment Title"
              defaultValue={editingAssignment?.title || ""}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Description</label>
            <textarea
              name="description"
              placeholder="Assignment Description"
              defaultValue={editingAssignment?.description || ""}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Class</label>
              <select
                name="class"
                defaultValue={editingAssignment?.class || ""}
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              >
                <option value="">Select Class</option>
                {availableClasses.map((cls) => (
                  <option key={cls} value={cls}>{cls}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-1">Deadline</label>
              <input
                type="date"
                name="deadline"
                defaultValue={editingAssignment?.deadline || ""}
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            {editingAssignment ? "Update Assignment" : "Add Assignment"}
          </button>
          {editingAssignment && (
            <button
              type="button"
              onClick={() => setEditingAssignment(null)}
              className="w-full mt-2 bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          )}
        </form>

        <div>
          <h5 className="text-lg font-semibold text-gray-700 mb-3">Current Assignments</h5>
          <div className="space-y-3">
            {globalAssignments.length > 0 ? (
              globalAssignments.map((assignment) => (
                <div key={assignment.id} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h6 className="font-semibold text-gray-800">{assignment.title}</h6>
                      <p className="text-sm text-gray-600 mt-1">{assignment.description}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Class: {assignment.class} • Deadline: {assignment.deadline} • By: {assignment.assignedBy}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button onClick={() => handleEditAssignment(assignment)} className="text-blue-600 hover:text-blue-800" aria-label="Edit Assignment">
                          <Edit size={16} />
                      </button>
                      <button onClick={() => handleDeleteAssignment(assignment.id)} className="text-red-600 hover:text-red-800" aria-label="Delete Assignment">
                          <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No assignments posted yet.</p>
            )}
          </div>
        </div>
      </div>
    );
    
    const renderNotices = () => (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          {editingNotice ? "Edit Notice" : "Post New Notice"}
        </h4>
        <form onSubmit={handleNoticeSubmit} className="space-y-4 mb-6">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              name="title"
              placeholder="Enter notice title"
              defaultValue={editingNotice?.title || ""}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Content</label>
            <textarea
              name="content"
              placeholder="Enter notice content"
              rows={4}
              defaultValue={editingNotice?.content || ""}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Audience</label>
            <select
              name="audience"
              defaultValue={editingNotice?.audience || "all"}
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All (Students, Teachers, Parents)</option>
              <option value="students">Students</option>
              <option value="teachers">Teachers</option>
              <option value="parents">Parents</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            {editingNotice ? "Update Notice" : "Post Notice"}
          </button>
          {editingNotice && (
            <button
              type="button"
              onClick={() => setEditingNotice(null)}
              className="w-full mt-2 bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          )}
        </form>

        <div>
          <h5 className="text-lg font-semibold text-gray-700 mb-3">Recent Notices</h5>
          <div className="space-y-3">
            {notices.length > 0 ? (
              notices.map((notice) => (
                <div key={notice.id} className="bg-white p-4 rounded-lg border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h6 className="font-semibold text-gray-800">{notice.title}</h6>
                      <p className="text-sm text-gray-600 mt-1">{notice.content}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Audience: {notice.audience} • Date: {notice.date}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditNotice(notice)}
                        className="text-blue-600 hover:text-blue-800"
                        aria-label="Edit Notice"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteNotice(notice.id)}
                        className="text-red-600 hover:text-red-800"
                        aria-label="Delete Notice"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No notices posted yet.</p>
            )}
          </div>
        </div>
      </div>
    );
    
    return (
      <div className="bg-white p-8 rounded-xl shadow-md mt-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-indigo-700">
            {teacherCards.find((card) => card.id === activeSubSection)?.title}
          </h3>
          <button
            onClick={() => setActiveSubSection(null)}
            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
          >
            <X className="mr-1" size={20} />
            Back to Teacher Dashboard
          </button>
        </div>

        {activeSubSection === "students" && renderStudentManagement()}
        {activeSubSection === "attendance" && renderAttendance()}
        {activeSubSection === "assignments" && renderAssignments()}
        {activeSubSection === "notices" && renderNotices()}
      </div>
    );
  };

  const user = { role: "teacher", id: "1", name: "Teacher A" };
  const availableTeachers = useMemo(() => {
    const teachersList = new Set(teachers.map(t => t.name));
    return Array.from(teachersList).sort();
  }, [teachers]);


  return (
    <section>
      <h2 className="text-3xl font-semibold text-indigo-700 mb-6 text-center">
        Teacher Dashboard
      </h2>

      {!activeSubSection && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teacherCards.map((card) => {
            const Icon = card.icon;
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
                <button className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center">
                  {card.id === "students"
                    ? "Manage Students"
                    : card.id === "gradebook"
                    ? "Manage Grades"
                    : card.id === "assignments"
                    ? "Manage Assignments"
                    : card.id === "notices"
                    ? "Create Notice"
                    : "Manage Attendance"}
                  <ChevronRight className="ml-1" size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {renderSubSection()}
    </section>
  );
}