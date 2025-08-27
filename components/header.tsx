"use client"

import type React from "react"
import { User } from "lucide-react"

interface HeaderProps {
  title: string
  userName: string
  userRole?: "admin" | "student" | "teacher" | "parent"
}

export default function Header({ title, userName, userRole }: HeaderProps) {
  return (
    <header
      className="shadow-sm p-6 flex items-start justify-between z-10 text-white"
      style={{
        backgroundImage: "url('2.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "300px", // थोड़ height रखी है
        backdropFilter: "blur(590px)",
        WebkitBackdropFilter: "blur(px)",
      }}
    >
      {/* LEFT SIDE: LOGO + TITLE */}
      <div className="flex flex-col items-start space-y-2">
        <img
          src="/logo.png"
          alt="IMS Logo"
          className="w-20 h-20"
        />
        <h1 className="text-3xl font-semibold">{title}</h1>
      </div>

      {/* RIGHT SIDE: WELCOME + ROLE */}
      <div className="flex items-center space-x-4">
        <div className="text-right hidden sm:block">
          <span className="font-medium text-white">
            Welcome, <span className="text-red-500">{userName}</span>!
          </span>
          {userRole && (
            <div className="text-xs uppercase font-semibold mt-1 text-red-500">
              {userRole} Access
            </div>
          )}
        </div>
        <User className="text-white" size={28} />
      </div>
    </header>
  )
}
