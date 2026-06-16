"use client";

interface UserInfoProps {
  username: string;
  level?: number;
  isDark?: boolean;
}

export function UserInfo({
  username,
  level = 1,
  isDark = true,
}: UserInfoProps) {
  const display =
    username && username.trim().length > 0 ? username.replace(/^@+/, "") : "player";
  return (
    <div className="flex flex-col font-['Montserrat']">
      <span
        className="text-sm font-bold"
        style={{ color: isDark ? "#ffffff" : "#1a1a1a" }}
      >
        {display}
      </span>
    </div>
  );
}
