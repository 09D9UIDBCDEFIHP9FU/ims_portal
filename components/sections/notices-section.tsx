"use client"

import { useState, useEffect } from "react"
import { Bell, Calendar, User } from "lucide-react"
import { Notice } from "../dashboard" // Correct import path

// This component now properly receives props from the parent Dashboard component
interface NoticesSectionProps {
  notices: Notice[]
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>
}

export default function NoticesSection({ notices, setNotices }: NoticesSectionProps) {
  // We no longer use local state or hardcoded data here.
  // The notices are passed down from the Dashboard component.

  const getAudienceBadgeColor = (audience: string) => {
    switch (audience.toLowerCase()) {
      case "students":
        return "bg-blue-100 text-blue-800"
      case "teachers":
        return "bg-green-100 text-green-800"
      case "parents":
        return "bg-purple-100 text-purple-800"
      case "all":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <section>
      <h2 className="text-3xl font-semibold text-indigo-700 mb-6 text-center">Notice Board</h2>
      <div className="bg-white p-8 rounded-xl shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Bell className="mr-3 text-indigo-600" size={28} />
            Latest Announcements
          </h3>
          <div className="text-sm text-gray-500">
            {notices.length} {notices.length === 1 ? "notice" : "notices"} available
          </div>
        </div>

        <div className="space-y-6">
          {notices.length > 0 ? (
            notices.map((notice) => (
              <div
                key={notice.id}
                className="bg-gray-50 p-6 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-xl font-semibold text-gray-800">{notice.title}</h4>
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full ${getAudienceBadgeColor(notice.audience)}`}
                  >
                    {notice.audience}
                  </span>
                </div>

                <p className="text-gray-700 mb-4 leading-relaxed">{notice.content}</p>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                    <User className="mr-2" size={16} />
                    <span>Posted by: Administration</span> {/* Hardcoded for simplicity; can be made dynamic */}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="mr-2" size={16} />
                    <span>
                      {new Date(notice.date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <Bell className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 text-lg">No new notices available.</p>
              <p className="text-gray-400 text-sm mt-2">Check back later for updates and announcements.</p>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Filter by Audience</h4>
          <div className="flex flex-wrap gap-2">
            <button className="px-4 py-2 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium hover:bg-indigo-200 transition-colors">
              All ({notices.length})
            </button>
            <button className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors">
              Students ({notices.filter((n) => n.audience.toLowerCase() === "students").length})
            </button>
            <button className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-medium hover:bg-green-200 transition-colors">
              Teachers ({notices.filter((n) => n.audience.toLowerCase() === "teachers").length})
            </button>
            <button className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm font-medium hover:bg-purple-200 transition-colors">
              Parents ({notices.filter((n) => n.audience.toLowerCase() === "parents").length})
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}