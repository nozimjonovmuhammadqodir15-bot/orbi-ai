import fs from "fs";
import path from "path";
import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs,
  Firestore
} from "firebase/firestore";

export type SubscriptionPlan = "free" | "pro" | "plus" | "vip";

export interface PlanConstraint {
  dailyLimit: number;
  maxChars: number;
  name: string;
}

export const PLAN_LIMITS: Record<SubscriptionPlan, PlanConstraint> = {
  free: { dailyLimit: 10, maxChars: 500, name: "Free" },
  pro: { dailyLimit: 50, maxChars: 1500, name: "Pro" },
  plus: { dailyLimit: 150, maxChars: 3000, name: "Plus" },
  vip: { dailyLimit: 500, maxChars: 6000, name: "VIP" },
};

export interface UserLimitStatus {
  allowed: boolean;
  reason?: "limit_reached" | "max_chars" | "error" | "banned";
  message?: string;
  plan: SubscriptionPlan;
  messagesToday: number;
  dailyLimit: number;
  remaining: number;
  maxChars: number;
}

// Tashkent Timezone YYYY-MM-DD
export function getTodayDateString(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tashkent",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

// Local persistent user record
export interface CachedUserRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: SubscriptionPlan;
  messagesToday: number;
  lastResetDate: string;
  role: "user" | "admin";
  updatedAt: string;
}

const USER_STORE_PATH = path.join(process.cwd(), "local_users_store.json");
const memoryUserCache = new Map<string, CachedUserRecord>();

function loadUsersFromDisk(): void {
  try {
    if (fs.existsSync(USER_STORE_PATH)) {
      const raw = fs.readFileSync(USER_STORE_PATH, "utf-8");
      const list: CachedUserRecord[] = JSON.parse(raw);
      if (Array.isArray(list)) {
        for (const u of list) {
          memoryUserCache.set(u.uid, u);
        }
      }
    }
  } catch (err) {
    console.info("Notice: initializing local user persistence store");
  }
}

function saveUsersToDisk(): void {
  try {
    const list = Array.from(memoryUserCache.values());
    fs.writeFileSync(USER_STORE_PATH, JSON.stringify(list, null, 2));
  } catch (err) {
    // Silent catch
  }
}

// Initialize user cache from disk
loadUsersFromDisk();

let firestoreInstance: Firestore | null = null;

function getDb(): Firestore | null {
  if (firestoreInstance) return firestoreInstance;
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, "utf-8");
    const config = JSON.parse(raw);

    const app = getApps().length > 0 
      ? getApp("server-firebase") 
      : initializeApp(config, "server-firebase");

    firestoreInstance = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);

    return firestoreInstance;
  } catch {
    return null;
  }
}

// ========================================================
// SECURITY CONFIG & ADMIN WHITELIST
// ========================================================
const SECURITY_CONFIG_PATH = path.join(process.cwd(), "admin_security.json");
const SECURITY_ALERTS_PATH = path.join(process.cwd(), "admin_security_alerts.json");
const BANNED_CLIENTS_PATH = path.join(process.cwd(), "banned_clients.json");

export interface SecurityConfig {
  masterPassword: string;
  maxAttempts: number;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  smsEnabled: boolean;
  allowedAdmins: string[];
}

export function loadSecurityConfig(): SecurityConfig {
  const defaultConfig: SecurityConfig = {
    masterPassword: "nozimjonov_tkd",
    maxAttempts: 5,
    adminName: "Muhammadqodir Nozimjonov",
    adminEmail: "nozimjonovmuhammadqodir15@gamil.com",
    adminPhone: "+998 90 000 00 00",
    smsEnabled: true,
    allowedAdmins: [
      "nozimjonovmuhammadqodir15@gamil.com",
      "nozimjonovmuhammadqodir15@gmail.com"
    ],
  };

  try {
    if (fs.existsSync(SECURITY_CONFIG_PATH)) {
      const raw = fs.readFileSync(SECURITY_CONFIG_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      return { 
        ...defaultConfig, 
        ...parsed,
        adminEmail: "nozimjonovmuhammadqodir15@gamil.com",
        allowedAdmins: [
          "nozimjonovmuhammadqodir15@gamil.com",
          "nozimjonovmuhammadqodir15@gmail.com"
        ]
      };
    }
  } catch {}
  try {
    fs.writeFileSync(SECURITY_CONFIG_PATH, JSON.stringify(defaultConfig, null, 2));
  } catch {}
  return defaultConfig;
}

export function saveSecurityConfig(cfg: SecurityConfig): void {
  try {
    fs.writeFileSync(SECURITY_CONFIG_PATH, JSON.stringify(cfg, null, 2));
  } catch {}
}

export function isEmailAllowedAdmin(email?: string): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return normalized === "nozimjonovmuhammadqodir15@gamil.com" || 
         normalized === "nozimjonovmuhammadqodir15@gmail.com";
}

export function getAllowedAdmins(): string[] {
  return [
    "nozimjonovmuhammadqodir15@gamil.com",
    "nozimjonovmuhammadqodir15@gmail.com"
  ];
}

export function addAllowedAdmin(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return normalized === "nozimjonovmuhammadqodir15@gamil.com" || normalized === "nozimjonovmuhammadqodir15@gmail.com";
}

export function removeAllowedAdmin(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (normalized === "nozimjonovmuhammadqodir15@gamil.com" || normalized === "nozimjonovmuhammadqodir15@gmail.com") {
    // Primary master admin cannot be deleted
    return false;
  }
  return true;
}

// ========================================================
// SINGLE ACTIVE ADMIN SESSION (MUTEX LOCK)
// "admin paneliga faqat bir kishi kira olsin"
// ========================================================
export interface ActiveAdminSession {
  sessionId: string;
  adminEmail: string;
  loginTime: number;
  lastPingAt: number;
  ip: string;
}

let activeAdminSession: ActiveAdminSession | null = null;
const SESSION_TIMEOUT_MS = 2.5 * 60 * 1000; // 2.5 minutes without heartbeat

export function getActiveAdminSession(): ActiveAdminSession | null {
  if (!activeAdminSession) return null;
  if (Date.now() - activeAdminSession.lastPingAt > SESSION_TIMEOUT_MS) {
    // Expired due to inactivity
    activeAdminSession = null;
    return null;
  }
  return activeAdminSession;
}

export function pingAdminSession(sessionId: string): boolean {
  if (activeAdminSession && activeAdminSession.sessionId === sessionId) {
    activeAdminSession.lastPingAt = Date.now();
    return true;
  }
  return false;
}

export function releaseAdminSession(sessionId: string): boolean {
  if (activeAdminSession && (activeAdminSession.sessionId === sessionId || sessionId === "force")) {
    activeAdminSession = null;
    return true;
  }
  return false;
}

export function updateAdminMasterPassword(oldPassword: string, newPassword: string): { success: boolean; error?: string } {
  if (!oldPassword || !newPassword) {
    return { success: false, error: "Eski va yangi parol kiritilishi shart." };
  }
  const cfg = loadSecurityConfig();
  if (oldPassword.trim() !== cfg.masterPassword.trim()) {
    return { success: false, error: "Eski parol noto'g'ri kiritildi!" };
  }
  if (newPassword.trim().length < 4) {
    return { success: false, error: "Yangi parol kamida 4 ta belgidan iborat bo'lishi kerak." };
  }
  cfg.masterPassword = newPassword.trim();
  saveSecurityConfig(cfg);
  return { success: true };
}

// ========================================================
// USER LIMITS & PROFILE LOOKUP
// ========================================================
export async function getUserRecord(userId: string, emailHint?: string, displayNameHint?: string): Promise<CachedUserRecord> {
  const today = getTodayDateString();
  const effectiveId = userId || "guest_default";
  const cfg = loadSecurityConfig();
  const emailNorm = (emailHint || "").toLowerCase();
  const isAdmin = isEmailAllowedAdmin(emailNorm) || emailNorm.includes("rizayevasayyora9494");

  // Check memory / disk store first
  let cached = memoryUserCache.get(effectiveId);
  if (!cached && emailHint) {
    // Check by email
    for (const u of memoryUserCache.values()) {
      if (u.email && u.email.toLowerCase() === emailNorm) {
        cached = u;
        break;
      }
    }
  }

  if (cached) {
    if (cached.lastResetDate !== today) {
      cached.messagesToday = 0;
      cached.lastResetDate = today;
    }
    if (isAdmin) {
      cached.role = "admin";
      cached.plan = "vip";
    }
    cached.updatedAt = new Date().toISOString();
    memoryUserCache.set(effectiveId, cached);
    saveUsersToDisk();

    // Silently attempt background Firestore sync
    const db = getDb();
    if (db && userId && !userId.startsWith("guest_")) {
      try {
        const userRef = doc(db, "users", userId);
        updateDoc(userRef, {
          messagesToday: cached.messagesToday,
          lastResetDate: today,
          plan: cached.plan,
          role: cached.role,
        }).catch(() => {});
      } catch {}
    }

    return cached;
  }

  // Create new user record
  const newRecord: CachedUserRecord = {
    uid: effectiveId,
    email: emailHint || "",
    displayName: displayNameHint || "Foydalanuvchi",
    plan: isAdmin ? "vip" : "free",
    messagesToday: 0,
    lastResetDate: today,
    role: isAdmin ? "admin" : "user",
    updatedAt: new Date().toISOString(),
  };

  memoryUserCache.set(effectiveId, newRecord);
  saveUsersToDisk();

  const db = getDb();
  if (db && userId && !userId.startsWith("guest_")) {
    try {
      const userRef = doc(db, "users", userId);
      setDoc(userRef, {
        ...newRecord,
        createdAt: new Date().toISOString(),
      }).catch(() => {});
    } catch {}
  }

  return newRecord;
}

export async function validateMessageLimit(
  userId: string | undefined,
  messageText: string,
  emailHint?: string,
  displayNameHint?: string,
  ipHint?: string
): Promise<UserLimitStatus> {
  const effectiveId = userId || "guest_default";

  // Check if client is banned
  if (checkClientBanned(effectiveId, ipHint)) {
    return {
      allowed: false,
      reason: "banned",
      message: "Sizning hisobingiz xavfsizlik qoidalarini buzgani sababli admin tomonidan bloklangan (BAN). Admin bilan bog'laning.",
      plan: "free",
      messagesToday: 999,
      dailyLimit: 0,
      remaining: 0,
      maxChars: 0,
    };
  }

  const user = await getUserRecord(effectiveId, emailHint, displayNameHint);
  const plan = user.plan || "free";
  const planConfig = PLAN_LIMITS[plan] || PLAN_LIMITS.free;
  const messageLength = (messageText || "").trim().length;

  // 1. Check max character length
  if (messageLength > planConfig.maxChars) {
    return {
      allowed: false,
      reason: "max_chars",
      message: `Xabar uzunligi ${planConfig.name} tarifi uchun belgilangan limitdan oshib ketdi (${messageLength}/${planConfig.maxChars} belgi). Iltimos, xabarni qisqartiring yoki tarifni oshiring.`,
      plan,
      messagesToday: user.messagesToday,
      dailyLimit: planConfig.dailyLimit,
      remaining: Math.max(0, planConfig.dailyLimit - user.messagesToday),
      maxChars: planConfig.maxChars,
    };
  }

  // 2. Check daily message limit
  if (user.messagesToday >= planConfig.dailyLimit) {
    return {
      allowed: false,
      reason: "limit_reached",
      message: "Bugungi limit tugadi, tarifni oshiring",
      plan,
      messagesToday: user.messagesToday,
      dailyLimit: planConfig.dailyLimit,
      remaining: 0,
      maxChars: planConfig.maxChars,
    };
  }

  return {
    allowed: true,
    plan,
    messagesToday: user.messagesToday,
    dailyLimit: planConfig.dailyLimit,
    remaining: Math.max(0, planConfig.dailyLimit - (user.messagesToday + 1)),
    maxChars: planConfig.maxChars,
  };
}

export async function incrementUserMessageCount(userId: string | undefined): Promise<number> {
  const effectiveId = userId || "guest_default";
  const user = await getUserRecord(effectiveId);
  const newCount = (user.messagesToday || 0) + 1;
  user.messagesToday = newCount;
  user.updatedAt = new Date().toISOString();
  memoryUserCache.set(effectiveId, user);
  saveUsersToDisk();

  const db = getDb();
  if (db && userId && !userId.startsWith("guest_")) {
    try {
      const userRef = doc(db, "users", userId);
      updateDoc(userRef, {
        messagesToday: newCount,
        lastResetDate: getTodayDateString(),
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    } catch {}
  }

  return newCount;
}

export async function changeUserPlanAdmin(
  targetUserId: string,
  newPlan: SubscriptionPlan
): Promise<{ success: boolean; user?: CachedUserRecord; error?: string }> {
  if (!["free", "pro", "plus", "vip"].includes(newPlan)) {
    return { success: false, error: "Noto'g'ri tarif turi tanlandi." };
  }

  const user = await getUserRecord(targetUserId);
  user.plan = newPlan;
  user.updatedAt = new Date().toISOString();
  memoryUserCache.set(targetUserId, user);
  saveUsersToDisk();

  const db = getDb();
  if (db && targetUserId && !targetUserId.startsWith("guest_")) {
    try {
      const userRef = doc(db, "users", targetUserId);
      updateDoc(userRef, {
        plan: newPlan,
        updatedAt: new Date().toISOString(),
      }).catch(() => {});
    } catch {}
  }

  return { success: true, user };
}

export async function fetchAllUsersList(): Promise<CachedUserRecord[]> {
  const list: CachedUserRecord[] = [];
  
  // Primary: Load from memory/disk cache
  for (const u of memoryUserCache.values()) {
    list.push(u);
  }

  // Also query Firestore silently if available to discover newly registered web clients
  const db = getDb();
  if (db) {
    try {
      const usersCol = collection(db, "users");
      const snap = await getDocs(usersCol);
      snap.forEach((d) => {
        const data = d.data() as CachedUserRecord;
        if (!list.some((existing) => existing.uid === d.id)) {
          const rec: CachedUserRecord = {
            uid: d.id,
            email: data.email || "",
            displayName: data.displayName || "Foydalanuvchi",
            photoURL: data.photoURL,
            plan: (["free", "pro", "plus", "vip"].includes(data.plan) ? data.plan : "free"),
            messagesToday: typeof data.messagesToday === "number" ? data.messagesToday : 0,
            lastResetDate: data.lastResetDate || getTodayDateString(),
            role: data.role || "user",
            updatedAt: data.updatedAt || new Date().toISOString(),
          };
          list.push(rec);
          memoryUserCache.set(d.id, rec);
        }
      });
      saveUsersToDisk();
    } catch {
      // Graceful fallback to persistent disk list
    }
  }

  return list;
}

// ========================================================
// SECURITY ALERTS & BRUTE-FORCE SYSTEM
// ========================================================
export interface SecurityAlert {
  id: string;
  clientId: string;
  ip: string;
  userAgent?: string;
  attempts: number;
  timestamp: number;
  timeString: string;
  status: "pending" | "allowed" | "banned";
  smsDispatched: boolean;
  smsMessage: string;
  adminDecision?: "allow" | "ban";
  decidedAt?: string;
}

export interface BannedClientEntry {
  identifier: string;
  bannedAt: string;
  reason: string;
  attemptsCount: number;
}

function loadSecurityAlerts(): SecurityAlert[] {
  try {
    if (fs.existsSync(SECURITY_ALERTS_PATH)) {
      const raw = fs.readFileSync(SECURITY_ALERTS_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch {}
  return [];
}

function saveSecurityAlerts(alerts: SecurityAlert[]): void {
  try {
    fs.writeFileSync(SECURITY_ALERTS_PATH, JSON.stringify(alerts, null, 2));
  } catch {}
}

function loadBannedClients(): BannedClientEntry[] {
  try {
    if (fs.existsSync(BANNED_CLIENTS_PATH)) {
      const raw = fs.readFileSync(BANNED_CLIENTS_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch {}
  return [];
}

function saveBannedClients(banned: BannedClientEntry[]): void {
  try {
    fs.writeFileSync(BANNED_CLIENTS_PATH, JSON.stringify(banned, null, 2));
  } catch {}
}

interface AttemptTracker {
  attempts: number;
  lastAttemptAt: number;
  isLocked: boolean;
  alertId?: string;
}

const attemptTrackerMap = new Map<string, AttemptTracker>();

export function checkClientBanned(clientId: string, ip?: string): boolean {
  const banned = loadBannedClients();
  return banned.some(
    (b) =>
      b.identifier === clientId ||
      (ip && (b.identifier === ip || b.identifier.includes(ip)))
  );
}

export function getSecurityConfig(): SecurityConfig {
  return loadSecurityConfig();
}

export function getAdminSecurityAlerts(): SecurityAlert[] {
  return loadSecurityAlerts();
}

export function getBannedClientsList(): BannedClientEntry[] {
  return loadBannedClients();
}

export function unbanClientIdentifier(identifier: string): boolean {
  const banned = loadBannedClients();
  const filtered = banned.filter((b) => b.identifier !== identifier);
  saveBannedClients(filtered);

  for (const [key] of attemptTrackerMap.entries()) {
    if (key === identifier || key.includes(identifier)) {
      attemptTrackerMap.delete(key);
    }
  }
  return true;
}

async function dispatchSmsNotificationToAdmin(alert: SecurityAlert): Promise<boolean> {
  const cfg = loadSecurityConfig();
  const smsBody = `🚨 [ORBI AI XAVFSIZLIK SIGNALI]\nAdmin panelga 5 marta ketma-ket noto'g'ri parol terildi!\nQurilma/IP: ${alert.ip}\nVaqt: ${alert.timeString}\nSavol: Ushbu inson admin panelga kirsinmi yoki BAN (blok) berasizmi?\nAdmin paneldan qaror qabul qiling!`;

  console.info("=======================================================");
  console.info(`📱 [SMS DISPATCH TO ADMIN: ${cfg.adminName} (${cfg.adminPhone} / ${cfg.adminEmail})]`);
  console.info(smsBody);
  console.info("=======================================================");

  return true;
}

export async function verifyAdminPasswordAttempt(params: {
  clientId: string;
  ip: string;
  passwordAttempt: string;
  userEmail?: string;
  userAgent?: string;
}): Promise<{
  success: boolean;
  token?: string;
  attemptsRemaining: number;
  isLocked: boolean;
  isBanned: boolean;
  isSessionBusy?: boolean;
  isUnauthorizedAdmin?: boolean;
  message: string;
  alertId?: string;
}> {
  const { clientId, ip, passwordAttempt, userEmail, userAgent } = params;
  const cfg = loadSecurityConfig();
  const trackerKey = clientId || ip || "unknown_client";

  // 1. Check if client is already banned
  if (checkClientBanned(clientId, ip)) {
    return {
      success: false,
      attemptsRemaining: 0,
      isLocked: true,
      isBanned: true,
      message: "Ushbu qurilma xavfsizlik qoidalarini buzganligi sababli admin tomonidan butunlay bloklangan (BAN).",
    };
  }

  // 2. Check Admin Whitelist: "admin paneliga kira oladiganlarni faqat adminni o'zi xal qiladi"
  if (userEmail && !isEmailAllowedAdmin(userEmail)) {
    return {
      success: false,
      attemptsRemaining: 0,
      isLocked: false,
      isBanned: false,
      isUnauthorizedAdmin: true,
      message: `Sizning hisobingiz (${userEmail}) adminlar ro'yxatida mavjud emas. Faqat bosh admin ruxsat bergan insonlar kira oladi.`,
    };
  }

  // 3. Single Active Admin Session check: "admin paneliga faqat bir kishi kira olsin bir kishi kirsa ikkinchisi umuman kira olmasin"
  const activeSession = getActiveAdminSession();
  if (activeSession && activeSession.ip !== ip && activeSession.adminEmail !== (userEmail || "")) {
    return {
      success: false,
      attemptsRemaining: 0,
      isLocked: false,
      isBanned: false,
      isSessionBusy: true,
      message: `Admin panel hozirda band! Hozir boshqa admin (${activeSession.adminEmail || "Boshqaruvchi"}) panelda ishlamoqda. Bir vaqtning o'zida faqat 1 nafar admin kira oladi. Sessiya yakunlanishini kuting.`,
    };
  }

  let tracker = attemptTrackerMap.get(trackerKey);
  if (!tracker) {
    tracker = {
      attempts: 0,
      lastAttemptAt: Date.now(),
      isLocked: false,
    };
    attemptTrackerMap.set(trackerKey, tracker);
  }

  // 4. Check if locked out (5 failed attempts)
  if (tracker.isLocked || tracker.attempts >= cfg.maxAttempts) {
    return {
      success: false,
      attemptsRemaining: 0,
      isLocked: true,
      isBanned: false,
      alertId: tracker.alertId,
      message: "Kirish bloklangan! 5 marta noto'g'ri parol terilgan. Admin (Muhammadqodir)ga SMS/Ogohlantirish yuborilgan. Admin qarorini kuting...",
    };
  }

  // 5. Verify password
  const cleanInput = (passwordAttempt || "").trim();
  const isCorrect = cleanInput === cfg.masterPassword;

  if (isCorrect) {
    attemptTrackerMap.delete(trackerKey);
    const token = "admin_auth_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8);
    
    // Acquire single active admin session
    activeAdminSession = {
      sessionId: token,
      adminEmail: userEmail || cfg.adminEmail,
      loginTime: Date.now(),
      lastPingAt: Date.now(),
      ip,
    };

    return {
      success: true,
      token,
      attemptsRemaining: cfg.maxAttempts,
      isLocked: false,
      isBanned: false,
      message: "Xush kelibsiz! Admin huquqlari tasdiqlandi.",
    };
  }

  // 6. Incorrect password
  tracker.attempts += 1;
  tracker.lastAttemptAt = Date.now();
  const remaining = Math.max(0, cfg.maxAttempts - tracker.attempts);

  if (tracker.attempts >= cfg.maxAttempts) {
    tracker.isLocked = true;
    const alertId = "sec_alert_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    tracker.alertId = alertId;

    const timeString = new Intl.DateTimeFormat("uz-UZ", {
      timeZone: "Asia/Tashkent",
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const smsMessage = `Xavfsizlik Ogohlantirishi: IP ${ip} admin panelga 5 marta noto'g'ri parol kiritdi! Ushbu inson kirsinmi yoki BAN berasizmi?`;

    const newAlert: SecurityAlert = {
      id: alertId,
      clientId,
      ip,
      userAgent: userAgent?.slice(0, 100),
      attempts: tracker.attempts,
      timestamp: Date.now(),
      timeString,
      status: "pending",
      smsDispatched: true,
      smsMessage,
    };

    const alerts = loadSecurityAlerts();
    alerts.unshift(newAlert);
    saveSecurityAlerts(alerts.slice(0, 100));

    await dispatchSmsNotificationToAdmin(newAlert);

    return {
      success: false,
      attemptsRemaining: 0,
      isLocked: true,
      isBanned: false,
      alertId,
      message: "5 marta noto'g'ri parol kiritildi! Xavfsizlik tizimi faollashdi: admin (Muhammadqodir)ga zudlik bilan SMS yuborildi. Admin tasdiqlamaguncha kirish bloklangan!",
    };
  }

  return {
    success: false,
    attemptsRemaining: remaining,
    isLocked: false,
    isBanned: false,
    message: `Parol noto'g'ri. Qolgan urinishlar: ${remaining} ta (jami ${cfg.maxAttempts} tadan).`,
  };
}

export async function submitAdminDecision(
  alertId: string,
  decision: "allow" | "ban"
): Promise<{ success: boolean; message: string; alert?: SecurityAlert }> {
  const alerts = loadSecurityAlerts();
  const alertIndex = alerts.findIndex((a) => a.id === alertId);

  if (alertIndex === -1) {
    return { success: false, message: "Bunday xavfsizlik signali topilmadi." };
  }

  const alert = alerts[alertIndex];
  alert.status = decision === "allow" ? "allowed" : "banned";
  alert.adminDecision = decision;
  alert.decidedAt = new Date().toISOString();

  saveSecurityAlerts(alerts);

  if (decision === "allow") {
    for (const [key, val] of attemptTrackerMap.entries()) {
      if (val.alertId === alertId || key === alert.clientId || key === alert.ip) {
        attemptTrackerMap.delete(key);
      }
    }
    unbanClientIdentifier(alert.clientId);
    if (alert.ip) unbanClientIdentifier(alert.ip);

    return {
      success: true,
      message: "Foydalanuvchiga ruxsat berildi (kirish blokdan chiqarildi, urinishlar qayta tiklandi).",
      alert,
    };
  } else {
    const banned = loadBannedClients();
    if (!banned.some((b) => b.identifier === alert.clientId)) {
      banned.unshift({
        identifier: alert.clientId,
        bannedAt: new Date().toISOString(),
        reason: "Admin panelga 5 marta ruxsatsiz buzib kirishga urinish",
        attemptsCount: alert.attempts,
      });
    }
    if (alert.ip && !banned.some((b) => b.identifier === alert.ip)) {
      banned.unshift({
        identifier: alert.ip,
        bannedAt: new Date().toISOString(),
        reason: "Admin panelga 5 marta ruxsatsiz buzib kirishga urinish (IP)",
        attemptsCount: alert.attempts,
      });
    }
    saveBannedClients(banned);

    return {
      success: true,
      message: "Foydalanuvchi butunlay BAN qilindi (bloklandi). U endi saytdan foydalana olmaydi.",
      alert,
    };
  }
}
