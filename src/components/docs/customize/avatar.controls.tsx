"use client";

import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/registry/perception/ui/avatar";
import { unless } from "./code";
import type { ControlsDef } from "./types";

type Size = "sm" | "default" | "lg";

const team = [
  { name: "Mei Tanaka", initials: "MT", src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&crop=faces" },
  { name: "Jonas Becker", initials: "JB", src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&crop=faces" },
  { name: "Priya Raman", initials: "PR", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=faces" },
];

/** The Avatar demo with the panel's size on every avatar. At defaults it renders exactly `avatar-demo.tsx`. */
export const avatarControls: ControlsDef = {
  controls: [{ kind: "select", prop: "size", label: "Size", options: ["sm", "default", "lg"], default: "default", code: [{ tag: "Avatar", value: unless("default") }] }],
  render: (values) => {
    const size = values.size === "default" ? undefined : (values.size as Size);
    return (
      <div className="flex flex-wrap items-center gap-8">
        <Avatar size={size} className="grayscale">
          <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&crop=faces" alt="Ana Lima" />
          <AvatarFallback delay={600}>AL</AvatarFallback>
        </Avatar>
        <Avatar size={size}>
          <AvatarImage src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&crop=faces" alt="Sam Okafor" />
          <AvatarFallback delay={600}>SO</AvatarFallback>
          <AvatarBadge className="bg-emerald-500">
            <span className="sr-only">Online</span>
          </AvatarBadge>
        </Avatar>
        <AvatarGroup>
          {team.map((person) => (
            <Avatar key={person.name} size={size}>
              <AvatarImage src={person.src} alt={person.name} />
              <AvatarFallback delay={600}>{person.initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>
            <span aria-hidden>+3</span>
            <span className="sr-only">and 3 more</span>
          </AvatarGroupCount>
        </AvatarGroup>
      </div>
    );
  },
};
