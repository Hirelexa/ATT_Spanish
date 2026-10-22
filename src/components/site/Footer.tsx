import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { fetchCmsPage, getCmsSection } from "@/lib/api";
import {
  Phone,
  Mail,
  ShieldCheck,
  Star,
  Lock,
  Leaf,
  MessageSquare,
  ArrowRight,
  Clock,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

function LinkedInIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function YoutubeIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export function UnicefOfficialLogo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130.9 31.5"
      className={className}
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="UNICEF Logo"
    >
      <path d="M112.7,0c-6.8,0-12.4,5.5-12.4,12.4c0,6.8,5.5,12.4,12.4,12.4c6.8,0,12.4-5.5,12.4-12.4 C125.1,5.5,119.5,0,112.7,0 M122.3,5.5c-0.6,0.4-1.3,0.8-2,1.2c-0.4-0.8-0.9-1.6-1.5-2.3c0.5-0.3,1-0.7,1.4-1 C121.1,3.9,121.8,4.7,122.3,5.5 M117.1,1.4c1,0.4,1.9,0.9,2.8,1.6c-0.4,0.4-0.9,0.7-1.4,1c-0.6-0.7-1.3-1.3-2-1.9 C116.7,1.8,116.9,1.6,117.1,1.4 M118.1,4.2c-0.7,0.4-1.4,0.6-2.1,0.9c-0.3-0.7-0.6-1.4-1-2c0.4-0.2,0.8-0.4,1.1-0.7 C116.8,2.9,117.5,3.5,118.1,4.2 M116.6,1.2c-0.2,0.2-0.4,0.4-0.5,0.6c-0.7-0.4-1.3-0.8-2.1-1.1C114.9,0.7,115.8,0.9,116.6,1.2 M115.7,2.1c-0.3,0.2-0.6,0.4-0.9,0.5c-0.4-0.6-0.8-1.1-1.2-1.7C114.3,1.2,115,1.6,115.7,2.1 M112.9,1c0.5,0.5,0.9,1.1,1.3,1.8 c-0.4,0.1-0.8,0.2-1.3,0.2V1z M112.9,3.5c0.5,0,1.1-0.1,1.6-0.3c0.4,0.6,0.7,1.3,1,2c-0.8,0.2-1.7,0.3-2.6,0.4V3.5z M112.4,1v2 c-0.4,0-0.8-0.1-1.3-0.2C111.6,2.2,112,1.6,112.4,1 M110.7,2.6c-0.3-0.1-0.7-0.3-0.9-0.5c0.7-0.4,1.4-0.8,2.1-1.1 C111.4,1.5,111,2,110.7,2.6 M111.4,0.6c-0.7,0.3-1.4,0.7-2.1,1.1c-0.2-0.2-0.4-0.4-0.5-0.6C109.6,0.9,110.5,0.7,111.4,0.6 M119.9,21.8c-1.6-0.9-1.7-2.2-1.6-2.6c0.1-0.5,0.4-0.3,0.6-0.3c1.1,0,2.2-0.3,3.6-1.8c1.6-1.6,2.1-5.2-0.4-7.5 c-2.6-2.5-5.4-2.1-7.2,0.2c-0.4,0.5-1.3,0.8-2,0.8c-1.2,0-0.4,0.9-0.4,1.1c0,0.2-0.2,0.3-0.3,0.3c-0.4-0.1-0.2,0.5-0.2,0.6 s-0.2,0.3-0.2,0.3c-0.5,0-0.4,0.4-0.3,0.6c0,0.1,0,0.3-0.2,0.4c-0.2,0.1-0.3,0.5-0.3,0.8c0,0.5,0.5,0.9,1.3,1.5 c0.8,0.6,0.9,1.2,0.9,1.6c0,0.4,0.1,1.1,0.2,1.5c0.2,0.5,0.2,1.5-0.9,1.5c-1.4,0.1-3.8,1.1-4,1.2c-0.8,0.3-1.8,0.4-2.6,0.2 c-0.4-0.3-0.8-0.6-1.2-1c-0.2-0.5,0.1-1.1,0.4-1.5c0.5,0.5,1.1,0.4,1.5,0.4c0.4,0,2.2-0.3,2.5-0.4c0.3-0.1,0.4-0.1,0.5,0 c0.7,0.3,1.7,0.3,2.1-1c0.4-1.4-0.5-1-0.7-0.9c-0.1,0.1-0.3,0-0.2-0.1c0.2-0.3-0.1-0.3-0.2-0.3c-0.4,0-0.9,0.4-1,0.5 c-0.2,0.1-0.3,0.1-0.4,0.1c-0.5-0.3-2,0.1-2.5-0.7c0-0.2-0.4-3.5-0.6-4.1c0-0.1-0.1-0.3,0.1-0.5c0.4-0.6,1.4,0,2,0 c0.7,0,0.8-0.3,1-0.5c0.2-0.2,0.3-0.1,0.4-0.2c0.1-0.1,0-0.2,0-0.3c0-0.1,0.1,0,0.2-0.1c0.1-0.1,0-0.3,0-0.4 c0.2-0.3,0.6-0.1,0.4-0.7c-0.1-0.4,0.1-0.8,0.3-1c0.3-0.4,1.6-2.2-0.6-4.1c-2.1-1.8-4.3-1.6-5.7-0.1c-1.4,1.5-0.7,3.7-0.6,4.3 c0.1,0.6-0.3,1.1-0.8,1.3c-0.4,0.2-1.3,0.8-1.9,1.3c0.1-4.8,3-9,7.4-10.7c0.2,0.2,0.4,0.5,0.6,0.7c-0.5,0.4-1.6,1.3-1.6,1.3 s0.1,0,0.3,0.1c0.1,0,0.3,0.1,0.3,0.1s0.9-0.8,1.4-1.1c0.3,0.3,0.7,0.5,1.1,0.7c-0.2,0.4-0.8,1.4-0.8,1.4s0.1,0.1,0.2,0.1 c0.1,0.1,0.2,0.1,0.2,0.1s0.6-1.1,0.8-1.5c0.5,0.2,1,0.3,1.5,0.3v2c-0.3,0-1,0-1.3-0.1l-0.2,0l0.1,0.2c0.1,0.1,0.1,0.2,0.2,0.3l0,0 l0,0c0.2,0,0.9,0,1.2,0v3.7h0.5V8.9c0.8,0,1.4-0.1,2.1-0.2l0,0l0.7-0.6l-0.4,0c-0.8,0.1-1.5,0.2-2.1,0.2c0,0-0.2,0-0.3,0V6 c0.9,0,1.9-0.1,2.8-0.4c0.2,0.6,0.7,2.1,0.7,2.1l0.5-0.2c0,0-0.5-1.5-0.7-2.1c0.8-0.2,1.5-0.6,2.2-0.9c0.6,0.7,1.1,1.5,1.5,2.3 c-0.4,0.2-1,0.4-1,0.4c0.5,0.1,0.9,0.2,0.9,0.2s0.2-0.1,0.3-0.1c0,0.1,0.1,0.3,0.1,0.3l0.7,0.3l-0.1-0.2c0,0-0.2-0.5-0.3-0.6 c0.7-0.3,1.4-0.7,2.1-1.2c1.3,1.9,1.9,4.2,1.9,6.5C124.6,16.2,122.7,19.6,119.9,21.8 M99.2,3.3L99,3.5c-0.7,0.6-2.4,2.3-2.1,4.2c0,0,0,0.1,0,0.1c0,0,0.1,0.4,0.1,0.4l0.2-0.2 c1-0.9,1.8-2.5,2.1-4.3l0.1-0.5L99.2,3.3z M95.8,6.5l-0.1,0.2c-0.1,0.3-0.3,1-0.4,1.8c-0.2,1.2-0.1,3,0.9,4.3c0,0,0.1,0.2,0.1,0.2l0.1,0.2l0.2-0.8 c0.2-1.4-0.1-4.3-0.6-5.6l-0.2-0.4L95.8,6.5z M94.6,11.5l0,0.2c-0.1,1.2,0,4.3,2.5,6c0,0,0.3,0.2,0.3,0.2l0-0.4c0-1.2-1.4-4.7-2.4-5.9l-0.3-0.4L94.6,11.5 z M95,17l0,0.2c0.4,1.8,2,4.6,4.6,5.5l0.4,0.1l-0.1-0.4c-0.5-1.3-3-4.4-4.6-5.4L95,16.8L95,17z M100.3,6L100,6.1c-1.9,1.2-2.8,2.6-2.8,4.4l0,0.4l0.3-0.2c1-0.9,2.4-3.1,2.7-4.3l0.1-0.5L100.3,6z M99.1,9.8L99,10c-0.5,0.5-2.1,2.2-2,4.3c0,0.3,0.1,0.7,0.2,1l0.1,0.3l0.2-0.3c0.8-1.1,1.8-3.9,1.7-5.2l0-0.4 L99.1,9.8z M99.2,13.5l-0.1,0.2c-0.8,1.2-1.2,2.4-1.2,3.6c0,0.8,0.3,1.6,0.8,2.4l0.2,0.3l0.1-0.3 c0.3-0.7,0.6-2.8,0.6-4.5c0-0.6-0.1-1.1-0.2-1.4l-0.1-0.4L99.2,13.5z M100.1,17.4l-0.1,0.2c-0.2,0.8-0.4,1.5-0.3,2.3c0,1.6,0.8,2.9,2.2,3.8l0.2,0.1l0.1-0.3c0,0,0-0.3,0-0.3 c0-1.3-1-4.7-1.8-5.7l-0.2-0.3L100.1,17.4z M97.4,22.6l0.1,0.2c1,1.7,2.8,4,6.1,3.4l0.3,0l-0.2-0.2c-0.6-0.9-4.6-3.2-6-3.4l-0.4-0.1L97.4,22.6z M102.3,27L102.3,27l-0.5,0.1l0.5,0.2c2.1,0.9,4.7,1.1,6.3,0.6c0.6-0.2,0.9-0.5,1.3-0.9 c2.7,0.3,5.2,2.5,6.7,4.3c0,0,0.1,0.1,0.1,0.1l0.1,0c0.2-0.1,0.4-0.3,0.5-0.4l0.1-0.1l-0.1-0.1c-1.5-2-3.9-3.2-4-3.3 C111.1,26.5,107.3,25.7,102.3,27 M102.4,21.4l0,0.2c0.3,2,1.1,4.6,4.5,4.3l0.2,0l-0.1-0.2c-0.2-0.9-3.3-3.5-4.4-4.2l-0.3-0.2L102.4,21.4z M126,3.1l0.1,0.5c0.3,1.8,1.1,3.4,2.1,4.3l0.2,0.2c0,0,0.1-0.4,0.1-0.4c0,0,0-0.1,0-0.1 c0.3-1.9-1.4-3.6-2.1-4.2l-0.2-0.2L126,3.1z M129.5,6.3l-0.2,0.4c-0.5,1.3-0.7,4.2-0.6,5.6l0.2,0.8L129,13c0,0,0.1-0.2,0.1-0.2c1.1-1.3,1.1-3,0.9-4.3 c-0.1-0.9-0.3-1.5-0.4-1.8l-0.1-0.2L129.5,6.3z M130.8,11.3l-0.3,0.4c-1,1.3-2.4,4.7-2.4,5.9l0,0.4c0,0,0.3-0.2,0.3-0.2c2.5-1.6,2.6-4.7,2.5-6l0-0.2 L130.8,11.3z M130.4,16.8l-0.4,0.2c-1.6,1-4.1,4.1-4.6,5.4l-0.1,0.4l0.4-0.1c2.6-0.8,4.3-3.7,4.6-5.5l0-0.2L130.4,16.8z M125.1,5.8l0.1,0.5c0.4,1.3,1.6,3.5,2.7,4.4l0.3,0.2l0-0.4c0.1-1.8-0.8-3.2-2.7-4.4l-0.2-0.1L125.1,5.8z M126.2,9.7l0,0.4c-0.1,1.3,1,4.2,1.7,5.2l0.2,0.3l0.1-0.3c0.1-0.4,0.2-0.7,0.2-1c0.1-2.1-1.5-3.8-2-4.3 l-0.1-0.1L126.2,9.7z M126.1,13.3l-0.1,0.4c-0.1,0.3-0.2,0.8-0.2,1.4c0,1.7,0.2,3.8,0.6,4.5l0.1,0.3l0.2-0.3 c0.5-0.7,0.8-1.5,0.8-2.4c0-1.1-0.4-2.4-1.2-3.6l-0.1-0.2L126.1,13.3z M125.2,17.2l-0.2,0.3c-0.8,1-1.8,4.4-1.8,5.7c0,0,0,0.2,0,0.3l0.1,0.3c0,0,0.2-0.1,0.2-0.1 c1.4-0.9,2.1-2.2,2.2-3.8c0-0.7-0.1-1.5-0.3-2.3l-0.1-0.2L125.2,17.2z M128.1,22.4c0,0-0.4,0.1-0.4,0.1c-1.4,0.2-5.4,2.5-6,3.4l-0.2,0.2l0.3,0c3.3,0.6,5.1-1.7,6.1-3.4l0.1-0.2 L128.1,22.4z M112.2,27.5c-0.1,0-2.5,1.3-4,3.3l-0.1,0.1l0.1,0.1c0.1,0.1,0.4,0.3,0.5,0.4l0.1,0c0,0,0.1-0.1,0.1-0.1 c1.5-1.8,4-4.1,6.7-4.3c0.4,0.4,0.8,0.7,1.3,0.9c1.5,0.5,4.2,0.3,6.3-0.6l0.5-0.2l-0.5-0.1C118.1,25.7,114.3,26.5,112.2,27.5 M123,21.2l-0.3,0.2c-1.1,0.7-4.1,3.3-4.4,4.2l-0.1,0.2l0.2,0c3.3,0.3,4.1-2.3,4.5-4.3l0-0.2L123,21.2z M38.6,1.2h4.2V5h-4.2V1.2z M39,9.4h3.5v18.6H39V9.4z M12.5,9.4H16v18.6h-3.4v-2.7h-0.1c-1.4,2.3-3.8,3.3-6.4,3.3c-3.9,0-6.1-3-6.1-6.7V9.4h3.5v11 c0,3.2,0.7,5.6,4.1,5.6c1.4,0,3.4-0.7,4.1-2.7c0.7-1.7,0.7-3.9,0.7-4.4V9.4z M23,12.1L23,12.1c1.3-2.3,3.8-3.3,5.7-3.3c1.3,0,7,0.3,7,6.3v12.8h-3.5V16.2c0-3.1-1.3-4.7-4.3-4.7 c0,0-1.9-0.1-3.4,1.4c-0.5,0.5-1.5,1.3-1.5,5v10.1h-3.5V9.4H23V12.1z M57.2,15.3c-0.2-2.3-1.3-3.9-3.8-3.9c-3.3,0-4.6,2.9-4.6,7.2c0,4.3,1.3,7.2,4.6,7.2c2.3,0,3.7-1.5,3.9-4.2 h3.5c-0.3,4.2-3.4,6.7-7.5,6.7c-5.9,0-8.3-4.2-8.3-9.6c0-5.4,2.7-9.9,8.6-9.9c3.9,0,6.8,2.5,7,6.5H57.2z M66,19.3c-0.3,3.2,1.1,6.6,4.6,6.6c2.7,0,4.1-1.1,4.5-3.8h3.7c-0.6,4.2-3.8,6.3-8.2,6.3 c-5.9,0-8.3-4.2-8.3-9.6c0-5.4,2.7-9.9,8.6-9.9C76.4,9,79,12.5,79,17.6v1.7H66z M75.4,16.9c0.1-3.1-1.3-5.5-4.7-5.5 c-2.9,0-4.6,2.5-4.6,5.5H75.4z M83,27.8v-16h-3.2V9.4H83v-4c0.1-4,3.2-5.1,5.8-5.1c0.8,0,1.7,0.2,2.5,0.4v2.9c-0.6,0-1.2-0.1-1.8-0.1 c-2,0-3.1,0.5-3,2.5v3.4h4.3v2.4h-4.3v16H83z" />
    </svg>
  );
}

const DEFAULT_COPYRIGHT = "© Artchitectours, Todos los derechos reservados";

const CALL_CENTER_NUMBERS = [
  { country: "España / Intl", num: "+34 935 196 690", href: "tel:+34935196690" },
  { country: "Barcelona Directo", num: "+34 934 141 572", href: "tel:+34934141572" },
  { country: "WhatsApp", num: "+34 602 25 30 53", href: "https://wa.me/34602253053", isWa: true },
  { country: "Francia", num: "+33 184 886 993", href: "tel:+33184886993" },
  { country: "Estados Unidos", num: "+1 646 741 2375", href: "tel:+16467412375" },
  { country: "Reino Unido", num: "+44 203 318 2153", href: "tel:+442033182153" },
  { country: "México", num: "+52 554 161 4970", href: "tel:+525541614970" },
  { country: "Brasil", num: "+55 113 958 8474", href: "tel:+551139588474" },
];

export function Footer({ lang = "es" }: { lang?: string }) {
  const [copyright, setCopyright] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    fetchCmsPage("global-footer", lang)
      .then((page) => setCopyright(getCmsSection(page, "copyright")?.title || null))
      .catch(() => {});
  }, [lang]);

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--ink)] text-[var(--paper)] border-t border-neutral-800 font-['Inter',system-ui,-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif] text-base max-h-[85vh] overflow-y-auto shadow-2xl transition-all duration-300">
      {/* EXPANDABLE PANEL */}
      {isExpanded && (
        <div className="border-b border-neutral-800 divide-y divide-neutral-800/80">
          {/* 1. ASSISTANCE & INQUIRIES HERO STRIP */}
          <div className="bg-neutral-950/90 px-4 sm:px-6 md:px-8 py-6 md:py-8">
            <div className="w-full flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 md:gap-8">
              <div className="space-y-2 max-w-3xl">
                <span className="text-xs md:text-sm font-bold uppercase tracking-wider text-[#f05d3b]">
                  Viajes de Arquitectura a Medida
                </span>
                <h3 className="text-lg md:text-2xl font-bold text-white tracking-tight leading-snug">
                  ¿Planificando un viaje de grupo, estudio corporativo o itinerario personalizado?
                </h3>
                <p className="text-sm md:text-base text-neutral-200 font-normal leading-relaxed">
                  Nuestros arquitectos asesores de viaje le ayudarán con viajes de estudio privados,
                  grupos universitarios y rutas a medida.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto flex-shrink-0">
                <a
                  href="https://wa.me/34602253053"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-lg bg-[#f05d3b] hover:bg-[#f05d3b]/90 text-white font-bold text-sm tracking-wide uppercase transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat de WhatsApp</span>
                </a>
                <Link
                  to="/contact"
                  className="px-5 py-2.5 rounded-lg border-2 border-neutral-600 hover:border-white text-white font-bold text-sm tracking-wide uppercase transition-all flex items-center gap-2 shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>Consultar Ahora</span>
                </Link>
                <a
                  href="tel:+34935196690"
                  className="px-5 py-2.5 rounded-lg border-2 border-neutral-800 hover:border-neutral-600 text-neutral-100 hover:text-white font-bold text-sm tracking-wide transition-all flex items-center gap-2 shadow-sm"
                >
                  <Phone className="w-4 h-4 text-[#f05d3b]" />
                  <span>Call Center</span>
                </a>
              </div>
            </div>
          </div>

          {/* 2. CREDIBILITY & TRUST DATA BAR */}
          <div className="bg-neutral-900/40 px-4 sm:px-6 md:px-8 py-4 md:py-5">
            <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 items-center">
              {/* Google Reviews */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-2 shadow-md flex-shrink-0">
                  <svg className="w-full h-full" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-white text-base mr-0.5">4.9</span>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#f05d3b] stroke-none" />
                    ))}
                  </div>
                  <p className="text-xs md:text-sm text-neutral-200 font-semibold">
                    +250 Reseñas Verificadas en Google
                  </p>
                </div>
              </div>

              {/* Official License */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#f05d3b] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white tracking-wide">Licencia GC-002148</p>
                  <p className="text-xs text-neutral-300">Agencia Oficial Registrada</p>
                </div>
              </div>

              {/* Security & SSL */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#f05d3b] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white tracking-wide">Seguridad SSL 256-Bit</p>
                  <p className="text-xs text-neutral-300">PCI-DSS Nivel 1</p>
                </div>
              </div>

              {/* Sustainability */}
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-neutral-800 text-[#f05d3b] flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white tracking-wide">100% Neutro en Carbono</p>
                  <p className="text-xs text-neutral-300">Reforestación Verificada</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. MAIN MULTI-COLUMN ARCHITECTURAL NAVIGATION */}
          <div className="px-4 sm:px-6 md:px-8 py-8 md:py-10 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
              {/* Column 1: Artchitectours & UNICEF Partner */}
              <div className="space-y-4">
                <h4 className="text-sm md:text-base font-extrabold uppercase tracking-wider text-[#f05d3b] border-b border-neutral-800 pb-2">
                  Artchitectours
                </h4>
                <p className="text-neutral-200 text-sm md:text-base leading-relaxed">
                  Artchitectours es una agencia de viajes internacional especializada en tours de arquitectura y viajes de estudio guiados por arquitectos apasionados en todo el mundo.
                </p>
                <div className="p-4 rounded-lg bg-neutral-900/70 border border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <UnicefOfficialLogo className="h-6 md:h-7 w-auto text-[#00adef]" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold bg-neutral-800 px-2 py-0.5 rounded">
                      Socio Corporativo
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Apoyo al bienestar infantil y programas de viajes educativos sostenibles a nivel internacional.
                  </p>
                </div>
                <div className="text-xs text-neutral-400 flex items-center gap-2 pt-0.5">
                  <ShieldCheck className="w-4 h-4 text-[#f05d3b] shrink-0" />
                  <span>Agencia Oficial Registrada · Licencia GC-002148</span>
                </div>
              </div>

              {/* Column 2: Architectural Tours */}
              <div className="space-y-4">
                <h4 className="text-sm md:text-base font-extrabold uppercase tracking-wider text-[#f05d3b] border-b border-neutral-800 pb-2">
                  Viajes Destacados
                </h4>
                <ul className="space-y-2.5 text-sm md:text-base text-neutral-200 font-medium">
                  <li>
                    <Link
                      to="/trips"
                      className="hover:text-[#f05d3b] transition-colors flex items-center justify-between group py-1"
                    >
                      <span className="font-bold text-white group-hover:text-[#f05d3b]">
                        Todos los Viajes Programados
                      </span>
                      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#f05d3b] transition-colors" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/make-your-own-trip/$slug"
                      params={{ slug: "southern-france" }}
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Sur de Francia — Marsella a Firminy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/make-your-own-trip/$slug"
                      params={{ slug: "lyon-and-basel" }}
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Lyon y Basilea — Le Corbusier y el Rin
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/trips/$slug"
                      params={{ slug: "architecture-trip-to-chicago" }}
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Chicago — Frank Lloyd Wright y Rascacielos
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/trips/$slug"
                      params={{ slug: "architecture-trip-to-helsinki-alvar-aalto" }}
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Finlandia — Arquitectura de Alvar Aalto
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/trips/$slug"
                      params={{ slug: "architectural-trip-to-brazil" }}
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Brasil — Inhotim y Oscar Niemeyer
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Custom Travel & Services */}
              <div className="space-y-4">
                <h4 className="text-sm md:text-base font-extrabold uppercase tracking-wider text-[#f05d3b] border-b border-neutral-800 pb-2">
                  Servicios y Planificación
                </h4>
                <ul className="space-y-2.5 text-sm md:text-base text-neutral-200 font-medium">
                  <li>
                    <Link
                      to="/make-your-own-trip"
                      className="hover:text-[#f05d3b] transition-colors flex items-center justify-between group py-1"
                    >
                      <span className="font-bold text-white group-hover:text-[#f05d3b]">
                        Diseña Tu Propio Viaje
                      </span>
                      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-[#f05d3b] transition-colors" />
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/services"
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Grupos Privados y Colegios de Arquitectos
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/services"
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Universidades y Programas Académicos
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/club"
                      className="hover:text-[#f05d3b] transition-colors block py-1 font-bold text-white"
                    >
                      CLUB Viajes de Arquitectura
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#f05d3b] transition-colors block py-1">
                      Sobre Artchitectours
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/contact"
                      className="hover:text-[#f05d3b] transition-colors block py-1"
                    >
                      Contacto y Consultas
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/legal-note"
                      className="hover:text-[#f05d3b] transition-colors block py-1 font-semibold text-neutral-300"
                    >
                      Aviso Legal y Condiciones
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 4: Call Center */}
              <div className="space-y-4">
                <h4 className="text-sm md:text-base font-extrabold uppercase tracking-wider text-[#f05d3b] border-b border-neutral-800 pb-2 flex items-center justify-between">
                  <span>Call Center</span>
                  <Phone className="w-4 h-4 text-[#f05d3b]" />
                </h4>
                <p className="text-xs text-neutral-300">
                  Atención telefónica directa y soporte internacional para viajeros:
                </p>
                <ul className="space-y-1.5 text-xs md:text-sm font-medium">
                  {CALL_CENTER_NUMBERS.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between py-1 border-b border-neutral-800/60 hover:border-neutral-700"
                    >
                      <span className="text-neutral-400 font-mono text-[11px] uppercase tracking-wider">
                        {item.country}
                      </span>
                      <a
                        href={item.href}
                        target={item.isWa ? "_blank" : undefined}
                        rel={item.isWa ? "noopener noreferrer" : undefined}
                        className="text-white hover:text-[#f05d3b] transition-colors font-mono font-bold text-xs"
                      >
                        {item.num}
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-2 text-[11px] text-neutral-400 pt-1">
                  <Clock className="w-3.5 h-3.5 text-[#f05d3b] shrink-0" />
                  <span>Lun – Vie: 09:00 – 19:00 CET</span>
                </div>
              </div>
            </div>

            {/* 4. BASELINE UTILITY STRIP: SOCIAL CHANNELS */}
            <div className="mt-8 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="text-xs md:text-sm text-neutral-400 font-medium">
                {copyright || DEFAULT_COPYRIGHT} · Agencia Internacional de Viajes
              </div>

              {/* Social Channels */}
              <div className="flex items-center gap-3.5">
                <span className="text-sm md:text-base font-bold uppercase tracking-wider text-neutral-100 mr-1">
                  Síguenos:
                </span>
                {[
                  {
                    name: "LinkedIn",
                    href: "https://linkedin.com/company/artchitectours",
                    icon: LinkedInIcon,
                    hoverClass: "hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white",
                  },
                  {
                    name: "Instagram",
                    href: "https://instagram.com/artchitectours",
                    icon: InstagramIcon,
                    hoverClass: "hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white",
                  },
                  {
                    name: "Facebook",
                    href: "https://facebook.com/artchitectours",
                    icon: FacebookIcon,
                    hoverClass: "hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white",
                  },
                  {
                    name: "YouTube",
                    href: "https://youtube.com/@artchitectours",
                    icon: YoutubeIcon,
                    hoverClass: "hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white",
                  },
                ].map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.name}
                      className={`w-11 h-11 md:w-12 md:h-12 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-100 ${social.hoverClass} flex items-center justify-center transition-all duration-200 shadow-md hover:scale-110`}
                    >
                      <Icon className="w-5.5 h-5.5 md:w-6 md:h-6" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. PERSISTENT FIXED FOOTER BAR */}
      <div className="bg-[var(--ink)] text-[var(--paper)] h-[84px] md:h-[96px] px-6 md:px-12 flex items-center justify-between relative border-t border-neutral-800">
        {/* Left: Sole Brand Logo */}
        <Link to="/" className="flex items-center" aria-label="Artchitectours Inicio">
          <Logo className="h-11 md:h-14 w-auto text-white" />
        </Link>

        {/* Center: Expand/Collapse Toggle Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          type="button"
          aria-label={isExpanded ? "Contraer detalles del pie de página" : "Expandir detalles del pie de página"}
          className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-5 sm:px-6 py-2.5 md:py-3 rounded-full border-2 border-[#f05d3b] bg-black text-[#f05d3b] hover:bg-[#f05d3b] hover:text-white transition-all duration-200 cursor-pointer shadow-lg group"
        >
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">
            {isExpanded ? "Menos Info" : "Más Info"}
          </span>
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-y-0.5" />
          ) : (
            <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:-translate-y-0.5" />
          )}
        </button>

        {/* Right: Copyright & Legal Note */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm md:text-base font-medium uppercase tracking-tight text-neutral-200 text-right">
          <Link
            to="/legal-note"
            className="hover:text-[#f05d3b] transition-colors underline decoration-neutral-600 underline-offset-4"
          >
            Aviso Legal
          </Link>
          <span className="text-neutral-600">|</span>
          <span>{copyright || DEFAULT_COPYRIGHT}</span>
        </div>
      </div>
    </footer>
  );
}
