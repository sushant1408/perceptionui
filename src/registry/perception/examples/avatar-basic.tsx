import { Avatar, AvatarFallback, AvatarImage } from "@/registry/perception/ui/avatar";

export default function AvatarBasic() {
  return (
    <Avatar>
      <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=faces" alt="Ana Lima" />
      <AvatarFallback delay={600}>AL</AvatarFallback>
    </Avatar>
  );
}
