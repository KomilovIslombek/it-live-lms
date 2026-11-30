import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

export function UserAvatar({
  name,
  src,
  className,
  large = false,
}: {
  name: string;
  src?: string | null;
  className?: string;
  large?: boolean;
}) {
  return (
    <Avatar className={cn("size-9", className)}>
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback
        className={cn("font-medium", large ? "text-3xl" : "text-xs")}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
