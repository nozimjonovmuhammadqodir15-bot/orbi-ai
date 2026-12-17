import { initializeApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  User as FbUser,
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";
import type { ChatSession } from "./types";

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Firestore with database ID if configured
const firestoreDbId = (firebaseConfig as Record<string, string | undefined>).firestoreDatabaseId;
export const db = firestoreDbId ? getFirestore(app, firestoreDbId) : getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

// Standardized Firestore OperationType enum & error diagnostic helper
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection verification test on boot
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("the client is offline")
    ) {
      console.error(
        "Firebase bilan aloqa uzilgan yoki konfiguratsiya notöğri (client offline)."
      );
    }
    return false;
  }
}

if (typeof window !== "undefined") {
  void testConnection();
}

// Google Workspace OAuth Scopes (Gmail read/send, Google Docs, Google Drive read)
export const WORKSPACE_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/documents",
  "https://www.googleapis.com/auth/drive.readonly",
];

// Strictly in-memory OAuth access token cache
let cachedWorkspaceToken: string | null = null;
let cachedWorkspaceEmail: string | null = null;

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceToken;
}

export function getWorkspaceConnectedEmail(): string | null {
  return cachedWorkspaceEmail;
}

export function clearWorkspaceAccessToken(): void {
  cachedWorkspaceToken = null;
  cachedWorkspaceEmail = null;
}

onAuthStateChanged(auth, (fbUser) => {
  if (!fbUser) {
    cachedWorkspaceToken = null;
    cachedWorkspaceEmail = null;
  }
});

export async function connectGoogleWorkspaceAccount(): Promise<{
  email: string;
  displayName: string;
  photoURL?: string;
  accessToken: string;
}> {
  const workspaceProvider = new GoogleAuthProvider();
  workspaceProvider.setCustomParameters({ prompt: "consent select_account" });
  for (const scope of WORKSPACE_SCOPES) {
    workspaceProvider.addScope(scope);
  }
  const result = await signInWithPopup(auth, workspaceProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error("Google Workspace kiriş tokeni olinmadi. Qaytadan urinib köring.");
  }
  cachedWorkspaceToken = credential.accessToken;
  cachedWorkspaceEmail = result.user.email || "";
  return {
    email: result.user.email || "",
    displayName: result.user.displayName || result.user.email || "Google Account",
    photoURL: result.user.photoURL || undefined,
    accessToken: credential.accessToken,
  };
}

export type SubscriptionPlan = "free" | "pro" | "plus" | "vip";

export interface PlanDetails {
  name: string;
  dailyLimit: number;
  maxChars: number;
  badgeColor: string;
  priceUzs: string;
}

export const PLAN_CONFIG: Record<SubscriptionPlan, PlanDetails> = {
  free: {
    name: "Free",
    dailyLimit: 10,
    maxChars: 500,
    badgeColor: "bg-slate-700/80 text-slate-200 border-slate-600",
    priceUzs: "0 söm / oy",
  },
  pro: {
    name: "Pro",
    dailyLimit: 50,
    maxChars: 1500,
    badgeColor: "bg-blue-600/20 text-blue-400 border-blue-500/40",
    priceUzs: "39,000 söm / oy",
  },
  plus: {
    name: "Plus",
    dailyLimit: 150,
    maxChars: 3000,
    badgeColor: "bg-purple-600/20 text-purple-400 border-purple-500/40",
    priceUzs: "79,000 söm / oy",
  },
  vip: {
    name: "VIP",
    dailyLimit: 500,
    maxChars: 6000,
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/40",
    priceUzs: "149,000 söm / oy",
  },
};

export interface FirebaseUserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: SubscriptionPlan;
  messagesToday: number;
  lastResetDate: string; // YYYY-MM-DD
  role: "user" | "admin";
  createdAt: any;
  updatedAt: any;
}

export function getTodayDateString(): string {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

const ADMIN_EMAILS = [
  "rizayevasayyora9494@gmail.com",
  "nozimjonovmuhammadqodir15@gmail.com",
  "nozimjonovmuhammadqodir15@gamil.com",
];

function sanitizeDocId(rawId: string): string {
  const cleaned = String(rawId || "").replace(/[^a-zA-Z0-9_\-]/g, "_").slice(0, 120);
  return cleaned || "doc_" + Date.now();
}

export async function syncUserProfile(fbUser: FbUser): Promise<FirebaseUserProfile> {
  const safeUid = fbUser.uid;
  const path = `users/${safeUid}`;
  const userRef = doc(db, "users", safeUid);
  const today = getTodayDateString();
  const isAdmin = ADMIN_EMAILS.includes((fbUser.email || "").toLowerCase()) && fbUser.emailVerified;

  try {
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      const displayName = (fbUser.displayName || fbUser.email?.split("@")[0] || "Foydalanuvçi").slice(0, 120);
      const newProfilePayload: Record<string, any> = {
        uid: safeUid,
        email: (fbUser.email || "").slice(0, 254),
        displayName,
        plan: isAdmin ? "vip" : "free",
        messagesToday: 0,
        lastResetDate: today,
        role: isAdmin ? "admin" : "user",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (fbUser.photoURL) {
        newProfilePayload.photoURL = fbUser.photoURL.slice(0, 1000);
      }

      if (fbUser.emailVerified) {
        await setDoc(userRef, newProfilePayload);
      }
      return {
        ...newProfilePayload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as FirebaseUserProfile;
    }

    const existing = snap.data() as FirebaseUserProfile;
    let needsUpdate = false;
    const updates: Record<string, any> = {
      updatedAt: serverTimestamp(),
    };

    if (existing.lastResetDate !== today) {
      updates.messagesToday = 0;
      updates.lastResetDate = today;
      needsUpdate = true;
    }

    if (isAdmin && (existing.role !== "admin" || existing.plan !== "vip")) {
      updates.role = "admin";
      updates.plan = "vip";
      needsUpdate = true;
    }

    if (fbUser.displayName && fbUser.displayName.slice(0, 120) !== existing.displayName) {
      updates.displayName = fbUser.displayName.slice(0, 120);
      needsUpdate = true;
    }

    if (fbUser.photoURL && fbUser.photoURL.slice(0, 1000) !== existing.photoURL) {
      updates.photoURL = fbUser.photoURL.slice(0, 1000);
      needsUpdate = true;
    }

    if (needsUpdate && fbUser.emailVerified) {
      await updateDoc(userRef, updates);
      return {
        ...existing,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }

    return existing;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPlanByAdmin(targetUid: string, newPlan: SubscriptionPlan): Promise<void> {
  const path = `users/${targetUid}`;
  const userRef = doc(db, "users", targetUid);
  try {
    await updateDoc(userRef, {
      plan: newPlan,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllUsers(): Promise<FirebaseUserProfile[]> {
  try {
    const usersRef = collection(db, "users");
    const snap = await getDocs(usersRef);
    const list: FirebaseUserProfile[] = [];
    snap.forEach((docSnap) => {
      list.push(docSnap.data() as FirebaseUserProfile);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "users");
  }
}

// ========================================================
// FIRESTORE PERSISTENCE FOR CHATS, MEMORIES, CREATIONS & GAMES
// ========================================================

function sanitizeMessagesForFirestore(messages: ChatSession["messages"]) {
  return messages.slice(-100).map((m) => {
    const cleanMsg: Record<string, any> = {
      id: String(m.id || "").slice(0, 128),
      role: m.role === "user" ? "user" : "assistant",
      content: String(m.content || "").slice(0, 15000),
      timestamp: Number(m.timestamp || Date.now()),
    };
    if (m.mode) cleanMsg.mode = String(m.mode);
    if (m.model) cleanMsg.model = String(m.model);
    if (Array.isArray(m.sources) && m.sources.length > 0) {
      cleanMsg.sources = m.sources.slice(0, 12).map((s: any) => ({
        title: String(s?.title || "Manba").slice(0, 200),
        uri: String(s?.uri || "").slice(0, 1000),
      }));
    }
    if (Array.isArray(m.mapsSources) && m.mapsSources.length > 0) {
      cleanMsg.mapsSources = m.mapsSources.slice(0, 12).map((s: any) => ({
        title: String(s?.title || "Xarita").slice(0, 200),
        uri: String(s?.uri || "").slice(0, 1000),
      }));
    }
    if (m.generatedImage && m.generatedImage.url && !m.generatedImage.url.startsWith("data:")) {
      cleanMsg.generatedImage = {
        url: String(m.generatedImage.url).slice(0, 2000),
        prompt: String(m.generatedImage.prompt || "").slice(0, 500),
        aspectRatio: String(m.generatedImage.aspectRatio || "1:1").slice(0, 16),
      };
    }
    return cleanMsg;
  });
}

const ALLOWED_CHAT_MODES = new Set([
  "general",
  "web_search",
  "deep_search",
  "agent",
  "computer_use",
  "code",
  "data_analysis",
  "video_search",
  "maps_grounding",
]);

export async function syncChatSessionToFirestore(session: ChatSession): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const chatId = sanitizeDocId(session.id);
  const path = `chats/${chatId}`;
  const ref = doc(db, "chats", chatId);

  try {
    const snap = await getDoc(ref);
    const sanitizedMessages = sanitizeMessagesForFirestore(session.messages);
    const title = (session.title || "Yangi suhbat").trim().slice(0, 160) || "Yangi suhbat";
    const mode = ALLOWED_CHAT_MODES.has(String(session.mode || "general"))
      ? String(session.mode)
      : "general";

    if (!snap.exists()) {
      await setDoc(ref, {
        id: chatId,
        userId: user.uid,
        title,
        mode,
        model: (session.model || "orbi-3.8-flash").slice(0, 64),
        messages: sanitizedMessages,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title,
        mode,
        model: (session.model || "orbi-3.8-flash").slice(0, 64),
        messages: sanitizedMessages,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserChatsFromFirestore(): Promise<ChatSession[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  try {
    const q = query(collection(db, "chats"), where("userId", "==", user.uid));
    const snap = await getDocs(q);
    const sessions: ChatSession[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const createdAtMs =
        typeof data.createdAt?.toMillis === "function"
          ? data.createdAt.toMillis()
          : Number(data.createdAt || Date.now());
      sessions.push({
        id: String(data.id || docSnap.id),
        title: String(data.title || "Suhbat"),
        createdAt: createdAtMs,
        mode: (data.mode || "general") as ChatSession["mode"],
        model: data.model,
        messages: Array.isArray(data.messages) ? data.messages : [],
      });
    });
    return sessions.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "chats");
  }
}

export async function deleteChatSessionFromFirestore(sessionId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const chatId = sanitizeDocId(sessionId);
  try {
    await deleteDoc(doc(db, "chats", chatId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `chats/${chatId}`);
  }
}

const ALLOWED_MEMORY_CATEGORIES = new Set(["profile", "interest", "preference", "goal", "fact"]);

export async function syncMemoryToFirestore(memory: {
  id: string;
  text: string;
  category: "profile" | "interest" | "preference" | "goal" | "fact";
  isActive: boolean;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const cleanText = String(memory.text || "").trim().slice(0, 500);
  if (!cleanText) return;
  const cleanCategory = ALLOWED_MEMORY_CATEGORIES.has(memory.category) ? memory.category : "fact";
  const memoryId = sanitizeDocId(memory.id);
  const path = `memories/${memoryId}`;
  const ref = doc(db, "memories", memoryId);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: memoryId,
        userId: user.uid,
        text: cleanText,
        category: cleanCategory,
        isActive: Boolean(memory.isActive),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        text: cleanText,
        category: cleanCategory,
        isActive: Boolean(memory.isActive),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCreationMetadataToFirestore(creation: {
  type: "image" | "video" | "music" | "3d";
  prompt: string;
  model: string;
  aspectRatio?: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const creationId = sanitizeDocId(`cre_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const path = `creations/${creationId}`;
  try {
    await setDoc(doc(db, "creations", creationId), {
      id: creationId,
      userId: user.uid,
      type: creation.type,
      prompt: creation.prompt.slice(0, 1000) || "Orbi AI Studio",
      model: creation.model.slice(0, 80) || "gemini",
      ...(creation.aspectRatio ? { aspectRatio: creation.aspectRatio.slice(0, 16) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface GameScoreRecord {
  id: string;
  userId: string;
  playerName: string;
  gameMode: "orbital_defense" | "nebula_dash";
  score: number;
  wave: number;
}

export async function saveGameScoreToFirestore(params: {
  playerName: string;
  gameMode: "orbital_defense" | "nebula_dash";
  score: number;
  wave: number;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const scoreId = sanitizeDocId(`${user.uid}_${params.gameMode}`);
  const path = `game_scores/${scoreId}`;
  const ref = doc(db, "game_scores", scoreId);
  const clampedScore = Math.max(0, Math.min(10000000, Math.floor(params.score)));
  const clampedWave = Math.max(1, Math.min(10000, Math.floor(params.wave)));
  const safePlayer = (params.playerName || user.displayName || "Öyinçi").slice(0, 80);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: scoreId,
        userId: user.uid,
        playerName: safePlayer,
        gameMode: params.gameMode,
        score: clampedScore,
        wave: clampedWave,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (clampedScore >= Number(existing.score || 0)) {
        await updateDoc(ref, {
          playerName: safePlayer,
          score: clampedScore,
          wave: Math.max(clampedWave, Number(existing.wave || 1)),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserGameScores(): Promise<GameScoreRecord[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];
  try {
    const q = query(collection(db, "game_scores"), where("userId", "==", user.uid));
    const snap = await getDocs(q);
    const list: GameScoreRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: String(d.id || docSnap.id),
        userId: String(d.userId || user.uid),
        playerName: String(d.playerName || "Öyinçi"),
        gameMode: (d.gameMode === "nebula_dash" ? "nebula_dash" : "orbital_defense"),
        score: Number(d.score || 0),
        wave: Number(d.wave || 1),
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "game_scores");
  }
}
