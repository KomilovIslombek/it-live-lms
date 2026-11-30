import { useI18n } from "@/lib/i18n";

const uz = {
  navHome: "Asosiy",
  navCourses: "Kurslar",
  navAbout: "Biz haqimizda",
  navMentors: "Mentorlar",
  navContact: "Bog‘lanish",
  allCategories: "Barcha kurslar",
  signIn: "Kirish",
  themeDark: "Tungi rejim",
  themeLight: "Kunduzgi rejim",
  language: "Til",
  menu: "Menyu",
  heroLead: "Kelajak kasblarini",
  heroTail: "biz bilan o‘rganing!",
  heroText:
    "Tekinga o‘qib, pul ishlashga nima deysiz? Ishonmayapsizmi? Biz buni isbotlaymiz. Hammasi o‘zingizga bog‘liq.",
  heroCta: "Kurslar bilan tanishish",
  coursesTitle: "Ommabop kurslar",
  coursesText:
    "Kasbga yo‘naltirilgan praktikumlar yordamida eng tez va samarali yo‘llar bilan mutaxassislar qatoriga qo‘shiling. Har bir praktikum soha mutaxassislari tomonidan eng zamonaviy o‘quv reja asosida tayyorlangan",
  coursePrice: "Kurs narxi:",
  free: "Bepul",
  lessons: "dars",
  students: "o‘quvchi",
  noMentor: "Mentor tayinlanmoqda",
  showAll: "Barcha kurslarni ko‘rish",
  showLess: "Kamroq ko‘rsatish",
  coursesEmpty: "Bu yo‘nalishda hozircha kurs yo‘q.",
  coursesError: "Kurslarni yuklab bo‘lmadi.",
  retry: "Qayta urinish",
  joinTitle: "Bizga qo‘shiling",
  joinText:
    "Bizning safimizga nafaqat o‘rganuvchi balki yetarlicha tajribangiz bo‘lsa mentor sifatida ham qo‘shilishingiz mumkin",
  studentTitle: "O‘quvchimisiz?",
  studentText:
    "Agarda o‘quvchi bo‘lsangiz bizning xalqaro darajadagi tajribali mentorlarimizga shogird bo‘ling",
  studentCta: "Boshlash",
  mentorTitle: "Mentormisiz?",
  mentorText:
    "Bizning mualliflar jamoamizga qo‘shilib, o‘z tajribangizni boshqalar bilan oson va qulay platforma orqali ulashing",
  mentorCta: "Mentor sifatida kirish",
  bandTitle: "Istalgan nuqtadan onlayn o‘qish imkoniyati",
  bandText: "Biz sizga bu imkoniyatni taqdim qilamiz",
  bandCta: "Platformaga kirish",
  mentorsTitle: "Tajribali Mentorlar",
  mentorsText: "Barcha kurslarimiz tajribali mentorlar tomonidan tayyorlangan",
  mentorFallbackJob: "Mentor",
  prev: "Oldingi",
  next: "Keyingi",
  footerTitle: "Biz bilan muvaffaqiyatga erishing",
  footerText: "Eng kuchlilar biz bilan qoladi!",
  footerCourses: "Kurslarni ko‘rish",
  rights: "Barcha huquqlar himoyalangan",
  contactTitle: "Bog‘lanish",
  contactPhone: "Telefon",
  contactEmail: "Email",
  contactWebsite: "Sayt",
  designCredit: "Dizayn: IT Live Academy",
};

type Key = keyof typeof uz;

const en: Record<Key, string> = {
  navHome: "Home",
  navCourses: "Courses",
  navAbout: "About us",
  navMentors: "Mentors",
  navContact: "Contact",
  allCategories: "All courses",
  signIn: "Sign in",
  themeDark: "Dark mode",
  themeLight: "Light mode",
  language: "Language",
  menu: "Menu",
  heroLead: "Learn the professions",
  heroTail: "of the future with us!",
  heroText:
    "Study for free and start earning. Don't believe it? We will prove it. It all depends on you.",
  heroCta: "Explore the courses",
  coursesTitle: "Popular courses",
  coursesText:
    "Career-focused practicums take you to a specialist's level the fastest way. Every practicum is built by people from the industry on an up-to-date curriculum",
  coursePrice: "Course price:",
  free: "Free",
  lessons: "lessons",
  students: "students",
  noMentor: "Mentor coming soon",
  showAll: "See all courses",
  showLess: "Show fewer",
  coursesEmpty: "No courses in this category yet.",
  coursesError: "Couldn't load the courses.",
  retry: "Try again",
  joinTitle: "Join us",
  joinText:
    "Join us not only as a learner: with enough experience you can join as a mentor too",
  studentTitle: "Are you a student?",
  studentText:
    "If you are a student, learn from our experienced, world-class mentors",
  studentCta: "Get started",
  mentorTitle: "Are you a mentor?",
  mentorText:
    "Join our team of authors and share your experience through an easy, friendly platform",
  mentorCta: "Sign in as a mentor",
  bandTitle: "Study online from anywhere",
  bandText: "We give you this opportunity",
  bandCta: "Open the platform",
  mentorsTitle: "Experienced mentors",
  mentorsText: "Every course is built by experienced mentors",
  mentorFallbackJob: "Mentor",
  prev: "Previous",
  next: "Next",
  footerTitle: "Reach success with us",
  footerText: "The strongest stay with us!",
  footerCourses: "See the courses",
  rights: "All rights reserved",
  contactTitle: "Contact",
  contactPhone: "Phone",
  contactEmail: "Email",
  contactWebsite: "Website",
  designCredit: "Design: IT Live Academy",
};

export function useLandingText() {
  const { language } = useI18n();
  return language === "uz" ? uz : en;
}

export type LandingText = typeof uz;
