interface UserAvatarProps {
  userName: string;
  color: string;
}

export function UserAvatar({ userName, color }: UserAvatarProps) {
  return (
    <div
      className="w-12 h-12 flex items-center justify-center font-black text-white text-lg rounded-full transition-all duration-300 group-hover:scale-105"
      style={{
        backgroundColor: color,
      }}
    >
      {userName.charAt(0).toUpperCase()}
    </div>
  );
}
