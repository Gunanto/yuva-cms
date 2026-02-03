"use client";

import * as LucideIcons from "lucide-react";
import { LucideProps } from "lucide-react";

interface DynamicIconProps extends LucideProps {
  name: string;
}

// Convert kebab-case to PascalCase (e.g., "file-text" -> "FileText")
function toPascalCase(str: string): string {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join("");
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  const pascalName = toPascalCase(name);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const icons = LucideIcons as Record<string, any>;
  const IconComponent = icons[pascalName];

  if (!IconComponent || typeof IconComponent !== "function") {
    // Fallback to a default icon if not found
    return <LucideIcons.FileText {...props} />;
  }

  return <IconComponent {...props} />;
}
