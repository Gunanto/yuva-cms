"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ className, label, checked, onChange, ...props }, ref) => {
    return (
      <label className="flex items-center gap-3 cursor-pointer">
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            className="sr-only peer"
            {...props}
          />
          <div
            className={cn(
              "w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-brand-accent transition-colors",
              className
            )}
          />
          <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white knob-switch rounded-full shadow transition-transform peer-checked:translate-x-5" />
        </div>
        {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      </label>
    );
  }
);

Switch.displayName = "Switch";
