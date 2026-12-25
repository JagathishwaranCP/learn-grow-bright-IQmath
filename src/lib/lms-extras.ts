export interface PromoCode {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  courseId: string | null;
  maxUses: number;
  uses: number;
  isActive: boolean;
  validUntil: string;
  note: string;
}

export interface AssignmentSubmission {
  id: string;
  userId: string;
  studentName: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  fileName: string;
  link: string;
  status: "submitted" | "verified" | "rejected";
  at: string;
}

export interface IssuedCertificate {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  certId: string;
  at: string;
}

export interface CourseAssessment {
  id: string;
  userId: string;
  courseId: string;
  fileName: string;
  link: string;
  at: string;
}

interface ExtraState {
  promos: PromoCode[];
  submissions: AssignmentSubmission[];
  certificates: IssuedCertificate[];
  assessments: CourseAssessment[];
  seq: Record<string, number>;
}

const KEY = "iqmath.lms.extras";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function emptyExtras(): ExtraState {
  return { promos: [], submissions: [], certificates: [], assessments: [], seq: {} };
}

function readPromo(value: unknown): PromoCode | null {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["code"] !== "string") return null;
  const discountType = value["discountType"] === "fixed" ? "fixed" : "percent";
  return {
    id: value["id"],
    code: value["code"],
    discountType,
    discountValue: typeof value["discountValue"] === "number" ? value["discountValue"] : 0,
    courseId: typeof value["courseId"] === "string" ? value["courseId"] : null,
    maxUses: typeof value["maxUses"] === "number" ? value["maxUses"] : 0,
    uses: typeof value["uses"] === "number" ? value["uses"] : 0,
    isActive: value["isActive"] !== false,
    validUntil: typeof value["validUntil"] === "string" ? value["validUntil"] : "",
    note: typeof value["note"] === "string" ? value["note"] : "",
  };
}

function readSubmission(value: unknown): AssignmentSubmission | null {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["userId"] !== "string") return null;
  if (typeof value["courseId"] !== "string" || typeof value["lessonId"] !== "string") return null;
  const status = value["status"] === "verified" || value["status"] === "rejected" ? value["status"] : "submitted";
  return {
    id: value["id"],
    userId: value["userId"],
    studentName: typeof value["studentName"] === "string" ? value["studentName"] : "",
    courseId: value["courseId"],
    lessonId: value["lessonId"],
    lessonTitle: typeof value["lessonTitle"] === "string" ? value["lessonTitle"] : "",
    fileName: typeof value["fileName"] === "string" ? value["fileName"] : "",
    link: typeof value["link"] === "string" ? value["link"] : "",
    status,
    at: typeof value["at"] === "string" ? value["at"] : "",
  };
}

function readCertificate(value: unknown): IssuedCertificate | null {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["userId"] !== "string") return null;
  if (typeof value["courseId"] !== "string" || typeof value["certId"] !== "string") return null;
  return {
    id: value["id"],
    userId: value["userId"],
    courseId: value["courseId"],
    courseTitle: typeof value["courseTitle"] === "string" ? value["courseTitle"] : "",
    certId: value["certId"],
    at: typeof value["at"] === "string" ? value["at"] : "",
  };
}

function readAssessment(value: unknown): CourseAssessment | null {
  if (!isRecord(value) || typeof value["id"] !== "string" || typeof value["userId"] !== "string") return null;
  if (typeof value["courseId"] !== "string") return null;
  return {
    id: value["id"],
    userId: value["userId"],
    courseId: value["courseId"],
    fileName: typeof value["fileName"] === "string" ? value["fileName"] : "",
    link: typeof value["link"] === "string" ? value["link"] : "",
    at: typeof value["at"] === "string" ? value["at"] : "",
  };
}

export function readExtras(): ExtraState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyExtras();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return emptyExtras();
    const seq: Record<string, number> = {};
    if (isRecord(parsed["seq"])) {
      for (const [key, value] of Object.entries(parsed["seq"])) {
        if (typeof value === "number") seq[key] = value;
      }
    }
    return {
      promos: Array.isArray(parsed["promos"]) ? parsed["promos"].flatMap((entry) => {
        const promo = readPromo(entry);
        return promo ? [promo] : [];
      }) : [],
      submissions: Array.isArray(parsed["submissions"]) ? parsed["submissions"].flatMap((entry) => {
        const row = readSubmission(entry);
        return row ? [row] : [];
      }) : [],
      certificates: Array.isArray(parsed["certificates"]) ? parsed["certificates"].flatMap((entry) => {
        const row = readCertificate(entry);
        return row ? [row] : [];
      }) : [],
      assessments: Array.isArray(parsed["assessments"]) ? parsed["assessments"].flatMap((entry) => {
        const row = readAssessment(entry);
        return row ? [row] : [];
      }) : [],
      seq,
    };
  } catch {
    return emptyExtras();
  }
}

export function writeExtras(state: ExtraState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function validatePromo(code: string, courseId: string, price: number, nowMs: number) {
  const promo = readExtras().promos.find((entry) => entry.code === code.trim().toUpperCase());
  if (!promo || !promo.isActive) return { error: "This promo code is not valid.", price };
  if (promo.courseId && promo.courseId !== courseId) return { error: "This promo code is not valid for this course.", price };
  if (promo.validUntil && Date.parse(`${promo.validUntil}T23:59:59`) < nowMs) {
    return { error: "This promo code has expired.", price };
  }
  if (promo.maxUses > 0 && promo.uses >= promo.maxUses) return { error: "This promo code has been used up.", price };
  const next =
    promo.discountType === "percent"
      ? Math.max(0, Math.round(price * (1 - promo.discountValue / 100)))
      : Math.max(0, price - promo.discountValue);
  return { error: null, price: next, promoId: promo.id };
}

export function consumePromo(promoId: string) {
  const state = readExtras();
  writeExtras({
    ...state,
    promos: state.promos.map((entry) => (entry.id === promoId ? { ...entry, uses: entry.uses + 1 } : entry)),
  });
}

export function nextCertificateId(courseId: string, prefix: string, code: string) {
  const state = readExtras();
  const seq = (state.seq[courseId] ?? 0) + 1;
  writeExtras({ ...state, seq: { ...state.seq, [courseId]: seq } });
  return `${prefix}-${code}-${String(seq).padStart(3, "0")}`;
}
