// Reusable avatar: shows profile photo if uploaded, otherwise initials + color
export default function UserAvatar({ user, size = 'w-9 h-9', textSize = 'text-sm', rounded = 'rounded-full' }) {
  if (user?.avatarImg) {
    return (
      <img
        src={user.avatarImg}
        alt={user.name}
        className={`${size} ${rounded} object-cover flex-shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${size} ${rounded} flex items-center justify-center text-white font-bold ${textSize} flex-shrink-0`}
      style={{ backgroundColor: user?.avatarColor || '#6b7280' }}
    >
      {user?.avatar || '??'}
    </div>
  );
}
