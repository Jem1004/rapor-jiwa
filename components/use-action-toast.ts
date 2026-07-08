"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import type { FormState } from "@/lib/actions/util";

/** Munculkan toast sukses/gagal saat FormState berubah. */
export function useActionToast(state: FormState, onSuccess?: () => void) {
  const last = useRef<FormState | null>(null);
  useEffect(() => {
    if (state === last.current) return;
    last.current = state;
    if (state.ok && state.message) {
      toast.success(state.message);
      onSuccess?.();
    } else if (state.ok === false && state.message) {
      toast.error(state.message);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
