"use client";

import type React from "react";
import { useState, useEffect, useMemo } from "react";
import {
  Users,
  BookOpen,
  Calendar,
  UserCheck,
  FileText,
  DollarSign,
  ClipboardList,
  BarChart3,
  X,
  ChevronRight,
  Upload,
  Bell,
  Edit,
  Trash2,
} from "lucide-react";

import AttendanceTracker from "../AttendanceTracker";
import {
  Student,
  Teacher,
  Assignment,
  Marks,
  Fees,
  AttendanceRecord,
  TimetableEntry,
  Notice,
} from "../dashboard";

// ------------------------------------------
// ADMIN SECTION COMPONENT
// ------------------------------------------
interface AdminSectionProps {
  globalTimetable: TimetableEntry[];
  setGlobalTimetable: (timetable: TimetableEntry[]) => void;
  globalTeachers: Teacher[];
  setGlobalTeachers: (teachers: Teacher[]) => void;
  globalAttendance: AttendanceRecord[];
  setGlobalAttendance: (attendance: AttendanceRecord[]) => void;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  assignments: Assignment[];
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  marks: Marks[];
  setMarks: React.Dispatch<React.SetStateAction<Marks[]>>;
  fees: Fees[];
  setFees: React.Dispatch<React.SetStateAction<Fees[]>>;
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  setStudentUsers: React.Dispatch<React.SetStateAction<any>>;
  studentUsers: any;
}

export default function AdminSection({
  globalTimetable,
  setGlobalTimetable,
  globalTeachers,
  setGlobalTeachers,
  globalAttendance,
  setGlobalAttendance,
  students,
  setStudents,
  assignments,
  setAssignments,
  marks,
  setMarks,
  fees,
  setFees,
  notices,
  setNotices,
  setStudentUsers,
  studentUsers,
}: AdminSectionProps) {
  const [activeSubSection, setActiveSubSection] = useState<string | null>(null);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editingTimetable, setEditingTimetable] = useState<TimetableEntry | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [tempAttendance, setTempAttendance] = useState<AttendanceRecord[]>([]);
  const [editingStudentCredentials, setEditingStudentCredentials] =
    useState<Student | null>(null);
  const [newPassword, setNewPassword] = useState<string>("");
  const [selectedTimetableClass, setSelectedTimetableClass] = useState<string>("");
  const [selectedMarksStudentId, setSelectedMarksStudentId] = useState<string>("");
  
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);
  // ⭐ NEW STATE for editing assignments
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);

  const [selectedReportClass, setSelectedReportClass] = useState("");

  const availableClasses = useMemo(() => {
    const classes = new Set(students?.map(s => s.course));
    return Array.from(classes).sort();
  }, [students]);

  const filteredTimetable = useMemo(() => {
    if (!selectedTimetableClass) {
      return globalTimetable;
    }
    return globalTimetable?.filter(entry => entry.class === selectedTimetableClass);
  }, [globalTimetable, selectedTimetableClass]);


  useEffect(() => {
    const existingAttendance = globalAttendance?.filter(
      (record) => record.date === selectedDate
    );
    setTempAttendance(existingAttendance);
  }, [selectedDate, globalAttendance]);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const email = formData.get("email") as string;

    const emailExists = students.some(
      (s) => s.email === email && s.id !== editingStudent?.id
    );
    if (emailExists) {
      alert(
        "Error: A student with this email already exists. Please use a unique email."
      );
      return;
    }

    const studentData = {
      id: editingStudent?.id || Date.now().toString(),
      name: formData.get("name") as string,
      email: email,
      role: "student" as "student",
      course: formData.get("course") as string,
      rollno: formData.get("rollno") as string,
    };

    if (editingStudent) {
      setStudents(
        students?.map((s) => (s.id === editingStudent.id ? studentData : s))
      );
      setEditingStudent(null);
    } else {
      setStudents([...students, studentData]);
    }
    (e.target as HTMLFormElement).reset();
  };

  const deleteStudent = (id: string) => {
    setStudents(students?.filter((s) => s.id !== id));
    setMarks(marks?.filter((m) => m.studentId !== id));
    setFees(fees?.filter((f) => f.studentId !== id));
    setStudentUsers((prev: any) => {
      const studentToDelete = students.find((s) => s.id === id);
      if (studentToDelete) {
        const newUsers = { ...prev };
        delete newUsers[studentToDelete.email];
        return newUsers;
      }
      return prev;
    });
  };

  const handleTeacherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const teacherData = {
      id: editingTeacher?.id || Date.now().toString(),
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      subject: formData.get("subject") as string,
    };

    if (editingTeacher) {
      setGlobalTeachers(
        globalTeachers?.map((t) => (t.id === editingTeacher.id ? teacherData : t))
      );
      setEditingTeacher(null);
    } else {
      setGlobalTeachers([...globalTeachers, teacherData]);
    }
    (e.target as HTMLFormElement).reset();
  };

  const deleteTeacher = (id: string) => {
    setGlobalTeachers(globalTeachers?.filter((t) => t.id !== id));
  };

  const addUpdateMarks = () => {
    const subjectInput = document.getElementById(
      "admin-marks-subject"
    ) as HTMLInputElement;
    const marksInput = document.getElementById(
      "admin-marks-score"
    ) as HTMLInputElement;

    const subject = subjectInput?.value;
    const score = Number.parseInt(marksInput?.value || "0");
    const studentId = selectedMarksStudentId;

    if (subject && studentId) {
      const existingMarkIndex = marks?.findIndex(
        (m) => m.studentId === studentId && m.subject === subject
      );
      if (existingMarkIndex !== undefined && existingMarkIndex >= 0) {
        const updatedMarks = [...(marks || [])];
        updatedMarks[existingMarkIndex] = { studentId, subject, score };
        setMarks(updatedMarks);
      } else {
        setMarks([...(marks || []), { studentId, subject, score }]);
      }
      if (subjectInput) subjectInput.value = "";
      if (marksInput) marksInput.value = "";
    } else {
      alert("Please select a student and enter a subject.");
    }
  };

  const addFeePayment = () => {
    const amountInput = document.getElementById(
      "admin-fees-amount"
    ) as HTMLInputElement;
    const studentSelect = document.getElementById(
      "admin-fees-student-select"
    ) as HTMLSelectElement;

    const amount = Number.parseInt(amountInput?.value || "0");
    const studentId = studentSelect?.value;

    if (amount && studentId) {
      const existingFeeIndex = fees?.findIndex(
        (f) => f.studentId === studentId
      );
      if (existingFeeIndex !== undefined && existingFeeIndex >= 0) {
        const updatedFees = [...(fees || [])];
        updatedFees[existingFeeIndex].paidAmount += amount;
        setFees(updatedFees);
      } else {
        setFees([
          ...(fees || []),
          { studentId, totalFees: amount, paidAmount: amount },
        ]);
      }
      if (amountInput) amountInput.value = "";
      if (studentSelect) studentSelect.value = "";
    } else {
      alert("Please select a student and enter an amount.");
    }
  };

  const updateTotalFees = () => {
    const amountInput = document.getElementById(
      "admin-fees-amount"
    ) as HTMLInputElement;
    const studentSelect = document.getElementById(
      "admin-fees-student-select"
    ) as HTMLSelectElement;

    const amount = Number.parseInt(amountInput?.value || "0");
    const studentId = studentSelect?.value;

    if (amount && studentId) {
      const existingFeeIndex = fees?.findIndex(
        (f) => f.studentId === studentId
      );
      if (existingFeeIndex !== undefined && existingFeeIndex >= 0) {
        const updatedFees = [...(fees || [])];
        updatedFees[existingFeeIndex].totalFees = amount;
        setFees(updatedFees);
      } else {
        setFees([...(fees || []), { studentId, totalFees: amount, paidAmount: 0 }]);
      }
      if (amountInput) amountInput.value = "";
    } else {
      alert("Please select a student and enter an amount.");
    }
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
            assignedBy: "Admin"
        };

        if (editingAssignment) {
            setAssignments(assignments?.map(a => a.id === editingAssignment.id ? assignmentData : a));
            setEditingAssignment(null);
        } else {
            setAssignments([...assignments, assignmentData]);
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
        setAssignments(assignments?.filter(a => a.id !== id));
    }
  };

  const handleTimetableSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const timetableData = {
      id: editingTimetable?.id || Date.now().toString(),
      time: formData.get("time") as string,
      class: formData.get("class") as string,
      monday: formData.get("monday") as string,
      tuesday: formData.get("tuesday") as string,
      wednesday: formData.get("wednesday") as string,
      thursday: formData.get("thursday") as string,
      friday: formData.get("friday") as string,
      mondayTeacher: formData.get("mondayTeacher") as string,
      tuesdayTeacher: formData.get("tuesdayTeacher") as string,
      wednesdayTeacher: formData.get("wednesdayTeacher") as string,
      thursdayTeacher: formData.get("thursdayTeacher") as string,
      fridayTeacher: formData.get("fridayTeacher") as string,
    };

    if (editingTimetable) {
      setGlobalTimetable(
        globalTimetable?.map((t) =>
          t.id === editingTimetable.id ? timetableData : t
        )
      );
      setEditingTimetable(null);
    } else {
      setGlobalTimetable([...(globalTimetable || []), timetableData]);
    }
    (e.target as HTMLFormElement).reset();
  };

  const deleteTimetableEntry = (id: string) => {
    setGlobalTimetable(globalTimetable?.filter((entry) => entry.id !== id));
  };

  const handleMarkAttendance = (
    studentId: string,
    status: "present" | "absent" | "excused"
  ) => {
    const newRecord = {
      id: `${studentId}-${selectedDate}`,
      studentId,
      studentName: students.find((s) => s.id === studentId)?.name || "",
      date: selectedDate,
      status,
      markedBy: "Admin",
    };

    setTempAttendance((prev) => {
      const filtered = prev?.filter((record) => record.id !== newRecord.id);
      return [...filtered, newRecord];
    });
  };

  const handleSaveAttendance = () => {
    const updatedGlobalAttendance = globalAttendance?.filter(
      (record) => record.date !== selectedDate
    );
    setGlobalAttendance([...updatedGlobalAttendance, ...tempAttendance]);
    alert("Attendance saved successfully!");
  };

  const reportData = useMemo(() => {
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

    students?.forEach(student => {
        data[student.id] = {
            name: student.name,
            rollno: student.rollno,
            present: 0,
            absent: 0,
            excused: 0,
            percentage: "0.0%"
        };
    });

    globalAttendance?.forEach(record => {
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
        ? students?.filter(student => student.course === selectedReportClass)
        : students;

    const filteredReportData = classFilteredStudents?.map(student => data[student.id]);

    return filteredReportData;

  }, [students, globalAttendance, selectedReportClass]);

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const audience = formData.get("audience") as string;

    if (editingNotice) {
      setNotices(notices?.map((n) => (n.id === editingNotice.id ? { ...n, title, content, audience } : n)));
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
      setNotices(notices?.filter((notice) => notice.id !== id));
    }
  };

  const renderAttendanceManagement = () => (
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
          {students?.length > 0 ? (
            students?.map((student) => {
              const currentAttendance = tempAttendance.find(
                (record) => record.studentId === student.id
              );
              return (
                <div
                  key={student.id}
                  className="flex items-center justify-between py-2 border-b last:border-b-0"
                >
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
              No students added yet. Add students from 'Student Management' to mark
              attendance.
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
        Class Attendance Report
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
                {availableClasses?.map(cls => (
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
                    {reportData?.length > 0 ? (
                        reportData?.map((studentData, index) => (
                            <tr key={index}>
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
          {notices?.length > 0 ? (
            notices?.map((notice) => (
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

  const handleGenerateCredentials = (student: Student) => {
    const existingPassword = studentUsers?.[student.email]?.password;
    const password =
      existingPassword || Math.random().toString(36).substring(2, 10);

    setStudentUsers((prev: any) => ({
      ...prev,
      [student.email]: {
        password: password,
        role: "student",
        name: student.name,
      },
    }));
    alert(
      `Credentials generated for ${student.name}.\nEmail: ${student.email}\nPassword: ${password}`
    );
  };

  const renderStudentManagement = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          {editingStudent ? "Edit Student" : "Add New Student"}
        </h4>
        <form onSubmit={handleStudentSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Student Name
            </label>
            <input
              type="text"
              name="name"
              defaultValue={editingStudent?.name}
              placeholder="Enter student name"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Email ID
            </label>
            <input
              type="email"
              name="email"
              defaultValue={editingStudent?.email}
              placeholder="Enter email ID"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Course
            </label>
            <input
              type="text"
              name="course"
              defaultValue={editingStudent?.course}
              placeholder="Enter course name"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Roll Number
            </label>
            <input
              type="text"
              name="rollno"
              defaultValue={editingStudent?.rollno}
              placeholder="Enter roll number"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors duration-300 shadow-md"
          >
            {editingStudent ? "Update Student" : "Add Student"}
          </button>
          {editingStudent && (
            <button
              type="button"
              onClick={() => setEditingStudent(null)}
              className="w-full bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors duration-300"
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          Generate Student Login
        </h4>
        <p className="text-gray-600 mb-4">
          Select a student to generate a login email and password for them.
        </p>
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Select Student:
            </label>
            <select
              id="student-select"
              className="w-full px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="">-- Select a Student --</option>
              {students?.map((student) => (
                <option key={student.id} value={student.email}>
                  {student.name} ({student.email})
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => {
              const selectedEmail = (
                document.getElementById("student-select") as HTMLSelectElement
              ).value;
              const selectedStudent = students.find((s) => s.email === selectedEmail);
              if (selectedStudent) {
                handleGenerateCredentials(selectedStudent);
              } else {
                alert("Please select a student.");
              }
            }}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-green-700 transition-colors duration-300 shadow-md"
          >
            Generate & Save Credentials
          </button>
        </div>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg shadow-sm col-span-1 md:col-span-2">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Current Students</h4>
        <div className="space-y-3">
          {students?.length === 0 ? (
            <p className="text-gray-500 text-sm">No students added yet.</p>
          ) : (
            students?.map((student) => (
              <div
                key={student.id}
                className="bg-white p-4 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-semibold text-gray-800">{student.name}</h5>
                    <p className="text-sm text-gray-600">Email: {student.email}</p>
                    <p className="text-sm text-gray-600">Course: {student.course}</p>
                    <p className="text-sm text-gray-600">Roll No: {student.rollno}</p>
                    {studentUsers?.[student.email]?.password && (
                      <p className="text-sm text-gray-600 mt-1">
                        Saved Password:{" "}
                        <span className="font-mono text-blue-600">
                          {studentUsers[student.email].password}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    {studentUsers?.[student.email] && (
                      <button
                        onClick={() => setEditingStudentCredentials(student)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Edit Credentials
                      </button>
                    )}
                    <button
                      onClick={() => setEditingStudent(student)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                        Edit Student
                    </button>
                    <button
                      onClick={() => deleteStudent(student.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                        Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  const renderTeacherManagement = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
        </h4>
        <form onSubmit={handleTeacherSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Teacher Name
            </label>
            <input
              type="text"
              name="name"
              defaultValue={editingTeacher?.name}
              placeholder="Enter teacher name"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Email ID
            </label>
            <input
              type="email"
              name="email"
              defaultValue={editingTeacher?.email}
              placeholder="Enter email ID"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Subject
            </label>
            <input
              type="text"
              name="subject"
              defaultValue={editingTeacher?.subject}
              placeholder="Enter subject taught"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors duration-300 shadow-md"
          >
            {editingTeacher ? "Update Teacher" : "Add Teacher"}
          </button>
          {editingTeacher && (
            <button
              type="button"
              onClick={() => setEditingTeacher(null)}
              className="w-full bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors duration-300"
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Current Teachers</h4>
        <div className="space-y-3">
          {globalTeachers?.length === 0 ? (
            <p className="text-gray-500 text-sm">No teachers added yet.</p>
          ) : (
            globalTeachers?.map((teacher) => (
              <div
                key={teacher.id}
                className="bg-white p-4 rounded-lg border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h5 className="font-semibold text-gray-800">{teacher.name}</h5>
                    <p className="text-sm text-gray-600">{teacher.email}</p>
                    <p className="text-sm text-gray-600">Subject: {teacher.subject}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setEditingTeacher(teacher)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                        Edit
                    </button>
                    <button
                      onClick={() => deleteTeacher(teacher.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                        Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  const renderTimetableManagement = () => (
    <div className="grid grid-cols-1 gap-8">
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          {editingTimetable ? "Edit Timetable Entry" : "Add New Timetable Entry"}
        </h4>
        <form onSubmit={handleTimetableSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Class</label>
            <select
                name="class"
                defaultValue={editingTimetable?.class || ""}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                required
            >
                <option value="">Select Class</option>
                {availableClasses?.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Time Slot</label>
            <input
              type="text"
              name="time"
              defaultValue={editingTimetable?.time}
              placeholder="e.g., 9:00 AM - 10:00 AM"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          {["monday", "tuesday", "wednesday", "thursday", "friday"]?.map((day) => (
            <div key={day} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1 capitalize">{day} Subject</label>
                <input
                  type="text"
                  name={day}
                  defaultValue={
                    editingTimetable?.[day as keyof TimetableEntry] as string
                  }
                  placeholder={`Enter ${day} subject`}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1 capitalize">{day} Teacher</label>
                <select
                  name={`${day}Teacher`}
                  defaultValue={
                    editingTimetable?.[`${day}Teacher` as keyof TimetableEntry] as string
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select Teacher</option>
                  {globalTeachers?.map((teacher) => (
                    <option key={teacher.id} value={teacher.name}>
                      {teacher.name} - {teacher.subject}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-indigo-700 transition-colors duration-300 shadow-md"
          >
            {editingTimetable ? "Update Entry" : "Add Entry"}
          </button>
          {editingTimetable && (
            <button
              type="button"
              onClick={() => setEditingTimetable(null)}
              className="w-full bg-gray-500 text-white py-2 px-4 rounded-md text-lg font-medium hover:bg-gray-600 transition-colors duration-300"
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">Current Timetable</h4>
        <div className="mb-4">
            <label className="block text-gray-700 text-sm font-medium mb-1">Filter by Class:</label>
            <select
                value={selectedTimetableClass}
                onChange={(e) => setSelectedTimetableClass(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
                <option value="">All Classes</option>
                {availableClasses?.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                ))}
            </select>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Monday
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tuesday
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Wednesday
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Thursday
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Friday
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTimetable?.length > 0 ? (
                filteredTimetable?.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {entry.time}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {entry.class}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{entry.monday || "-"}</div>
                      {entry.mondayTeacher && (
                        <div className="text-xs text-blue-600">
                          {entry.mondayTeacher}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{entry.tuesday || "-"}</div>
                      {entry.tuesdayTeacher && (
                        <div className="text-xs text-blue-600">
                          {entry.tuesdayTeacher}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{entry.wednesday || "-"}</div>
                      {entry.wednesdayTeacher && (
                        <div className="text-xs text-blue-600">
                          {entry.wednesdayTeacher}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{entry.thursday || "-"}</div>
                      {entry.thursdayTeacher && (
                        <div className="text-xs text-blue-600">
                          {entry.thursdayTeacher}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div>{entry.friday || "-"}</div>
                      {entry.fridayTeacher && (
                        <div className="text-xs text-blue-600">
                          {entry.fridayTeacher}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => setEditingTimetable(entry)}
                        className="text-indigo-600 hover:text-indigo-900 mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTimetableEntry(entry.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                    <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                        No timetable entries for this class.
                    </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderMarksManagement = () => {
    const studentMarks = marks?.filter(mark => mark.studentId === selectedMarksStudentId);
    const selectedStudent = students.find(s => s.id === selectedMarksStudentId);

    return (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          Manage Student Marks
        </h4>
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-medium mb-1">
            Select Student:
          </label>
          <select
            id="admin-marks-student-select"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            value={selectedMarksStudentId}
            onChange={(e) => setSelectedMarksStudentId(e.target.value)}
          >
            <option value="">-- Select a Student --</option>
            {students?.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} (Roll No: {student.rollno})
              </option>
            ))}
          </select>
        </div>

        {selectedMarksStudentId && (
          <>
            <div className="overflow-x-auto mb-4">
              <h5 className="text-md font-semibold text-gray-700 mb-2">
                Marks for {selectedStudent?.name} (Roll No: {selectedStudent?.rollno})
              </h5>
              {studentMarks?.length > 0 ? (
                <table className="min-w-full bg-white border border-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {studentMarks?.map((mark, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {mark.subject}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {mark.score}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-gray-500 text-sm">No marks data for this student.</p>
              )}
            </div>

            <h5 className="text-md font-semibold text-gray-700 mb-2">
              Add/Update Marks:
            </h5>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                id="admin-marks-subject"
                placeholder="Subject"
                className="px-3 py-2 border border-gray-300 rounded-md"
              />
              <input
                type="number"
                id="admin-marks-score"
                placeholder="Score (0-100)"
                min="0"
                max="100"
                className="px-3 py-2 border border-gray-300 rounded-md"
              />
              <button
                onClick={addUpdateMarks}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
              >
                Add/Update Mark
              </button>
            </div>
          </>
        )}
      </div>
    );
  };

  const renderFeesManagement = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <h4 className="text-xl font-semibold text-gray-800 mb-4">Manage Student Fees</h4>
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-medium mb-1">
          Select Student:
        </label>
        <select
          id="admin-fees-student-select"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">-- Select a Student --</option>
          {students?.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name}
            </option>
          ))}
        </select>
      </div>
      <div className="overflow-x-auto mb-4">
        {fees?.length > 0 ? (
          <table className="min-w-full bg-white border border-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Fees
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paid Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {fees?.map((fee, index) => {
                const student = students.find((s) => s.id === fee.studentId);
                return (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student?.name || "Unknown Student"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ₹{fee.totalFees}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ₹{fee.paidAmount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ₹{fee.totalFees - fee.paidAmount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-sm">No fees data to display.</p>
        )}
      </div>
      <h5 className="text-md font-semibold text-gray-700 mb-2">
        Update Fee Payment:
      </h5>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="number"
          id="admin-fees-amount"
          placeholder="Amount"
          min="0"
          className="px-3 py-2 border border-gray-300 rounded-md"
        />
        <button
          onClick={addFeePayment}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
        >
          Add Payment
        </button>
        <button
          onClick={updateTotalFees}
          className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
        >
          Set Total Fees
        </button>
      </div>
    </div>
  );
  
  // ⭐ UPDATED Assignments Management component
  const renderAssignmentsManagement = () => (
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
              {availableClasses?.map((cls) => (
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
          {assignments?.length > 0 ? (
            assignments?.map((assignment) => (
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

  const renderReports = () => (
    <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
      <h4 className="text-xl font-semibold text-gray-800 mb-4">
        Generate Various Reports
      </h4>
      <p className="text-gray-600">
        This area will provide comprehensive reports on students, teachers,
        attendance, and financial data in PDF/Excel formats.
      </p>
      <div className="mt-4 space-x-2">
        <button className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors">
          Generate Student Report
        </button>
        <button className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors">
          Generate Attendance Report
        </button>
      </div>
    </div>
  );

  const adminCards = [
    {
      id: "student-management",
      title: "Student Management",
      description: "Add, edit, or remove student information, manage enrollments and demographics.",
      icon: Users,
      color: "text-blue-800",
      iconColor: "text-blue-600",
    },
    {
      id: "teacher-management",
      title: "Teacher Management",
      description: "Manage faculty profiles, assign courses, and track performance.",
      icon: BookOpen,
      color: "text-green-800",
      iconColor: "text-green-600",
    },
    {
      id: "timetable-management",
      title: "Timetable Management",
      description: "Create, update, and manage class schedules and subject assignments.",
      icon: Calendar,
      color: "text-red-800",
      iconColor: "text-red-600",
    },
    {
      id: "attendance-management",
      title: "Attendance Management",
      description: "Record and monitor attendance for students and faculty members.",
      icon: UserCheck,
      color: "text-yellow-800",
      iconColor: "text-yellow-600",
    },
    {
      id: "exam-marks-management",
      title: "Exam & Marks Management",
      description: "Enter and manage student grades for assignments, quizzes, and exams.",
      icon: FileText,
      color: "text-lime-800",
      iconColor: "text-lime-600",
    },
    {
      id: "fees-management",
      title: "Fees Management",
      description: "Define fee structures, track payments, and manage financial records.",
      icon: DollarSign,
      color: "text-teal-800",
      iconColor: "text-teal-600",
    },
    {
      id: "assignments-management",
      title: "Assignments Management",
      description: "Upload and manage assignments for all courses and students.",
      icon: ClipboardList,
      color: "text-amber-800",
      iconColor: "text-amber-600",
    },
    {
      id: "reports",
      title: "Reports & Analytics",
      description: "Generate comprehensive reports and gain insights into institute performance.",
      icon: BarChart3,
      color: "text-purple-800",
      iconColor: "text-purple-600",
    },
    {
      id: "notices",
      title: "Notices & Announcements",
      description: "Publish important announcements, events, and circulars for all users.",
      icon: Bell,
      color: "text-orange-800",
      iconColor: "text-orange-600",
    },
  ];

  const renderSubSection = () => {
    if (!activeSubSection) return null;
    return (
      <div className="bg-white p-8 rounded-xl shadow-md mt-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-indigo-700">
            {adminCards.find((card) => card.id === activeSubSection)?.title}
          </h3>
          <button
            onClick={() => setActiveSubSection(null)}
            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
          >
            <X className="mr-1" size={20} />
            Back
          </button>
        </div>

        {activeSubSection === "student-management" && renderStudentManagement()}
        {activeSubSection === "teacher-management" && renderTeacherManagement()}
        {activeSubSection === "timetable-management" && renderTimetableManagement()}
        {activeSubSection === "attendance-management" && renderAttendanceManagement()}
        {activeSubSection === "exam-marks-management" && renderMarksManagement()}
        {activeSubSection === "fees-management" && renderFeesManagement()}
        {activeSubSection === "assignments-management" && renderAssignmentsManagement()}
        {activeSubSection === "reports" && renderReports()}
        {activeSubSection === "notices" && renderNotices()}
      </div>
    );
  };

  return (
    <section>
      <h2 className="text-3xl font-semibold text-indigo-700 mb-6 text-center">Admin Dashboard</h2>
      <p className="text-center text-lg text-gray-700 mb-8">Welcome, Admin User!</p>

      {!activeSubSection && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {adminCards?.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => setActiveSubSection(card.id)}
                className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 transition-transform transform hover:scale-105 hover:shadow-lg cursor-pointer flex flex-col items-center text-center"
              >
                <div className="mb-2">
                  <Icon className={`mx-auto ${card.iconColor}`} size={48} />
                </div>
                <h3 className={`text-xl font-semibold ${card.color} mb-2`}>
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{card.description}</p>
                <button className="mt-auto text-indigo-600 hover:text-indigo-800 font-medium flex items-center">
                  Manage Details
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