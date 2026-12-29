"use client"

import { Dialog, Transition } from "@headlessui/react"
import { XMark } from "@medusajs/icons"
import { Fragment, useState } from "react"
import { useSortBy } from "react-instantsearch"

import FilterRadioGroup from "@modules/common/components/filter-radio-group"
import {
  BRAND_ATTRIBUTE,
  CATEGORY_ATTRIBUTE,
  LABELS_ATTRIBUTE,
  getSortOptions,
} from "./attributes"
import CurrentRefinements from "./current-refinements"
import OnSaleToggle from "./on-sale-toggle"
import OptionRefinements from "./option-refinements"
import PriceRange from "./price-range"
import RefinementGroup from "./refinement-group"

const SortProducts = ({ currencyCode }: { currencyCode: string }) => {
  const items = getSortOptions(currencyCode)
  const { currentRefinement, refine } = useSortBy({ items })

  return (
    <FilterRadioGroup
      title="مرتب‌سازی"
      items={items}
      value={currentRefinement}
      handleChange={refine}
      data-testid="sort-by-container"
    />
  )
}

const FilterPanel = ({
  currencyCode,
  hideCategoryFilter,
}: {
  currencyCode: string
  hideCategoryFilter: boolean
}) => (
  <div dir="rtl" className="flex flex-col gap-8">
    <SortProducts currencyCode={currencyCode} />
    <CurrentRefinements currencyCode={currencyCode} />
    <OptionRefinements />
    <PriceRange currencyCode={currencyCode} />
    <OnSaleToggle currencyCode={currencyCode} />
    <RefinementGroup attribute={BRAND_ATTRIBUTE} title="برند" />
    {!hideCategoryFilter && (
      <RefinementGroup attribute={CATEGORY_ATTRIBUTE} title="دسته‌بندی" />
    )}
    <RefinementGroup attribute={LABELS_ATTRIBUTE} title="برچسب‌ها" />
  </div>
)

const StoreRefinements = ({
  currencyCode,
  hideCategoryFilter = false,
}: {
  currencyCode: string
  hideCategoryFilter?: boolean
}) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        className="mb-5 flex w-full items-center justify-center gap-2 rounded-lg border border-ui-border-base px-4 py-3 text-small-semi text-ui-fg-base small:hidden"
        aria-haspopup="dialog"
        aria-expanded={isMobileOpen}
        data-testid="mobile-filter-trigger"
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
                      فیلتر و مرتب‌سازی
                    </Dialog.Title>
                    <button
                      type="button"
                      onClick={() => setIsMobileOpen(false)}
                      aria-label="بستن فیلترها"
                      className="text-ui-fg-muted hover:text-ui-fg-base"
                      data-testid="close-mobile-filters"
                    >
                      <XMark />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-5">
                    <FilterPanel
                      currencyCode={currencyCode}
                      hideCategoryFilter={hideCategoryFilter}
                    />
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
        <FilterPanel
          currencyCode={currencyCode}
          hideCategoryFilter={hideCategoryFilter}
        />
      </aside>
    </>
  )
}

export default StoreRefinements
