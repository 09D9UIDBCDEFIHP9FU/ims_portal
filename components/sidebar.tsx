"use client"

import { Home, Users, GraduationCap, BookOpen, UserCheck, ClipboardList } from "lucide-react"

interface SidebarProps {
  currentSection: string
  onNavigate: (section: string) => void
  onLogout: () => void
  userRole: "admin" | "student" | "teacher" | "parent"
  hasAccessToSection: (section: string) => boolean
}

export default function Sidebar({ currentSection, onNavigate, onLogout, userRole, hasAccessToSection }: SidebarProps) {
  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "admin", label: "Admin Panel", icon: Users },
    { id: "student", label: "Student Area", icon: GraduationCap },
    { id: "teacher", label: "Teacher Dashboard", icon: BookOpen },
    { id: "parent", label: "Parent Portal", icon: UserCheck },
    { id: "notices", label: "Notice Board", icon: ClipboardList },
  ]

  const accessibleNavItems = navItems.filter((item) => hasAccessToSection(item.id))

  return (
<aside style={{ backgroundColor: "black", color: "red" }} className="w-64 flex flex-col p-6 shadow-lg rounded-r-lg">
<div className="mb-8 text-center py-4">
        <h2 className="text-3xl font-bold text-white">IMS </h2>
        <p className="text-gray-300 text-sm">Management System</p>
        <div className="mt-2 bg-gray-700 px-3 py-1 rounded-full">
          <span className="text-xs font-medium uppercase">{userRole}</span>
        </div>
      </div>

      <nav className="flex-1">
        <ul className="space-y-3">
          {accessibleNavItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full text-left flex items-center p-3 rounded-lg transition-all duration-200 ease-in-out hover:bg-gray-700 ${
                    currentSection === item.id ? "bg-gray-700" : ""
                  }`}
                >
                  <Icon className="inline-block mr-3" size={20} />
                  <span className="text-lg font-medium">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto text-center">
        <button
          onClick={onLogout}
          className="bg-red-600 text-white py-2 px-5 rounded-lg text-lg font-medium hover:bg-red-700 transition-colors duration-300 shadow-md"
        >
          Logout
        </button>
      </div>

      <div className="mt-4 text-center text-gray-400 text-sm">&copy; 2025 IMS Portal by schoozy edutech Pvt.Ltd. All rights reserved.</div>
    </aside>
  )
}
