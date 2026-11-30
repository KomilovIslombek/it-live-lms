import { Link } from "react-router";
import { ContactList } from "./contacts";
import { LandingLogo } from "./landing-header";
import { scrollToSection } from "./motion";
import { useLandingText } from "./landing-text";

export function LandingFooter() {
  const text = useLandingText();
  return (
    <footer
      id="contact"
      className="scroll-mt-20 border-t border-(--l-line) bg-(--l-surface)"
    >
      <div className="mx-auto max-w-[1180px] px-5 pt-16 pb-8 text-center md:px-8">
        <LandingLogo />
        <h2 className="mt-6 text-2xl font-semibold tracking-[-0.01em] text-(--l-ink) lg:text-[28px]">
          {text.footerTitle}
        </h2>
        <p className="mt-3 text-(--l-text)">{text.footerText}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollToSection("courses")}
            className="inline-flex h-11 items-center rounded-lg bg-(--l-soft) px-5 text-[15px] font-medium text-(--l-ink) transition-[background-color,scale] duration-150 hover:bg-(--l-line) focus-visible:outline-2 focus-visible:outline-(--l-blue) active:scale-[0.97]"
          >
            {text.footerCourses}
          </button>
          <Link
            to="/login"
            className="inline-flex h-11 items-center rounded-lg bg-(--l-blue) px-5 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97]"
          >
            {text.signIn}
          </Link>
        </div>
        <div className="mt-14">
          <h3 className="text-lg font-semibold text-(--l-ink)">
            {text.contactTitle}
          </h3>
          <div className="mt-5">
            <ContactList text={text} />
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-(--l-line) pt-6 text-sm text-(--l-faint) sm:flex-row">
          <p>
            © {new Date().getFullYear()}. {text.rights}
          </p>
          <p>{text.designCredit}</p>
        </div>
      </div>
    </footer>
  );
}
