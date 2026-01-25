"use client";
import React, { useState, useEffect, JSX } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { createClient } from "@/utils/supabase/client";
import { IoGrid } from "react-icons/io5";
import { Button } from "@/components/ui/button";


export const FloatingNav = ({
  navItems,
  className,
}: {
  navItems: {
    name: string;
    link: string;
    icon?: JSX.Element;
  }[];
  className?: string;
}) => {
  const { scrollYProgress } = useScroll();

  const [visible, setVisible] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      setIsLoggedIn(!!user);
      setIsLoading(false);
    }
    checkAuth();
  }, []);

  useMotionValueEvent(scrollYProgress, "change", (current) => {
    // Check if current is not undefined and is a number
      if (typeof current === "number") {
        const direction = current! - scrollYProgress.getPrevious()!;
      // if(scrollYProgress.get() ==0){
      //   setVisible(true);
      // }
      if (scrollYProgress.get() < 0.05) {
        setVisible(true);
      } else {
        if (direction < 0) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      }
    }
  });

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{
          opacity: 1,
          y: 0,
        }}
        animate={{
          y: visible ? 0 : -100,
          opacity: visible ? 1 : 0,
        }}
        transition={{
          duration: 0.2,
        }}
        className={cn(
          "flex max-w-fit fixed top-4 md:top-6 left-1/2 -translate-x-1/2 border border-transparent dark:border-white/[0.2] rounded-full dark:bg-black bg-white shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),0px_1px_0px_0px_rgba(25,28,33,0.02),0px_0px_0px_1px_rgba(25,28,33,0.08)] z-[5000] px-4 md:px-6 py-2 items-center justify-center space-x-2 md:space-x-4",
          className
        )}
      >
        {navItems.map((navItem, idx: number) => (
          <a
            key={`link=${idx}`}
            href={navItem.link}
            className={cn(
              "relative  items-center flex space-x-1 text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white font-semibold duration-200",
            )}
          >
            {navItem.icon && <span className="block sm:hidden">{navItem.icon}</span>}
            <span className="hidden sm:block text-sm">{navItem.name}</span>
          </a>
        ))}
        {!isLoading && isLoggedIn && (
          <Button
            asChild
            variant="default"
            size="sm"
            className="h-8 px-3 text-xs sm:text-sm"
          >
            <Link href="/dashboard">
              <span className="block sm:hidden">
                <IoGrid className="h-4 w-4" />
              </span>
              <span className="hidden sm:block">Dashboard</span>
            </Link>
          </Button>
        )}
        {!isLoading && !isLoggedIn && (
          <Button
            asChild
            variant="default"
            size="sm"
            className="h-8 px-3 text-xs sm:text-sm"
          >
            <Link href="/login">
              <span className="hidden sm:block">Login</span>
            </Link>
          </Button>
        )}
        <ThemeToggle />
        {/* <button className="border text-sm font-medium relative border-neutral-200 dark:border-white/[0.2] text-black dark:text-white px-4 py-2 rounded-full cursor-pointer">
          <a href="/contact"><span>Contact Us</span></a>
          <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-blue-500 to-transparent  h-px" />
        </button> */}
      </motion.div>
    </AnimatePresence>
  );
};
