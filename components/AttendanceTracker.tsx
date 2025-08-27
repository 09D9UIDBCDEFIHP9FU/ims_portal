// components/AttendanceTracker.tsx

import React from "react"

interface StudentData {
  name: string
  present: number
  absent: number
  excused: number
  holiday: number
  daysExpected: number
  percentage: string
  dailyAttendance: {
    [date: string]: "P" | "A" | "E"
  }
}

interface AttendanceTrackerProps {
  attendanceData: { [studentId: string]: StudentData }
  dates: string[]
}

const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({ attendanceData, dates }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md overflow-x-auto">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Class Attendance</h3>
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Student Name
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Absent
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Present
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Excused
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Holiday
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Days Expected
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              %
            </th>
            {dates.map((date) => (
              <th key={date} className="px-3 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                {date}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {Object.entries(attendanceData).map(([studentId, data]) => (
            <tr key={studentId}>
              <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                {data.name}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                {data.absent}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                {data.present}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                {data.excused}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                {data.daysExpected}
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                {data.percentage}
              </td>
              {dates.map((date) => (
                <td key={date} className="px-3 py-2 whitespace-nowrap text-sm text-center">
                  <span className={`font-bold ${
                    data.dailyAttendance[date] === 'P' ? 'text-green-600' :
                    data.dailyAttendance[date] === 'A' ? 'text-red-600' :
                    data.dailyAttendance[date] === 'E' ? 'text-yellow-600' :
                    'text-gray-400'
                  }`}>
                    {data.dailyAttendance[date] || '-'}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AttendanceTracker