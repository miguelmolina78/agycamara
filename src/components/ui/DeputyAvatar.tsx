"use client";

import { useState } from "react";

interface DeputyAvatarProps {
  name: string;
  photoUrl: string | null;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function DeputyAvatar({
  name,
  photoUrl,
  size = "md",
}: DeputyAvatarProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === "lg"
      ? "w-20 h-20 text-xl"
      : size === "sm"
      ? "w-10 h-10 text-xs"
      : "w-12 h-12 text-sm";

  if (!photoUrl || failed) {
    return (
      <div
        className={`${dims} rounded-full bg-primary-soft text-primary font-display font-bold flex items-center justify-center border border-border shrink-0`}
        aria-hidden="true"
      >
        {getInitials(name)}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl}
      alt={`Foto oficial de ${name}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`${dims} rounded-full object-cover object-top border border-border bg-surface-muted shrink-0`}
    />
  );
}
