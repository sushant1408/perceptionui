import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";

const sizes = ["sm", "default", "lg"] as const;

export default function AvatarSizes() {
  return (
    <div className="flex items-center gap-4">
      {sizes.map((size) => (
        <Avatar key={size} size={size}>
          <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=faces" alt="Ana Lima" />
          <AvatarFallback delay={600}>AL</AvatarFallback>
        </Avatar>
      ))}
    </div>
  );
}
