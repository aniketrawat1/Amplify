const paths = {
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  compare: "M3 5h7v14H3ZM14 5h7v14h-7Z",
  play: "M7 4 20 12 7 20Z",
  pause: "M6 5h4v14H6ZM14 5h4v14h-4Z",
  bag: "M5 7h14l1 14H4L5 7ZM9 9V6a3 3 0 1 1 6 0v3",
  heart: "M12 21 3.6 12.5C-2 6.5 6.3-1 12 5.8 17.7-1 26 6.5 20.4 12.5Z",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  close: "m6 6 12 12M6 18 18 6",
  down: "m6 9 6 6 6-6",
  check: "m4 12 5 5L20 6",
};
export default function Icon({ name, filled = false }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill={filled ? "currentColor" : "none"}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
