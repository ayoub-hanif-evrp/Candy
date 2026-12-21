"use client";

export function CategoryVisibilitySwitch({
  action,
  locale,
  id,
  checked,
  label,
}: {
  action: (formData: FormData) => void | Promise<void>;
  locale: string;
  id: string;
  checked: boolean;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value="hide" />
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <span className="relative inline-flex h-6 w-11 shrink-0 items-center">
          <input
            type="checkbox"
            role="switch"
            defaultChecked={checked}
            className="peer sr-only"
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
          <span className="h-6 w-11 rounded-full bg-border transition peer-checked:bg-brand peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus" />
          <span className="pointer-events-none absolute start-0.5 top-0.5 size-5 rounded-full bg-surface transition peer-checked:start-[1.35rem]" />
        </span>
        {label}
      </label>
    </form>
  );
}
