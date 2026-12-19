export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.length === 0 ? "?" : parts.map((part) => part.charAt(0).toUpperCase()).join("");
};
