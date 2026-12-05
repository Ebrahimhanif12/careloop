import type { CareTrack, PatientRecord, SmsTone } from "@/types/patient";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

const CARE_TRACK_BANGLA_LABELS: Record<CareTrack, string> = {
  Diabetes: "ডায়াবেটিস",
  "High Blood Pressure": "উচ্চ রক্তচাপ",
  "Diabetes & BP": "ডায়াবেটিস ও উচ্চ রক্তচাপ",
  "HbA1c / Blood Sugar": "HbA1c / ব্লাড সুগার",
  "Lipid Profile": "লিপিড প্রোফাইল",
  "Thyroid / CBC": "থাইরয়েড / CBC",
};

const CLINIC_NAME_BN = "উত্তরা কেয়ার ক্লিনিক";
const DIAGNOSTIC_NAME_BN = "মেট্রো ডায়াগনস্টিক সেন্টার";

function toBanglaDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)]);
}


export function formatDateBangla(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return isoDate;
  }

  return `${toBanglaDigits(day)} ${BANGLA_MONTHS[monthIndex]} ${toBanglaDigits(year)}`;
}

export type SmsTemplatePatientInput = Pick<
  PatientRecord,
  "name" | "careTrack" | "doctorOrTest" | "nextFollowUpDate" | "facilityMode"
>;

/**
 * Generates feature-phone-ready UTF-8 Bangla scheduling reminders.
 * Strictly administrative follow-up reminders — zero medical, diagnostic, or medicine advice.
 */
export function generateBanglaSms(
  patient: SmsTemplatePatientInput,
  tone: SmsTone
): string {
  const facilityName =
    patient.facilityMode === "diagnostic" ? DIAGNOSTIC_NAME_BN : CLINIC_NAME_BN;
  const trackLabel = CARE_TRACK_BANGLA_LABELS[patient.careTrack];
  const formattedDate = formatDateBangla(patient.nextFollowUpDate);

  if (tone === "urgent") {
    return `সম্মানিত ${patient.name}, আপনার ${trackLabel} নিয়মিত চেকআপের তারিখ পার হয়ে গেছে। দীর্ঘমেয়াদি সুস্থতার জন্য দ্রুত ${facilityName}-এ এসে ফলো-আপ সম্পন্ন করুন। যোগাযোগ: ০১৭১১-০০০০০০`;
  }

  if (tone === "lab") {
    return `আসসালামু আলাইকুম ${patient.name}, আপনার নিয়মিত ${trackLabel} রক্ত পরীক্ষার সময় হয়েছে। ${facilityName}-এ এসে সময়মতো টেস্ট করিয়ে নিন। কোনো অ্যাপ লাগবে না—যোগাযোগ: ০১৭১১-০০০০০০`;
  }

  return `আসসালামু আলাইকুম ${patient.name}, আগামী ${formattedDate} ${facilityName}-এ আপনার ${trackLabel} ফলো-আপ চেকআপের তারিখ নির্ধারিত আছে। সুস্থ থাকতে সময়মতো আসুন। প্রয়োজনে কল করুন: ০১৭১১-০০০০০০`;
}
