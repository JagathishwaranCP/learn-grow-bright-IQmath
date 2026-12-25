import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type UserRole = "student" | "mentor" | "organizer" | "admin";
export type PlanId = "free" | "pro" | "pro-plus";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  college: string;
  interests: string[];
  goals: string;
  onboarded: boolean;
  plan: PlanId;
  photo: string;
  bio: string;
  skills: string;
  isPublic: boolean;
  handle: string;
}

interface SessionValue {
  ready: boolean;
  user: UserProfile | null;
  signup: (name: string, email: string, password: string, remember?: boolean) => Promise<string | null>;
  login: (email: string, password: string, remember?: boolean) => Promise<string | null>;
  logout: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  deleteAccount: () => void;
  loginWithGoogle: (remember?: boolean) => Promise<string | null>;
  listUsers: () => UserProfile[];
  findUserByEmail: (email: string) => UserProfile | null;
  findPublicUser: (handle: string) => UserProfile | null;
  adminUpdateUser: (id: string, patch: Pick<UserProfile, "name" | "role" | "plan" | "college">) => string | null;
  adminDeleteUser: (id: string) => string | null;
  adminCreateUser: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    plan: PlanId;
    college: string;
  }) => Promise<string | null>;
  adminResetPassword: (id: string, password: string) => Promise<string | null>;
}

const USERS_KEY = "iqmath.users";
const SESSION_KEY = "iqmath.session";

export const DEMO_EMAIL = "asha.demo@iqmath.test";
export const DEMO_PASSWORD = "learn123";
export const DEMO_USER_ID = "demo-asha";
export const GOOGLE_EMAIL = "google.learner@iqmath.test";
const GOOGLE_USER_ID = "google-learner";

const SessionContext = createContext<SessionValue>({
  ready: true,
  user: null,
  signup: async () => "Session is not ready.",
  login: async () => "Session is not ready.",
  logout: () => undefined,
  updateProfile: () => undefined,
  deleteAccount: () => undefined,
  loginWithGoogle: async () => "Session is not ready.",
  listUsers: () => [],
  findUserByEmail: () => null,
  findPublicUser: () => null,
  adminUpdateUser: () => "Admin tools are unavailable.",
  adminDeleteUser: () => "Admin tools are unavailable.",
  adminCreateUser: async () => "Admin tools are unavailable.",
  adminResetPassword: async () => "Admin tools are unavailable.",
});

async function hashPassword(password: string) {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function isUserProfile(value: unknown): value is UserProfile {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    "email" in value &&
    "name" in value &&
    "passwordHash" in value &&
    typeof value.id === "string" &&
    typeof value.email === "string" &&
    typeof value.name === "string" &&
    typeof value.passwordHash === "string"
  );
}

function slugHandle(value: string) {
  const handle = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return handle || "learner";
}

function uniqueHandle(users: UserProfile[], base: string, ignoreId?: string) {
  let handle = slugHandle(base);
  let index = 2;
  while (users.some((entry) => entry.handle === handle && entry.id !== ignoreId)) {
    handle = `${slugHandle(base)}-${index}`;
    index += 1;
  }
  return handle;
}

function normalizeUser(value: UserProfile, users: UserProfile[]): UserProfile {
  const handle = value.handle || uniqueHandle(users, value.name || value.email, value.id);
  return { ...value, handle };
}

function readUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const users = parsed.filter(isUserProfile);
    return users.map((user) => normalizeUser(user, users));
  } catch {
    return [];
  }
}

function writeUsers(users: UserProfile[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readSessionId() {
  return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
}

function writeSessionId(id: string, remember: boolean) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) localStorage.setItem(SESSION_KEY, id);
  else sessionStorage.setItem(SESSION_KEY, id);
}

function clearSessionId() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

function sessionIsRemembered() {
  return Boolean(localStorage.getItem(SESSION_KEY));
}

function blankProfile(partial: Pick<UserProfile, "id" | "name" | "email" | "passwordHash" | "role" | "handle">): UserProfile {
  return {
    college: "",
    interests: [],
    goals: "",
    onboarded: false,
    plan: "free",
    photo: "",
    bio: "",
    skills: "",
    isPublic: false,
    ...partial,
  };
}

async function ensureSeedUsers() {
  const users = readUsers();
  let changed = false;
  if (!users.some((entry) => entry.email === DEMO_EMAIL)) {
    users.push({
      ...blankProfile({
        id: DEMO_USER_ID,
        name: "Asha Demo",
        email: DEMO_EMAIL,
        passwordHash: await hashPassword(DEMO_PASSWORD),
        role: "student",
        handle: "asha-demo",
      }),
      college: "IQmath Demo College",
      interests: ["Quant", "Coding"],
      goals: "Practise aptitude and prepare for campus hiring.",
      onboarded: true,
      bio: "Sample learner practising aptitude, coding and campus challenges.",
      skills: "Quant, Python, Interview prep",
      isPublic: true,
    });
    changed = true;
  } else {
    const demo = users.find((entry) => entry.email === DEMO_EMAIL);
    if (demo) {
      if (!demo.handle) {
        demo.handle = "asha-demo";
        changed = true;
      }
      if (!demo.isPublic) {
        demo.isPublic = true;
        changed = true;
      }
      if (!demo.college) {
        demo.college = "IQmath Demo College";
        changed = true;
      }
      if (!demo.bio) {
        demo.bio = "Sample learner practising aptitude, coding and campus challenges.";
        changed = true;
      }
      if (!demo.skills) {
        demo.skills = "Quant, Python, Interview prep";
        changed = true;
      }
      if (!demo.goals) {
        demo.goals = "Practise aptitude and prepare for campus hiring.";
        changed = true;
      }
      if (demo.interests.length === 0) {
        demo.interests = ["Quant", "Coding"];
        changed = true;
      }
    }
  }
  if (changed) writeUsers(users);
}

function publicUser(user: UserProfile): UserProfile {
  return { ...user, passwordHash: "" };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    void ensureSeedUsers()
      .catch(() => undefined)
      .then(() => {
        const id = readSessionId();
        const found = readUsers().find((entry) => entry.id === id);
        setUser(found ? publicUser(found) : null);
        setReady(true);
      });
  }, []);

  const persist = useCallback((next: UserProfile, remember = true) => {
    const users = readUsers();
    const index = users.findIndex((entry) => entry.id === next.id);
    const stored = users[index];
    const merged = stored
      ? { ...next, passwordHash: stored.passwordHash, handle: next.handle || stored.handle }
      : next;
    if (index >= 0) users[index] = merged;
    else users.push(merged);
    writeUsers(users);
    writeSessionId(merged.id, remember);
    setUser(publicUser(merged));
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string, remember = true) => {
      await ensureSeedUsers();
      const users = readUsers();
      if (users.some((entry) => entry.email.toLowerCase() === email.toLowerCase())) {
        return "An account with this email already exists.";
      }
      if (password.length < 6) return "Use at least 6 characters for the password.";
      const created: UserProfile = blankProfile({
        id: crypto.randomUUID(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash: await hashPassword(password),
        role: "student",
        handle: uniqueHandle(users, name || email),
      });
      persist(created, remember);
      return null;
    },
    [persist],
  );

  const login = useCallback(async (email: string, password: string, remember = true) => {
    await ensureSeedUsers();
    const found = readUsers().find((entry) => entry.email === email.trim().toLowerCase());
    if (!found) return "No account found for that email.";
    const passwordHash = await hashPassword(password);
    if (found.passwordHash !== passwordHash) return "Incorrect password.";
    writeSessionId(found.id, remember);
    setUser(publicUser(found));
    return null;
  }, []);

  const logout = useCallback(() => {
    clearSessionId();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      if (!user) return;
      persist({ ...user, ...patch, passwordHash: "" }, sessionIsRemembered());
    },
    [persist, user],
  );

  const deleteAccount = useCallback(() => {
    if (!user) return;
    writeUsers(readUsers().filter((entry) => entry.id !== user.id));
    clearSessionId();
    setUser(null);
  }, [user]);

  const loginWithGoogle = useCallback(async (remember = true) => {
    await ensureSeedUsers();
    const users = readUsers();
    const existing = users.find((entry) => entry.email === GOOGLE_EMAIL);
    if (existing) {
      writeSessionId(existing.id, remember);
      setUser(publicUser(existing));
      return null;
    }
    const created = blankProfile({
      id: GOOGLE_USER_ID,
      name: "Google Learner",
      email: GOOGLE_EMAIL,
      passwordHash: await hashPassword(crypto.randomUUID()),
      role: "student",
      handle: uniqueHandle(users, "google-learner"),
    });
    persist(created, remember);
    return null;
  }, [persist]);

  const listUsers = useCallback(() => readUsers().map(publicUser), []);

  const findUserByEmail = useCallback((email: string) => {
    const found = readUsers().find((entry) => entry.email === email.trim().toLowerCase());
    return found ? publicUser(found) : null;
  }, []);

  const findPublicUser = useCallback(
    (handle: string) => {
      const found = readUsers().find((entry) => entry.handle === handle);
      if (!found) return null;
      if (!found.isPublic && user?.id !== found.id) return null;
      return publicUser(found);
    },
    [user],
  );

  const adminUpdateUser = useCallback(
    (id: string, patch: Pick<UserProfile, "name" | "role" | "plan" | "college">) => {
      const users = readUsers();
      const target = users.find((entry) => entry.id === id);
      if (!target) return "User not found.";
      const nextUsers = users.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              name: patch.name.trim() || entry.name,
              role: patch.role,
              plan: patch.plan,
              college: patch.college,
            }
          : entry,
      );
      writeUsers(nextUsers);
      if (user?.id === id) {
        const next = nextUsers.find((entry) => entry.id === id);
        if (next) setUser(publicUser(next));
      }
      return null;
    },
    [user],
  );

  const adminDeleteUser = useCallback(
    (id: string) => {
      if (user?.id === id) return "You cannot delete the signed-in learner from this list.";
      const users = readUsers();
      const target = users.find((entry) => entry.id === id);
      if (!target) return "User not found.";
      writeUsers(users.filter((entry) => entry.id !== id));
      return null;
    },
    [user],
  );

  const adminCreateUser = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
      plan: PlanId;
      college: string;
    }) => {
      await ensureSeedUsers();
      const users = readUsers();
      if (users.some((entry) => entry.email.toLowerCase() === input.email.trim().toLowerCase())) {
        return "An account with this email already exists.";
      }
      if (input.password.length < 6) return "Use at least 6 characters for the password.";
      if (!input.name.trim() || !input.email.trim()) return "Name and email are required.";
      users.push({
        ...blankProfile({
          id: crypto.randomUUID(),
          name: input.name.trim(),
          email: input.email.trim().toLowerCase(),
          passwordHash: await hashPassword(input.password),
          role: input.role,
          handle: uniqueHandle(users, input.name || input.email),
        }),
        college: input.college.trim(),
        plan: input.plan,
        onboarded: true,
      });
      writeUsers(users);
      return null;
    },
    [],
  );

  const adminResetPassword = useCallback(async (id: string, password: string) => {
    if (password.length < 6) return "Use at least 6 characters for the password.";
    const users = readUsers();
    const target = users.find((entry) => entry.id === id);
    if (!target) return "User not found.";
    const nextHash = await hashPassword(password);
    writeUsers(users.map((entry) => (entry.id === id ? { ...entry, passwordHash: nextHash } : entry)));
    return null;
  }, []);

  const value = useMemo(
    () => ({
      ready,
      user,
      signup,
      login,
      logout,
      updateProfile,
      deleteAccount,
      loginWithGoogle,
      listUsers,
      findUserByEmail,
      findPublicUser,
      adminUpdateUser,
      adminDeleteUser,
      adminCreateUser,
      adminResetPassword,
    }),
    [
      ready,
      user,
      signup,
      login,
      logout,
      updateProfile,
      deleteAccount,
      loginWithGoogle,
      listUsers,
      findUserByEmail,
      findPublicUser,
      adminUpdateUser,
      adminDeleteUser,
      adminCreateUser,
      adminResetPassword,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
