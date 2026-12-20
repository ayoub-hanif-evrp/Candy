"use client";

import { useEffect } from "react";

export function UnsavedGuard({
  formId,
  message,
}: {
  formId: string;
  message: string;
}) {
  useEffect(() => {
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement)) return;
    let dirty = false;
    const mark = () => {
      dirty = true;
    };
    const clear = () => {
      dirty = false;
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = message;
    };
    form.addEventListener("input", mark);
    form.addEventListener("change", mark);
    form.addEventListener("submit", clear);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      form.removeEventListener("input", mark);
      form.removeEventListener("change", mark);
      form.removeEventListener("submit", clear);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [formId, message]);

  return null;
}
