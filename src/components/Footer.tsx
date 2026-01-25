"use client";
import React from "react";
import {
  Modal,
  ModalTrigger,
  ModalBody,
  ModalContent,
} from "./ui/animated-modal";
import { FaFacebook } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";
import { LuInstagram } from "react-icons/lu";
import { FaLinkedin } from "react-icons/fa6";
import { toast } from "sonner";

export function Footer() {
  const handleformSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Handle form submission logic here
    console.log("Form submitted");

    toast("Successfully Subscribed ✅", {
      description: "Succesfully subcribed",
      action: {
        label: "Undo",
        onClick: () => console.log("Undo"),
      },
    });
  };

  return (
    <div className="h-fit w-full bg-neutral-900 dark:bg-neutral-950 relative flex flex-col antialiased">
      <div className="w-full pt-5 flex flex-col text-white dark:text-neutral-100 h-full z-40 justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 font-sans px-4 sm:px-10 ">
          {/* left side */}
          <div className="col-span-1 md:col-span-2">
            <div className="">
              <div className="left-align font-sans text-base sm:text-lg md:text-xl  sm:py-5 text-neutral-100 dark:text-neutral-200">
                Stay Connected to be the first to know about our latest updates,
                events, and opportunities.
              </div>
              <div>
                <Modal>
                  <ModalTrigger className="bg-white dark:bg-neutral-800 text-black dark:text-white flex justify-center group/modal-btn cursor-pointer">
                    <span className="group-hover/modal-btn:translate-x-60 text-center transition duration-500">
                      Subscribe to our Newsletter
                    </span>
                    <div className="-translate-x-40 group-hover/modal-btn:translate-x-0 flex items-center justify-center absolute inset-0 transition duration-500 text-white dark:text-neutral-100 z-20">
                      📩
                    </div>
                  </ModalTrigger>
                  <ModalBody>
                    <ModalContent>
                      <h4 className="text-lg md:text-2xl text-neutral-900 dark:text-neutral-100 font-bold text-center mb-8">
                        Subscribe to our Newsletter now! 📨
                      </h4>
                      <h2 className="text-sm md:text-base text-neutral-600 dark:text-neutral-300 text-center mb-4">
                        Stay in touch with us and be the first to know about our
                        latest updates, events, and opportunities.
                      </h2>
                      <div>
                        <form
                          className="flex flex-col gap-4 p-3 rounded-xl justify-center items-center"
                          onSubmit={handleformSubmit}
                        >
                          <input
                            type="text"
                            placeholder="Name"
                            className="bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white border-neutral-400 dark:border-neutral-600 focus-visible:ring-[2px] focus-visible:ring-blue-400 dark:focus-visible:ring-blue-500 border-1 rounded-sm w-full sm:w-3/6 p-1"
                          />
                          <input
                            type="email"
                            placeholder="Email"
                            className="bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white border-neutral-400 dark:border-neutral-600 focus-visible:ring-[2px] focus-visible:ring-blue-400 dark:focus-visible:ring-blue-500 border-1 rounded-sm w-full sm:w-3/6 p-1"
                          />
                          <button
                            type="submit"
                            className="text-white dark:text-neutral-900 cursor-pointer bg-neutral-950 dark:bg-white border-4 px-3 py-1 border-neutral-950 dark:border-white rounded-sm hover:border-blue-500 dark:hover:border-blue-400 duration-300"
                          >
                            Submit
                          </button>
                        </form>
                      </div>
                    </ModalContent>
                  </ModalBody>
                </Modal>
              </div>
            </div>
          </div>

          {/* middle part */}
          <div className="col-span-1 flex flex-col md:justify-center text-neutral-100 dark:text-neutral-200 md:pl-0 lg:pl-36 py-6 md:py-0">
            <div className="text-2xl md:text-2xl font-semibold">Navigation</div>
            <div className="text-neutral-300 dark:text-neutral-400 text-base sm:text-xl py-2 font-light">
              <div>
                <div>
                  <a href="/research">
                    <div className="cursor-pointer hover:text-blue-500 pt-2">
                      Projects
                    </div>
                  </a>
                </div>
                <div>
                  <a href="/about">
                    <div className="cursor-pointer hover:text-blue-500 pt-2">
                      About Us
                    </div>
                  </a>
                </div>

                <div>
                  <a href="/team">
                    <div className="cursor-pointer hover:text-blue-500 pt-2">
                      Team
                    </div>
                  </a>
                </div>
              </div>

              <div>
                <a href="/contact">
                  <div className="cursor-pointer hover:text-blue-500 pt-2">
                    Contact Us
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* right side */}
          <div className=" col-span-1 flex flex-col item-center text-neutral-100 dark:text-neutral-200 md:pl-0 lg:pl-30 mt-6 md:mt-0">
            <div className="text-lg sm:text-xl pb-2 sm:pb-4 font-light">
              Follow us on our social media handles
            </div>
            <div className="flex flex-row  justify-start text-2xl sm:text-3xl gap-x-4 sm:gap-x-5 text-neutral-300 dark:text-neutral-400">
              <a
                href="https://www.facebook.com/your-organization"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-400 cursor-pointer"
              >
                <FaFacebook />
              </a>
              <a
                href="https://www.linkedin.com/company/your-organization"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-700 cursor-pointer"
              >
                <FaLinkedin />
              </a>
              <a
                href="https://www.twitter.com/your-organization"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white cursor-pointer"
              >
                <FaXTwitter />
              </a>
              <a
                href="https://www.instagram.com/your-organization"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-pink-600 cursor-pointer"
              >
                <LuInstagram />
              </a>
            </div>
          </div>
        </div>
        <div className="font-sans text-2xl sm:text-4xl md:text-[7.5rem] font-semibold text-neutral-300 dark:text-neutral-500 text-center sm:pt-10 pb-2 sm:pb-4">
          Your Organization Name
        </div>
        <div className="flex flex-col items-center py-2 sm:py-3">
          <div className="text-neutral-400 dark:text-neutral-500 text-sm">
            © 2024 Your Organization Name. All rights reserved.
          </div>
          <div className="h-[1px] w-full bg-neutral-500 dark:bg-neutral-700"></div>
          <div>
            <a href="#">
              <div className="cursor-pointer hover:text-blue-500 pt-4 pb-2 text-center">
                Your Institution Name
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
