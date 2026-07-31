'use client'

import { useAuth } from '@/app/context/AuthContext'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from "react"
import clsx from 'clsx'

export default function Header() {
  const { user, logout, loading } = useAuth()
  const pathname = usePathname() || ''
  const [open, setOpen] = useState(false)

  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
  if (!open) return

  const closeOnOutsideClick = (event: MouseEvent) => {
    const target = event.target as Node

    if (
      profileMenuRef.current &&
      !profileMenuRef.current.contains(target)
    ) {
      setOpen(false)
    }
  }

  document.addEventListener("mousedown", closeOnOutsideClick)

  return () => {
    document.removeEventListener("mousedown", closeOnOutsideClick)
  }
}, [open])

  useEffect(() => {
    setMounted(true)
    const updateHeader = () => setScrolled(window.scrollY > 24)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  const isLoggedIn = !!user
  const isAccountArea =
    pathname.startsWith('/tailor/dashboard') || pathname === '/tailor/profile'
  const isLandingPage = pathname === '/tailor'
  const isTransparent = isLandingPage && !scrolled

  if (!mounted) return null

  return (
    <header
      className={clsx(
        'no-print fixed left-0 top-0 z-[1000] w-full transition-all duration-300',
        isTransparent
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-black/10 bg-[#f5f5f7]/95 shadow-[0_1px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl',
      )}
    >
      <div className="relative flex h-20 w-full items-center justify-between px-3 md:px-8 lg:px-10">
        
        {/* Center: Logo */}
        <div className="relative">
          <Link href={isLoggedIn ? "/tailor/dashboard" : "/tailor"} className="flex items-center gap-1">
            <img
              src="/dressmaker.png"
              alt="TailorPro Logo"
              className={clsx(
                'h-11 w-11 object-contain transition-[filter] duration-300',
                isTransparent && 'brightness-0 invert',
              )}
            />
            <span
              className={clsx(
                'text-2xl font-bold transition-colors duration-300',
                isTransparent ? 'text-white' : 'text-black',
              )}
            >
              TailorPro
              <span className={isTransparent ? 'text-white' : 'text-[#1d1d1f]'}>
               
              </span>
            </span>
          </Link>

          {/* Navigation links — ONLY when logged OUT
          {!loading && !isAccountArea && (
            <nav
              className={clsx(
                'hidden gap-8 text-lg transition-colors duration-300 md:flex',
                isTransparent ? 'text-white' : 'text-black',
              )}
            >
              {['Customers', 'Blogs', 'Pricing'].map((link) => (
                <Link
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  className="relative group left-5"
                >
                  {link}
                  <span
                    className={clsx(
                      'absolute -bottom-1 left-0 h-[2px] w-0 transition-all duration-300 group-hover:w-full',
                      isTransparent ? 'bg-white' : 'bg-black',
                    )}
                  />
                </Link>
              ))}
            </nav>
          )} */}
        </div>

        {/* Right side */}
        <div className="flex items-center justify-end w-40 max-w-xs hover:bg-white hover:text-brand-color rounded-[4px]  duration-200">
          {loading ? (
            <div className="h-12 flex justify-center w-32"  aria-hidden="true" />
          ) : !isLoggedIn ? (
            <Link
              href="/auth"
              className={clsx(
              "flex items-center justify-center gap-3 w-40 rounded-[4px] bg-transparent px-6 py-3",
              "text-lg font-medium transition-colors duration-200",
             isTransparent
              ? "text-white hover:text-brand-color"
              : "text-black hover:bg-brand-color hover:text-white",
             )}
            >
          Login
          <ChevronRight size={17} />
          </Link>
          ) : (
            <div ref={profileMenuRef} className="relative z-[1001]">
  <button
    type="button"
    onClick={() => setOpen((current) => !current)}
    aria-expanded={open}
    className={clsx(
      "relative z-10 flex w-fit items-center justify-center",
      " px-6 py-3  font-medium",
      "transition-[border-radius] duration-300",
      open ? "rounded-t-[4px]" : "rounded-[4px]",

      isTransparent
              ? "text-black bg-white"
              : "text-white  bg-brand-color ",
    )}
  >
    <span className="truncate whitespace-nowrap">
      {user.fullName || user.email}
    </span>

    <ChevronRight
      size={16}
      className={clsx(
        "ml-3 shrink-0 transition-transform duration-300 ease-out",
        open && "rotate-90",
      )}
    />
  </button>

  <div
    className={clsx(
      "absolute left-0 top-full w-full origin-top overflow-hidden",
      "rounded-b-[4px]   shadow-xl",
      "transition-[transform,opacity,visibility] duration-300 ease-out",
      open
        ? "visible scale-y-100 opacity-100"
        : "invisible scale-y-0 opacity-0",

        isTransparent
              ? "text-black bg-white"
              : "text-white  bg-brand-color ",
    )}
  >
    <div className="border-t border-white/20">
      <Link
        href="/tailor/dashboard"
        onClick={() => setOpen(false)}
        className={clsx("block px-6 py-3 w-full text-start transition-colors hover:bg-white/15",

          isTransparent
              ? "text-black font-normal hover:bg-black/5"
              : "text-white  bg-brand-color ",
        )}
        
      >
        Dashboard
      </Link>

      <Link
        href="/tailor/profile"
        onClick={() => setOpen(false)}
        className={clsx("block px-6 py-3 w-full text-start transition-colors hover:bg-white/15",

          isTransparent
              ? "text-black font-normal hover:bg-black/5"
              : "text-white  bg-brand-color ",
        )}
      >
        Profile
      </Link>

      <button
        type="button"
        onClick={async () => {
          await logout()
          window.location.href = "/auth"
        }}
        className={clsx("block px-6 w-full text-start py-3 transition-colors hover:bg-white/15",

          isTransparent
              ? "text-black font-normal hover:bg-black/5"
              : "text-white  bg-brand-color ",
        )}
      >
        Logout
      </button>
    </div>
  </div>
</div>
          )}
        </div>
      </div>
    </header>
  )
}
