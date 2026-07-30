"use client";

import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterestP,
  FaYoutube,
} from "react-icons/fa";

import { ImInstagram } from "react-icons/im";
import { ImFacebook2 } from "react-icons/im";
import { ImPinterest } from "react-icons/im";
import { ImYoutube } from "react-icons/im";
import { ImLinkedin } from "react-icons/im";
import { ImTwitter } from "react-icons/im";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: ImFacebook2,
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: ImInstagram ,
  },
  {
    name: "Twitter",
    href: "https://twitter.com",
    icon: ImTwitter,
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    icon: ImYoutube,
  },
  {
    name: "Pinterest",
    href: "https://pinterest.com",
    icon: ImPinterest,
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    icon: ImLinkedin,
  },
];

export default function Footer() {
  return (
    <footer className="no-print border-t border-black/10 bg-white px-6 py-16">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Social icons */}
        <div className="flex flex-wrap items-center justify-center gap-7">
          {socialLinks.map(({ name, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={name}
              title={name}
              className="
                text-[#1d1d1f]
                transition-all duration-300
                hover:-translate-y-1
                hover:scale-110
                hover:text-gray-900
              "
            >
              <Icon size={25} aria-hidden="true" />
            </a>
          ))}
        </div>

        {/* Description */}
        <p className="mt-8 max-w-3xl text-lg leading-7 text-gray-600">
          TailorPro brings orders, customers, measurements, fittings, staff,
          schedules and payments together in one clear workspace—built for
          modern tailors and boutiques.
        </p>

        {/* Brand */}
        <Link
          href="/tailor"
          className="mt-7 inline-flex items-center gap-2"
          aria-label="TailorPro home"
        >
          <img
            src="/dressmaker.png"
            alt=""
            className="h-12 w-12 object-contain"
          />

          <span className="text-5xl font-semibold tracking-tight text-gray-900">
            Tailor<span className="text-[#1d1d1f]">Pro</span>
          </span>
        </Link>

        {/* Location */}
        <p className="mt-5 text-base font-medium text-gray-700">
          Kochi, India
        </p>

        {/* Legal navigation */}
        {/* <nav
          aria-label="Footer navigation"
          className="
            mt-8 flex w-full flex-wrap
            justify-center gap-x-7 gap-y-3
            border-t border-black/10 pt-7
            text-xs text-gray-500
          "
        >
          <Link
            href="/tailor"
            className="transition-colors hover:text-[#046C4E]"
          >
            Home
          </Link>

          <Link
            href="/tailor/dashboard/faq"
            className="transition-colors hover:text-[#046C4E]"
          >
            FAQs
          </Link>

          <Link
            href="/tailor/dashboard/policy"
            className="transition-colors hover:text-[#046C4E]"
          >
            Privacy Policy
          </Link>

          <Link
            href="/terms"
            className="transition-colors hover:text-[#046C4E]"
          >
            Terms & Conditions
          </Link>

          <Link
            href="/contact"
            className="transition-colors hover:text-[#046C4E]"
          >
            Contact
          </Link>
        </nav> */}

        {/* Copyright */}
        <p className="mt-4 text-sm text-gray-400">
          © {new Date().getFullYear()} TailorPro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}