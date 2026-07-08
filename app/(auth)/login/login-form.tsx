"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, LogIn } from "lucide-react";

import { masuk, type MasukState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function TombolMasuk() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full h-10 rounded-md text-sm font-medium" disabled={pending}>
      {pending ? (
        <Loader2 className="animate-spin h-4 w-4 mr-2" />
      ) : (
        <LogIn className="h-4 w-4 mr-2" />
      )}
      Masuk
    </Button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState<MasukState, FormData>(masuk, {});

  return (
    <form action={formAction} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? "/dashboard"} />

      <div className="grid gap-1.5">
        <Label htmlFor="username" className="text-[13px] font-medium text-foreground">Nama pengguna</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          placeholder="mis. admin"
          required
          className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="password" className="text-[13px] font-medium text-foreground">Kata sandi</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      {state.error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive font-medium">
          {state.error}
        </p>
      ) : null}

      <TombolMasuk />
    </form>
  );
}

