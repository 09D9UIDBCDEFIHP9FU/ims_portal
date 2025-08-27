"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Calendar,
  FileText,
  DollarSign,
  X,
  ChevronRight,
  Bell,
  Search,
} from "lucide-react";

import {
  Student,
  AttendanceRecord,
  Marks,
  Fees,
  TimetableEntry,
  Notice,
} from "../dashboard";

interface ParentSectionProps {
  user: Student;
  students: Student[];
  globalAttendance: AttendanceRecord[];
  globalMarks: Marks[];
  globalFees: Fees[];
  globalTimetable: TimetableEntry[];
  notices: Notice[];
}

export default function ParentSection({
  user,
  students,
  globalAttendance,
  globalMarks,
  globalFees,
  globalTimetable,
  notices,
}: ParentSectionProps) {
  const [activeSubSection, setActiveSubSection] = useState<string | null>(null);
  const [childSearchQuery, setChildSearchQuery] = useState("");
  const [searchedChild, setSearchedChild] = useState<Student | null>(null);

  const initialChild = useMemo(
    () => students.find((s) => s.email === user.email),
    [students, user.email]
  );
  const childToDisplay = searchedChild || initialChild;

  const handleChildSearch = () => {
    const foundChild = students.find(
      (s) =>
        s.name.toLowerCase() === childSearchQuery.toLowerCase() ||
        s.rollno.toLowerCase() === childSearchQuery.toLowerCase() ||
        s.email.toLowerCase() === childSearchQuery.toLowerCase()
    );
    setSearchedChild(foundChild || null);
  };

  const childAttendance = useMemo(() => {
    if (!childToDisplay) return [];
    return globalAttendance.filter((a) => a.studentId === childToDisplay.id);
  }, [globalAttendance, childToDisplay]);

  const attendanceSummary = useMemo(() => {
    const present = childAttendance.filter((a) => a.status === "present").length;
    const absent = childAttendance.filter((a) => a.status === "absent").length;
    const excused = childAttendance.filter((a) => a.status === "excused").length;
    const total = childAttendance.length;
    const percentage = total > 0 ? ((present / total) * 100).toFixed(1) : "0.0";
    return { present, absent, excused, total, percentage };
  }, [childAttendance]);

  const getDayName = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { weekday: "long" });
  };

  const parentCards = [
    {
      id: "attendance",
      title: "Child's Attendance Report",
      description: "View your child's daily and monthly attendance records.",
      icon: Calendar,
      color: "text-blue-800",
      iconColor: "text-blue-600",
    },
    {
      id: "marks",
      title: "Child's Marksheet",
      description: "Access your child's examination results and academic progress.",
      icon: FileText,
      color: "text-green-800",
      iconColor: "text-green-600",
    },
    {
      id: "fees",
      title: "Fees Payment",
      description: "Manage and pay your child's outstanding fees online.",
      icon: DollarSign,
      color: "text-purple-800",
      iconColor: "text-purple-600",
    },
    {
      id: "notices",
      title: "Notices & Announcements",
      description: "Stay updated with the latest notices and circulars.",
      icon: Bell,
      color: "text-orange-800",
      iconColor: "text-orange-600",
    },
  ];

  const renderSubSection = () => {
    if (!activeSubSection) return null;

    const renderAttendance = () => (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          View Your Child's Attendance
        </h4>

        {/* Search Bar for Child */}
        <div className="mb-4 flex items-center space-x-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search child by name or roll no..."
              value={childSearchQuery}
              onChange={(e) => setChildSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            />
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
          </div>
          <button
            onClick={handleChildSearch}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
          >
            Search
          </button>
        </div>

        {childToDisplay ? (
          <>
            <div className="mb-6">
              <h5 className="text-lg font-semibold text-gray-700">
                Student: {childToDisplay.name}
              </h5>
              <p className="text-sm text-gray-600">
                Class: {childToDisplay.course} | Roll No: {childToDisplay.rollno}
              </p>
            </div>
            {/* Cards for attendance summary - Same design as student panel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                <p className="text-green-800 font-semibold">Present</p>
                <p className="text-2xl font-bold text-green-700">
                  {attendanceSummary.present}
                </p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                <p className="text-red-800 font-semibold">Absent</p>
                <p className="text-2xl font-bold text-red-700">
                  {attendanceSummary.absent}
                </p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                <p className="text-yellow-800 font-semibold">Excused</p>
                <p className="text-2xl font-bold text-yellow-700">
                  {attendanceSummary.excused}
                </p>
              </div>
              <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 text-center">
                <p className="text-indigo-800 font-semibold">Percentage</p>
                <p
                  className={`text-2xl font-bold ${
                    parseFloat(attendanceSummary.percentage) >= 75
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {attendanceSummary.percentage}%
                </p>
              </div>
            </div>
            {/* List of recent attendance records - Same design as student panel */}
            <div>
              <h5 className="text-lg font-semibold text-gray-700 mb-3">
                Recent Attendance
              </h5>
              <div className="overflow-x-auto">
                {childAttendance.length > 0 ? (
                  <ul className="space-y-2">
                    {childAttendance.slice(0, 10).map((record) => (
                      <li
                        key={record.id}
                        className="bg-white p-3 rounded-lg border border-gray-200 flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">
                            {new Date(record.date).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-gray-500">
                            {getDayName(record.date)}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            record.status === "present"
                              ? "bg-green-100 text-green-800"
                              : record.status === "absent"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {record.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm">
                    No attendance records found for your child.
                  </p>
                )}
              </div>
            </div>
          </>
        ) : (
          <p className="text-gray-500">
            No child data found. Please ensure your account is linked correctly
            or search for your child's details.
          </p>
        )}
      </div>
    );

    const renderMarks = () => {
      const childMarks = globalMarks.filter(
        (m) => m.studentId === childToDisplay?.id
      );
      const averageScore =
        childToDisplay && childMarks.length > 0
          ? (
              childMarks.reduce((sum, mark) => sum + mark.score, 0) /
              childMarks.length
            ).toFixed(1)
          : "0.0";

      return (
        <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">
            Your Child's Exam Results
          </h4>
          {childToDisplay ? (
            <>
              <div className="mb-6">
                <h5 className="text-lg font-semibold text-gray-700">
                  Student: {childToDisplay.name}
                </h5>
                <p className="text-sm text-gray-600">
                  Class: {childToDisplay.course} | Roll No:{" "}
                  {childToDisplay.rollno}
                </p>
              </div>
              <div className="overflow-x-auto">
                {childMarks.length > 0 ? (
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
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {childMarks.map((mark, index) => (
                        <tr key={index}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {mark.subject}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {mark.score}
                          </td>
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
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                mark.score >= 60
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {mark.score >= 60 ? "Pass" : "Fail"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-gray-500 text-sm">
                    No exam results to display for your child.
                  </p>
                )}
              </div>
              <div className="mt-4 bg-white p-4 rounded-lg border border-gray-200">
                <h5 className="text-lg font-semibold text-gray-800">
                  Overall Performance
                </h5>
                <p className="text-sm text-gray-600">
                  Average Score:{" "}
                  <span className="font-semibold">{averageScore}</span>
                </p>
              </div>
            </>
          ) : (
            <p className="text-gray-500">
              No child data found. Please ensure your account is linked
              correctly.
            </p>
          )}
        </div>
      );
    };

    const renderFees = () => {
      const childFees = globalFees.find((f) => f.studentId === childToDisplay?.id);
      const balanceDue = childFees
        ? childFees.totalFees - childFees.paidAmount
        : 0;
      const paymentProgress = childFees
        ? ((childFees.paidAmount / childFees.totalFees) * 100).toFixed(1)
        : "0.0";

      return (
        <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
          <h4 className="text-xl font-semibold text-gray-800 mb-4">
            Manage Your Child's Fees
          </h4>
          {childToDisplay ? (
            <>
              <div className="mb-6">
                <h5 className="text-lg font-semibold text-gray-700">
                  Student: {childToDisplay.name}
                </h5>
                <p className="text-sm text-gray-600">
                  Class: {childToDisplay.course} | Roll No:{" "}
                  {childToDisplay.rollno}
                </p>
              </div>
              {childFees ? (
                <div className="bg-white p-6 rounded-lg border border-gray-200 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <h5 className="text-lg font-semibold text-blue-600">
                        Total Fees
                      </h5>
                      <p className="text-2xl font-bold text-blue-700">
                        ₹{childFees.totalFees}
                      </p>
                    </div>
                    <div className="text-center">
                      <h5 className="text-lg font-semibold text-green-600">
                        Paid Amount
                      </h5>
                      <p className="text-2xl font-bold text-green-700">
                        ₹{childFees.paidAmount}
                      </p>
                    </div>
                    <div className="text-center">
                      <h5 className="text-lg font-semibold text-red-600">
                        Balance Due
                      </h5>
                      <p className="text-2xl font-bold text-red-700">
                        ₹{balanceDue}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-green-500 h-4 rounded-full"
                        style={{ width: `${paymentProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Payment Progress: {paymentProgress}%
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">
                  No fees data to display for your child.
                </p>
              )}
              <button className="bg-green-500 text-white px-6 py-3 rounded-md hover:bg-green-600 transition-colors text-lg font-medium">
                Proceed to Payment
              </button>
            </>
          ) : (
            <p className="text-gray-500">
              No child data found. Please ensure your account is linked
              correctly.
            </p>
          )}
        </div>
      );
    };

    const renderNotices = () => (
      <div className="bg-gray-50 p-6 rounded-lg shadow-sm">
        <h4 className="text-xl font-semibold text-gray-800 mb-4">
          Notices & Announcements
        </h4>
        <div className="space-y-4">
          {notices.length > 0 ? (
            notices
              .filter((n) => n.audience === "all" || n.audience === "parents")
              .map((notice) => (
                <div
                  key={notice.id}
                  className="bg-white p-4 rounded-lg border border-gray-200"
                >
                  <h6 className="font-semibold text-gray-800">{notice.title}</h6>
                  <p className="text-sm text-gray-600 mt-1">{notice.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Date: {notice.date}
                  </p>
                </div>
              ))
          ) : (
            <p className="text-gray-500 text-sm">No notices available for you.</p>
          )}
        </div>
      </div>
    );

    return (
      <div className="bg-white p-8 rounded-xl shadow-md mt-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-indigo-700">
            {parentCards.find((card) => card.id === activeSubSection)?.title}
          </h3>
          <button
            onClick={() => setActiveSubSection(null)}
            className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
          >
            <X className="mr-1" size={20} />
            Back to Parent Portal
          </button>
        </div>

        {activeSubSection === "attendance" && renderAttendance()}
        {activeSubSection === "marks" && renderMarks()}
        {activeSubSection === "fees" && renderFees()}
        {activeSubSection === "notices" && renderNotices()}
      </div>
    );
  };

  return (
    <section>
      <h2 className="text-3xl font-semibold text-indigo-700 mb-6 text-center">
        Parent Portal
      </h2>
      {childToDisplay && (
        <p className="text-center text-lg text-gray-700 mb-8">
          Currently viewing data for:{" "}
          <span className="font-semibold">{childToDisplay.name}</span>
        </p>
      )}

      {!activeSubSection && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parentCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => setActiveSubSection(card.id)}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-200 transition-transform transform hover:scale-105 hover:shadow-lg cursor-pointer"
              >
                <h3
                  className={`text-xl font-semibold ${card.color} mb-3 flex items-center`}
                >
                  <Icon className={`mr-2 ${card.iconColor}`} size={24} />
                  {card.title}
                </h3>
                <p className="text-gray-600 text-sm">{card.description}</p>
                <button
                  onClick={() => setActiveSubSection(card.id)}
                  className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center"
                >
                  {card.id === "fees" ? "Make Payment" : "View Report"}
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