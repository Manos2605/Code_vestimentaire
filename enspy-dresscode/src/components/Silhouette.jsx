export default function Silhouette({ className }) {
  return (
    <svg
      viewBox="0 0 160 440"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeDasharray="7 6"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="80" cy="34" r="26" />
      <rect x="32" y="74" width="96" height="150" rx="16" />
      <rect x="36" y="232" width="40" height="196" rx="12" />
      <rect x="84" y="232" width="40" height="196" rx="12" />
    </svg>
  );
}
