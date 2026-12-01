import { useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ChevronDown, Menu, Moon, Sun, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useI18n, type Language } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePublicCategories } from "./landing-api";
import { useLandingText } from "./landing-text";
import { ScrollTrigger, useGSAP } from "./motion";

export function LandingLogo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-start text-[30px] leading-none font-bold tracking-[-0.03em]",
        className,
      )}
    >
      <span className="text-(--l-blue)">iT</span>
      <span className="font-medium text-(--l-ink)">live</span>
      <span className="mt-0.5 ml-0.5 size-1.5 rounded-[1px] bg-(--l-blue)" />
    </span>
  );
}

const languageShort: Record<Language, string> = { uz: "O‘z", en: "En" };

interface HeaderProps {
  dark: boolean;
  onToggleTheme: () => void;
}

type Section = "home" | "courses" | "about";

function sectionOf(pathname: string): Section | null {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/courses")) return "courses";
  if (pathname === "/about") return "about";
  return null;
}

export function LandingHeader({ dark, onToggleTheme }: HeaderProps) {
  const text = useLandingText();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const active = sectionOf(pathname);
  const { data: categories = [] } = usePublicCategories();
  const { language, setLanguage } = useI18n();
  const headerRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    const header = headerRef.current;
    if (!header) return;
    const mark = (self: ScrollTrigger) => {
      header.dataset.scrolled = String(self.scroll() > 8);
    };
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: mark,
      onRefresh: mark,
    });
  });

  const pick = (id: number | null) => {
    navigate(id ? `/courses?category=${id}` : "/courses");
  };

  const navLink =
    "relative py-2 text-[15px] font-medium text-(--l-text) transition-colors duration-150 hover:text-(--l-ink) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--l-blue) rounded-sm";
  const activeLink =
    "text-(--l-ink) after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-(--l-blue)";
  const linkFor = (section: Section) =>
    cn(navLink, active === section && activeLink);

  const themeLabel = dark ? text.themeLight : text.themeDark;

  return (
    <header
      ref={headerRef}
      className="landing-header sticky top-0 z-40 transition-[background-color,box-shadow] duration-200"
    >
      <div className="mx-auto flex h-[76px] max-w-[1280px] items-center gap-10 px-5 md:px-8">
        <Link
          to="/"
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--l-blue)"
          aria-label="iTlive"
        >
          <LandingLogo />
        </Link>

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          <Link
            to="/"
            className={linkFor("home")}
            aria-current={active === "home" ? "page" : undefined}
          >
            {text.navHome}
          </Link>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              className={cn(
                linkFor("courses"),
                "inline-flex items-center gap-1",
              )}
            >
              {text.navCourses}
              <ChevronDown className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuItem onSelect={() => pick(null)}>
                {text.allCategories}
              </DropdownMenuItem>
              {categories.map((category) => (
                <DropdownMenuItem
                  key={category.id}
                  onSelect={() => pick(category.id)}
                >
                  {category.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Link
            to="/about"
            className={linkFor("about")}
            aria-current={active === "about" ? "page" : undefined}
          >
            {text.navAbout}
          </Link>
          <Link to="/#mentors" className={navLink}>
            {text.navMentors}
          </Link>
          <a href="#contact" className={navLink}>
            {text.navContact}
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger
              aria-label={text.language}
              className="hidden h-11 items-center gap-1.5 rounded-full bg-(--l-soft) py-1.5 pr-3 pl-1.5 text-sm font-medium text-(--l-ink) transition-colors hover:bg-(--l-line) focus-visible:outline-2 focus-visible:outline-(--l-blue) sm:inline-flex"
            >
              <span className="grid size-8 place-items-center rounded-full bg-(--l-surface) text-[13px] shadow-sm">
                {languageShort[language]}
              </span>
              <ChevronDown className="size-3.5 text-(--l-faint)" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setLanguage("uz")}>
                O‘zbekcha
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLanguage("en")}>
                English
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="grid size-11 place-items-center rounded-full bg-(--l-soft) text-(--l-ink) transition-colors hover:bg-(--l-line) focus-visible:outline-2 focus-visible:outline-(--l-blue)"
          >
            {dark ? (
              <Sun className="size-[18px]" />
            ) : (
              <Moon className="size-[18px]" />
            )}
          </button>

          <Link
            to="/login"
            className="hidden h-11 items-center gap-2 rounded-lg bg-(--l-blue) px-5 text-[15px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-(--l-blue-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue) active:scale-[0.97] sm:inline-flex"
          >
            <UserRound className="size-[18px]" aria-hidden />
            {text.signIn}
          </Link>

          <Sheet>
            <SheetTrigger
              aria-label={text.menu}
              className="grid size-11 place-items-center rounded-full bg-(--l-soft) text-(--l-ink) focus-visible:outline-2 focus-visible:outline-(--l-blue) lg:hidden"
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] gap-0 p-0">
              <SheetHeader className="border-b p-5">
                <SheetTitle>
                  <LandingLogo className="text-[26px]" />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col p-3" aria-label="Mobile">
                {[
                  ["/", text.navHome],
                  ["/courses", text.navCourses],
                  ["/about", text.navAbout],
                  ["/#mentors", text.navMentors],
                  ["#contact", text.navContact],
                ].map(([to, label]) => (
                  <SheetClose asChild key={to}>
                    {to.startsWith("#") ? (
                      <a
                        href={to}
                        className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted"
                      >
                        {label}
                      </a>
                    ) : (
                      <Link
                        to={to}
                        className="rounded-md px-3 py-3 text-base font-medium hover:bg-muted aria-[current=page]:text-(--l-blue)"
                        aria-current={
                          sectionOf(to) !== null && sectionOf(to) === active
                            ? "page"
                            : undefined
                        }
                      >
                        {label}
                      </Link>
                    )}
                  </SheetClose>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-3 border-t p-5">
                <div
                  className="grid grid-cols-2 gap-2"
                  role="group"
                  aria-label={text.language}
                >
                  {(["uz", "en"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={language === value}
                      onClick={() => setLanguage(value)}
                      className="h-10 rounded-md border text-sm font-medium aria-pressed:border-(--l-blue) aria-pressed:text-(--l-blue)"
                    >
                      {value === "uz" ? "O‘zbekcha" : "English"}
                    </button>
                  ))}
                </div>
                <Link
                  to="/login"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-(--l-blue) text-[15px] font-medium text-white"
                >
                  <UserRound className="size-[18px]" aria-hidden />
                  {text.signIn}
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
