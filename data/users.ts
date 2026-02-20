export interface User {
  id: string;
  name: string;
  avatar: string;
}

export const currentUser: User = {
  id: "me",
  name: "You",
  avatar: "🍻",
};

export const dgens: User[] = [
  { id: "u1", name: "John", avatar: "🧔" },
  { id: "u2", name: "Ryan", avatar: "😎" },
  { id: "u3", name: "Jack", avatar: "🤙" },
  { id: "u4", name: "Sofia", avatar: "💃" },
  { id: "u5", name: "Marcus", avatar: "🎯" },
  { id: "u6", name: "Priya", avatar: "✨" },
  { id: "u7", name: "Alex", avatar: "🔥" },
  { id: "u8", name: "Nina", avatar: "🌙" },
  { id: "u9", name: "Trev", avatar: "🍺" },
  { id: "u10", name: "Mel", avatar: "🎶" },
  { id: "u11", name: "Diego", avatar: "⚡" },
  { id: "u12", name: "Kira", avatar: "💀" },
];
