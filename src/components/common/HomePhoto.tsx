import { cn } from "@/lib/utils";

export function HomePhoto({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return <img src={src} alt={alt} className={cn("block h-full w-full object-cover", className)} />;
}
