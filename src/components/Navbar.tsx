"use client";
import React from "react";
import { FloatingNav } from "./ui/floating-navbar";
import { IoMegaphone, IoHome } from "react-icons/io5";
import { FaUsers } from "react-icons/fa";
import { GrDocumentTest } from "react-icons/gr";
export function Navbar() {
  const navItems = [
    {
      name: "Home",
      link: "/",
      icon: <IoHome className="h-4 w-4 text-neutral-900 dark:text-white" />,
    },
    {
      name: "Community",
      link: "/community",
      icon: <FaUsers className="h-4 w-4 text-neutral-900 dark:text-white" />,
    },
    {
      name: "Projects",
      link: "/projects",
      icon: (
        <GrDocumentTest className="h-4 w-4 text-neutral-900 dark:text-white" />
      ),
    },
    {
      name: "Announcements",
      link: "/announcements",
      icon: (
        <IoMegaphone className="h-4 w-4 text-neutral-900 dark:text-white" />
      ),
    },
  ];
  return (
    <div className="relative w-full">
      <FloatingNav navItems={navItems} />
    </div>
  );
}
