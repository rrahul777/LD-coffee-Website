import React from "react";

export function WhatsAppLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#25D366" />
      <path
        fill="#FFFFFF"
        d="M16.05 7.2c-4.78 0-8.66 3.84-8.66 8.57 0 1.66.48 3.28 1.39 4.68l-.91 3.31 3.41-.89a8.7 8.7 0 0 0 4.77 1.42c4.78 0 8.66-3.84 8.66-8.57 0-4.73-3.88-8.52-8.66-8.52Zm4.97 12.11c-.21.58-1.22 1.11-1.69 1.17-.44.06-1 .09-1.61-.11-.38-.12-.86-.28-1.48-.55-2.61-1.12-4.31-3.75-4.44-3.92-.13-.17-1.06-1.4-1.06-2.67 0-1.27.67-1.89.91-2.15.24-.26.52-.32.69-.32.17 0 .35 0 .5.01.16.01.38-.06.59.45.22.52.74 1.8.8 1.93.07.13.11.28.02.45-.09.17-.13.28-.26.43-.13.15-.27.34-.39.45-.13.13-.26.27-.11.53.15.26.67 1.1 1.44 1.78.99.88 1.83 1.15 2.09 1.28.26.13.41.11.56-.06.15-.17.65-.75.82-1.01.17-.26.35-.22.59-.13.24.09 1.52.71 1.78.84.26.13.43.19.5.3.06.11.06.64-.15 1.22Z"
      />
    </svg>
  );
}

export function FacebookLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M17.85 25.5v-8.66h2.91l.44-3.38h-3.35v-2.16c0-.98.27-1.65 1.68-1.65h1.79V6.63c-.31-.04-1.37-.13-2.61-.13-2.58 0-4.35 1.57-4.35 4.46v2.5h-2.92v3.38h2.92v8.66h3.49Z"
      />
    </svg>
  );
}

export function MessengerLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="msgGrad" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0099FF" />
          <stop offset="60%" stopColor="#A033FF" />
          <stop offset="100%" stopColor="#FF5280" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill="url(#msgGrad)" />
      <path
        fill="#FFFFFF"
        d="M16 7.4c-4.97 0-8.8 3.63-8.8 8.48 0 2.53 1.04 4.78 2.81 6.32.15.13.24.32.25.52l.05 1.63a.7.7 0 0 0 .99.62l1.82-.8c.15-.07.33-.08.49-.04.76.21 1.57.32 2.39.32 4.97 0 8.8-3.63 8.8-8.48 0-4.85-3.83-8.57-8.8-8.57Zm.88 11.41-2.24-2.39-4.37 2.39 4.81-5.1 2.29 2.39 4.32-2.39-4.81 5.1Z"
      />
    </svg>
  );
}

export function InstagramLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="igGrad" cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="10%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="65%" stopColor="#D6249F" />
          <stop offset="95%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#igGrad)" />
      <rect
        x="7.5"
        y="7.5"
        width="17"
        height="17"
        rx="5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
      />
      <circle cx="16" cy="16" r="4.1" stroke="#FFFFFF" strokeWidth="2.1" />
      <circle cx="21.5" cy="10.5" r="1.25" fill="#FFFFFF" />
    </svg>
  );
}

export function GmailLogo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="5" width="28" height="22" rx="4" fill="#FFFFFF" />
      <path fill="#4285F4" d="M4.5 26h4V15.5l-4-3V24a2 2 0 0 0 0 2Z" />
      <path fill="#34A853" d="M23.5 26h4a2 2 0 0 0 0-2V12.5l-4 3V26Z" />
      <path fill="#FBBC04" d="M23.5 9.2v6.3l4-3V9.7a2.4 2.4 0 0 0-4-.5Z" />
      <path fill="#EA4335" d="M8.5 15.5V9.2l7.5 5.6 7.5-5.6v6.3L16 21.1l-7.5-5.6Z" />
      <path fill="#C5221F" d="M4.5 9.7v2.8l4 3V9.2a2.4 2.4 0 0 0-4 .5Z" />
    </svg>
  );
}
