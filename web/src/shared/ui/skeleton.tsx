import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-[2rem] bg-accent", className)}
      {...props}
    />
  )
}

export { Skeleton }
