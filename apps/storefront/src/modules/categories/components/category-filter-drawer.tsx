"use client"

import { useEffect, useRef, useState } from "react"
import { clearFacetValues, toggleFacetValue } from "./category-filter-state.mjs"
import type { CategoryFacetGroup } from "@lib/util/category-filter-data.mjs"

export default function CategoryFilterDrawer({
  groups,
  selected,
  onApply,
  onClear,
  unavailable = false,
}: {
  groups: CategoryFacetGroup[]
  selected: Record<string, string[]>
  onApply: (value: Record<string, string[]>) => void
  onClear: () => void
  unavailable?: boolean
}) {
  const [opened, setOpened] = useState<string | "all" | null>(null)
  const [draft, setDraft] = useState(selected)
  const opener = useRef<HTMLButtonElement | null>(null)
  const dialog = useRef<HTMLDivElement | null>(null)
  const activeGroup = groups.find(({ key }) => key === opened)
  const selectedCount = Object.values(selected).reduce((sum, values) => sum + values.length, 0)

  useEffect(() => setDraft(selected), [selected])
  useEffect(() => {
    if (!opened) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const frame = requestAnimationFrame(() => dialog.current?.querySelector<HTMLElement>("button:not([tabindex='-1'])")?.focus())
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpened(null)
      if (event.key === "Tab" && dialog.current) {
        const items = dialog.current.querySelectorAll<HTMLElement>("button:not([disabled]):not([tabindex='-1'])")
        if (items.length && event.shiftKey && document.activeElement === items[0]) {
          event.preventDefault()
          items[items.length - 1].focus()
        } else if (items.length && !event.shiftKey && document.activeElement === items[items.length - 1]) {
          event.preventDefault()
          items[0].focus()
        }
      }
    }
    document.addEventListener("keydown", handleKey)
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKey)
      opener.current?.focus()
    }
  }, [opened])

  const open = (key: string | "all", button: HTMLButtonElement) => {
    opener.current = button
    setDraft(selected)
    setOpened(key)
  }

  return (
    <section dir="rtl" className="w-full" aria-label="فیلترهای دسته‌بندی">
      {unavailable ? (
        <p role="status" className="py-2 text-sm text-ui-fg-subtle">فیلترهای این دسته‌بندی در دسترس نیستند.</p>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <div dir="rtl" className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {groups.map((group) => (
                <button key={group.key} type="button" aria-expanded={opened === group.key}
                  onClick={(event) => open(group.key, event.currentTarget)}
                  className="min-h-10 shrink-0 rounded-full border border-ui-border-base px-4 text-sm focus-visible:ring-2">
                  {group.label}{selected[group.key]?.length ? ` (${selected[group.key].length})` : ""}
                </button>
              ))}
            </div>
            <button type="button" aria-expanded={opened === "all"}
              onClick={(event) => open("all", event.currentTarget)}
              className="min-h-10 shrink-0 border border-ui-border-base px-3 text-sm focus-visible:ring-2">
              همه فیلترها{selectedCount ? ` (${selectedCount})` : ""}
            </button>
          </div>
          {selectedCount > 0 && <div className="flex flex-wrap gap-2 py-2">
            {groups.flatMap((group) => (selected[group.key] || []).map((value) =>
              <button key={`${group.key}:${value}`} type="button" aria-label={`حذف ${group.label} ${value}`}
                onClick={() => onApply(toggleFacetValue(selected, group.key, value))}
                className="rounded-full bg-ui-bg-subtle px-3 py-1 text-sm focus-visible:ring-2">
                {group.label}: {value} ×
              </button>
            ))}
          </div>}
          {!groups.length && <p className="py-2 text-sm text-ui-fg-subtle">برای این دسته‌بندی فیلتری موجود نیست.</p>}
        </>
      )}
      {opened !== null && <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center" dir="rtl">
        <button type="button" tabIndex={-1} aria-label="بستن فیلترها" onClick={() => setOpened(null)} className="absolute inset-0 bg-black/50" />
        <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="category-filter-heading"
          className="relative flex max-h-[85vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:max-w-2xl sm:rounded-2xl">
          <header className="flex items-center justify-between border-b border-ui-border-base px-5 py-4">
            <h2 id="category-filter-heading" className="font-semibold">{activeGroup?.label || "همه فیلترها"}</h2>
            <button type="button" aria-label="بستن" onClick={() => setOpened(null)} className="p-2 focus-visible:ring-2">×</button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {!(activeGroup ? [activeGroup] : groups).length
              ? <p className="text-sm text-ui-fg-subtle">برای این دسته‌بندی فیلتری موجود نیست.</p>
              : (activeGroup ? [activeGroup] : groups).map((group) => <fieldset key={group.key} className="mb-6">
                <legend className="mb-3 font-medium">{group.label}</legend>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((value) => {
                    const pressed = (draft[group.key] || []).includes(value)
                    return <button key={value} type="button" aria-pressed={pressed}
                      onClick={() => setDraft((current) => toggleFacetValue(current, group.key, value))}
                      className={`min-h-11 border px-4 py-2 text-sm focus-visible:ring-2 ${pressed ? "border-ui-border-interactive bg-ui-bg-subtle" : "border-ui-border-base bg-white"}`}>
                      {value}
                    </button>
                  })}
                </div>
              </fieldset>)}
            <p className="mt-4 text-xs text-ui-fg-subtle">
              موجودی نهایی گونهٔ انتخاب‌شده بر اساس منطقه هنگام سبد خرید یا پرداخت بررسی می‌شود.
            </p>
          </div>
          <footer className="sticky bottom-0 flex gap-3 border-t border-ui-border-base bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={() => { setDraft(clearFacetValues()); onClear() }} className="min-h-11 flex-1 border border-ui-border-base">پاک کردن</button>
            <button type="button" onClick={() => { onApply(draft); setOpened(null) }} className="min-h-11 flex-1 bg-ui-fg-base font-medium text-white">اعمال فیلتر</button>
          </footer>
        </div>
      </div>}
    </section>
  )
}
