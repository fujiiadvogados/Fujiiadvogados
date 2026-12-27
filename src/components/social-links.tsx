import { EXTERNAL_LINK, SOCIAL, SOCIAL_HANDLES } from "@/lib/site";
import { FacebookIcon, InstagramIcon, ThreadsIcon, TiktokIcon } from "@/components/brand-icons";

const CHANNELS = [
  {
    key: "facebook",
    href: SOCIAL.facebook,
    label: "Facebook",
    detail: SOCIAL_HANDLES.facebook,
    Icon: FacebookIcon,
  },
  {
    key: "instagram",
    href: SOCIAL.instagram,
    label: "Instagram",
    detail: SOCIAL_HANDLES.instagram,
    Icon: InstagramIcon,
  },
  {
    key: "threads",
    href: SOCIAL.threads,
    label: "Threads",
    detail: SOCIAL_HANDLES.threads,
    Icon: ThreadsIcon,
  },
  {
    key: "tiktok",
    href: SOCIAL.tiktok,
    label: "TikTok",
    detail: SOCIAL_HANDLES.tiktok,
    Icon: TiktokIcon,
  },
] as const;

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`space-y-1 text-sm ${className}`}>
      {CHANNELS.map(({ key, href, label, detail, Icon }) => (
        <li key={key}>
          <a
            href={href}
            {...EXTERNAL_LINK}
            className="inline-flex min-h-11 items-center gap-2.5 transition-colors hover:text-gold"
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>
              {label} <span className="opacity-70">· {detail}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
