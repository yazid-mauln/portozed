"use client";

interface TechLogoProps {
  id: string;
  className?: string;
}

export function TechLogo({ id, className = "h-7 w-7 shrink-0" }: TechLogoProps) {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.6" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "nextjs":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M8.5 16V8.5L16.8 18.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M15.5 8.5V13.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "typescript":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M6.8 11.2H12M9.4 11.2V17.2M17.5 12.2C17.1 11.4 16.3 11 15.3 11C14.1 11 13.4 11.6 13.4 12.4C13.4 13.3 14.2 13.7 15.4 14C16.8 14.3 17.7 14.8 17.7 15.9C17.7 16.9 16.7 17.5 15.4 17.5C14.2 17.5 13.3 17 12.9 16.1"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "laravel":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3.5 6.8L7.5 4.5L11.5 6.8V14.8L15.5 12.5V8.5L19.5 6.2L21 7.1V13.8L15.5 17L11.5 19.3L3.5 14.7V6.8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 6.8L7.5 9.1L11.5 6.8M7.5 9.1V17M15.5 12.5L19.5 14.8"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "php":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12" rx="10" ry="6.2" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M6.4 14.2L7.3 9.8H9.2C10 9.8 10.4 10.2 10.3 11C10.1 11.9 9.5 12.3 8.6 12.3H6.9M11.1 14.2L12 9.8M11.6 11.8H13.6L14 9.8M13.6 11.8L13.1 14.2M15.3 14.2L16.2 9.8H18.1C18.9 9.8 19.3 10.2 19.2 11C19 11.9 18.4 12.3 17.5 12.3H15.8"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "nodejs":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8L20 7.4V16.6L12 21.2L4 16.6V7.4L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.5V9.5L14.5 14.5V9.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "python":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3.5C8.5 3.5 8.5 5.3 8.5 5.3V7.8H14.5V8.8H7.2C7.2 8.8 4 8.5 4 12.2C4 15.8 6.8 15.6 6.8 15.6H8.4V13.4C8.4 13.4 8.3 11.4 10.4 11.4H14.2C14.2 11.4 16 11.4 16 9.5V5.6C16 5.6 16.2 3.5 12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 20.5C15.5 20.5 15.5 18.7 15.5 18.7V16.2H9.5V15.2H16.8C16.8 15.2 20 15.5 20 11.8C20 8.2 17.2 8.4 17.2 8.4H15.6V10.6C15.6 10.6 15.7 12.6 13.6 12.6H9.8C9.8 12.6 8 12.6 8 14.5V18.4C8 18.4 7.8 20.5 12 20.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="10.4" cy="5.8" r="0.9" fill="currentColor" />
          <circle cx="13.6" cy="18.2" r="0.9" fill="currentColor" />
        </svg>
      );
    case "c":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8L20 7.4V16.6L12 21.2L4 16.6V7.4L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M15.4 9.5C14.6 8.6 13.4 8.1 12.1 8.1C9.8 8.1 8.1 9.8 8.1 12C8.1 14.2 9.8 15.9 12.1 15.9C13.4 15.9 14.6 15.4 15.4 14.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mysql":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6.2" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M4.5 6.2V17.8C4.5 19.5 7.9 20.8 12 20.8C16.1 20.8 19.5 19.5 19.5 17.8V6.2"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M4.5 12C4.5 13.7 7.9 15 12 15C16.1 15 19.5 13.7 19.5 12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );
    case "linux":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="15" rx="3" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M7.5 10L10.5 12.2L7.5 14.5M12.5 14.5H16.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "vscode":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M16.5 3.5L20.5 5.4V18.6L16.5 20.5L8.2 12.8L4.8 15.4L3.5 14.2V9.8L4.8 8.6L8.2 11.2L16.5 3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M16.5 3.5V20.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );
    case "dbeaver":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <ellipse cx="12" cy="9.2" rx="4.5" ry="1.8" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M7.5 9.2V14.8C7.5 15.8 9.5 16.6 12 16.6C14.5 16.6 16.5 15.8 16.5 14.8V9.2"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M9 19C4.5 20.2 4.5 16.8 3 16.2M15 21V17.4C15 16.3 14.6 15.6 14 15.1C17.1 14.8 20.4 13.6 20.4 8.4C20.4 7 19.9 5.9 19 5C19.2 4.6 19.6 3.2 18.9 1.5C18.9 1.5 17.8 1.2 15.2 2.9C13.1 2.3 10.9 2.3 8.8 2.9C6.2 1.2 5.1 1.5 5.1 1.5C4.4 3.2 4.8 4.6 5 5C4.1 5.9 3.6 7 3.6 8.4C3.6 13.6 6.9 14.8 10 15.1C9.4 15.6 9 16.3 9 17.4V21"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "postman":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8.8" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M15.8 8.2L9.5 12L12.3 14.5L15.8 8.2Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M8.2 15.8L10.4 13.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "figma":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 3.5H12V9H9.5C8 9 6.8 7.8 6.8 6.25C6.8 4.7 8 3.5 9.5 3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M12 3.5H14.5C16 3.5 17.2 4.7 17.2 6.25C17.2 7.8 16 9 14.5 9H12V3.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="14.6" cy="11.75" r="2.7" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M9.5 9H12V14.5H9.5C8 14.5 6.8 13.3 6.8 11.75C6.8 10.2 8 9 9.5 9Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M9.5 14.5H12V17.25C12 18.8 10.8 20 9.25 20C7.8 20 6.8 18.8 6.8 17.25C6.8 15.7 8 14.5 9.5 14.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      );
    case "tailwind":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 10.2C5.6 7.5 7.4 6.2 9.8 6.2C12.8 6.2 13.6 8.4 15.3 8.8C16.8 9.1 18.1 8.5 19.5 6.8C18.4 9.5 16.6 10.8 14.2 10.8C11.2 10.8 10.4 8.6 8.7 8.2C7.2 7.9 5.9 8.5 4.5 10.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 16.8C5.6 14.1 7.4 12.8 9.8 12.8C12.8 12.8 13.6 15 15.3 15.4C16.8 15.7 18.1 15.1 19.5 13.4C18.4 16.1 16.6 17.4 14.2 17.4C11.2 17.4 10.4 15.2 8.7 14.8C7.2 14.5 5.9 15.1 4.5 16.8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "restapi":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7.5 8L3.5 12L7.5 16M16.5 8L20.5 12L16.5 16M13.5 5.5L10.5 18.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "iot":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M7.5 7.5C5.5 9.5 5.5 14.5 7.5 16.5M16.5 7.5C18.5 9.5 18.5 14.5 16.5 16.5M4.8 4.8C1.8 8 1.8 16 4.8 19.2M19.2 4.8C22.2 8 22.2 16 19.2 19.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
  }
}
