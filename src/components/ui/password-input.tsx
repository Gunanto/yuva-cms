"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  error?: string;
}

/**
 * Field kata sandi bersama (0.7.1): satu tombol mata untuk login dan
 * panel pengguna. Tombol type="button" (tidak ikut submit), aria-label
 * Tampilkan/Sembunyikan kata sandi + aria-pressed, target sentuh
 * 44x44px, nilai tidak berubah, dan fokus kembali ke input dengan
 * posisi kursor yang sama sesudah toggle. Warna text-gray-400 /
 * hover:text-gray-600 diterangkan otomatis di mode gelap (globals.css).
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);

    function setRefs(node: HTMLInputElement | null) {
      inputRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }

    function toggle() {
      const input = inputRef.current;
      const start = input?.selectionStart ?? null;
      const end = input?.selectionEnd ?? null;
      setShowPassword((value) => !value);
      requestAnimationFrame(() => {
        if (input && !input.disabled) {
          input.focus();
          if (start !== null && end !== null) {
            try {
              input.setSelectionRange(start, end);
            } catch {
              // Sebagian browser menolak setSelectionRange; fokus saja cukup.
            }
          }
        }
      });
    }

    return (
      <div className="relative">
        <Input
          ref={setRefs}
          id={id}
          type={showPassword ? "text" : "password"}
          className={cn("h-11 pr-12", className)}
          {...props}
        />
        <button
          type="button"
          aria-label={
            showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
          }
          aria-pressed={showPassword}
          aria-controls={id}
          disabled={props.disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggle}
          className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showPassword ? (
            <EyeOff className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Eye className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";
