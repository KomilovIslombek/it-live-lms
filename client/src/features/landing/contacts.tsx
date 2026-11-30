import { Globe, Mail, Phone, Send, type LucideIcon } from "lucide-react";
import type { LandingText } from "./landing-text";

interface Contact {
  icon: LucideIcon;
  label: (text: LandingText) => string;
  value: string;
  href: string;
  external?: boolean;
}

const contacts: Contact[] = [
  {
    icon: Phone,
    label: (text) => text.contactPhone,
    value: "+998 50 520 02 72",
    href: "tel:+998505200272",
  },
  {
    icon: Send,
    label: () => "Telegram",
    value: "@komilov_pr",
    href: "https://t.me/komilov_pr",
    external: true,
  },
  {
    icon: Mail,
    label: (text) => text.contactEmail,
    value: "islambek445@gmail.com",
    href: "mailto:islambek445@gmail.com",
  },
  {
    icon: Globe,
    label: (text) => text.contactWebsite,
    value: "islomkomilov.uz",
    href: "http://islomkomilov.uz/",
    external: true,
  },
];

export function ContactList({ text }: { text: LandingText }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {contacts.map((contact) => {
        const Icon = contact.icon;
        return (
          <li key={contact.href}>
            <a
              href={contact.href}
              {...(contact.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="flex h-full items-center gap-3 rounded-xl border border-(--l-line) bg-(--l-bg) px-4 py-3.5 text-left transition-colors duration-150 hover:border-(--l-blue) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-blue)"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--l-soft) text-(--l-blue)">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] text-(--l-faint)">
                  {contact.label(text)}
                </span>
                <span className="block truncate text-[15px] font-medium text-(--l-ink)">
                  {contact.value}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
