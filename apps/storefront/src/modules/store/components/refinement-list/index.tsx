"use client"

import { Dialog, Transition } from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import { Fragment, useCallback, useMemo, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import OptionsPicker from "./options-picker"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  "data-testid"?: string
}

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString())
      updater(params)
      params.delete("page")

      const queryString = params.toString()
      const currentQuery = searchParams.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      const currentPath = currentQuery
        ? `${pathname}?${currentQuery}`
        : pathname

      if (nextPath !== currentPath) {
        router.push(nextPath)
      }
    },
    [pathname, router, searchParams]
  )

  const setQueryParams = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))

  const selectedOptionValueIds = useMemo(
    () => parseOptionValueIds(searchParams),
    [searchParams]
  )

  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((valueId) =>
        params.append(OPTION_VALUE_QUERY_KEY, valueId)
      )
    })

  const FilterPanel = () => (
    <div dir="rtl" className="flex flex-col gap-8">
      <SortProducts
        sortBy={sortBy}
        setQueryParams={setQueryParams}
        data-testid={dataTestId}
      />
      {!hideOptionsPicker && (
        <OptionsPicker
          selectedValueIds={selectedOptionValueIds}
          setOptionValueIds={setOptionValueIds}
        />
      )}
    </div>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        className="mb-5 flex w-full items-center justify-center gap-2 rounded-lg border border-ui-border-base px-4 py-3 text-small-semi text-ui-fg-base small:hidden"
        aria-haspopup="dialog"
        aria-expanded={isMobileOpen}
        data-testid="mobile-category-filter-trigger"
      >
        فیلتر و مرتب‌سازی
      </button>

      <Transition appear show={isMobileOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-[75] small:hidden"
          onClose={() => setIsMobileOpen(false)}
          dir="rtl"
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-ui-bg-overlay backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-hidden">
            <div className="absolute inset-y-0 right-0 flex max-w-full">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-300"
                enterFrom="translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-200"
                leaveFrom="translate-x-0"
                leaveTo="translate-x-full"
              >
                <Dialog.Panel className="flex h-full w-screen max-w-md flex-col bg-ui-bg-base shadow-elevation-modal">
                  <div className="flex items-center justify-between border-b border-ui-border-base px-4 py-4">
                    <Dialog.Title className="text-large-semi text-ui-fg-base">
                      فیلترهای دسته‌بندی
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={() => setIsMobileOpen(false)}
                      aria-label="بستن فیلترها"
                      className="text-ui-fg-muted hover:text-ui-fg-base"
                    >
                      <XMark />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5">
                    <FilterPanel />
                  </div>
                  <div className="border-t border-ui-border-base p-4">
                    <button
                      type="button"
                      onClick={() => setIsMobileOpen(false)}
                      className="w-full rounded-lg bg-ui-bg-interactive px-4 py-3 text-small-semi text-ui-fg-on-color"
                    >
                      نمایش محصولات
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>

      <aside
        dir="rtl"
        className="hidden small:mr-[1.675rem] small:block small:w-[250px] small:shrink-0 small:py-4"
      >
        <FilterPanel />
      </aside>
    </>
  )
}

export default RefinementList
