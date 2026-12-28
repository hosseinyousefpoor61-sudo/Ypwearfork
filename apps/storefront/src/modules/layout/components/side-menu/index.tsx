"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { ArrowRightMini, ChevronDownMini, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text, clx } from "@modules/common/components/ui"
import { Fragment } from "react"
import CountrySelect from "../country-select"
import type { CategoryTreeNode } from "@lib/util/category-tree.mjs"

const SideMenuItems = [
  { label: "صفحه اصلی", href: "/" },
  { label: "همه محصولات", href: "/store" },
  { label: "حساب کاربری", href: "/account" },
  { label: "سبد خرید", href: "/cart" },
]

type CategoryMenuItemProps = {
  category: CategoryTreeNode
  onNavigate: () => void
}

const CategoryMenuItem = ({
  category,
  onNavigate,
}: CategoryMenuItemProps) => {
  const children = category.category_children ?? []

  return (
    <li className="border-b border-white/10 py-2">
      <div className="flex items-center justify-between gap-3">
        <LocalizedClientLink
          href={`/categories/${category.handle}`}
          onClick={onNavigate}
          className="min-w-0 flex-1 py-2 text-base hover:text-white focus-visible:outline-none focus-visible:underline"
        >
          {category.name}
        </LocalizedClientLink>
        {children.length > 0 && (
          <details className="group relative">
            <summary
              aria-label={`نمایش زیرشاخه‌های ${category.name}`}
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white [&::-webkit-details-marker]:hidden"
            >
              <ChevronDownMini className="transition-transform group-open:rotate-180" />
            </summary>
            <ul className="w-full space-y-1 border-r border-white/20 pr-3">
              {children.map((child) => (
                <CategoryMenuItem
                  key={child.id}
                  category={child}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          </details>
        )}
      </div>
    </li>
  )
}

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  categories: CategoryTreeNode[]
}

const SideMenu = ({ regions, categories }: SideMenuProps) => {
  const countryToggleState = useToggleState()

  return (
    <div className="h-full" dir="rtl">
      <div className="flex h-full items-center">
        <Popover className="flex h-full">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  className="relative flex h-full items-center transition-colors duration-200 hover:text-ui-fg-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-border-interactive"
                >
                  دسته‌بندی‌ها
                </Popover.Button>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[50] bg-black/40"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="opacity-0 -translate-x-2"
                enterTo="opacity-100 translate-x-0"
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100 translate-x-0"
                leaveTo="opacity-0 -translate-x-2"
              >
                <PopoverPanel className="absolute inset-y-0 right-0 z-[51] m-2 flex h-[calc(100vh-1rem)] w-[min(92vw,420px)] flex-col text-sm text-white shadow-xl">
                  <div
                    data-testid="nav-menu-popup"
                    className="flex h-full flex-col overflow-hidden rounded-xl bg-neutral-950"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                      <h2 className="text-lg font-semibold">دسته‌بندی پوشاک</h2>
                      <button
                        data-testid="close-menu-button"
                        onClick={close}
                        aria-label="بستن منو"
                        className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        <XMark />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-3">
                      <nav aria-label="دسته‌بندی محصولات">
                        <ul>
                          {categories.map((category) => (
                            <CategoryMenuItem
                              key={category.id}
                              category={category}
                              onNavigate={close}
                            />
                          ))}
                        </ul>
                      </nav>

                      <nav aria-label="پیوندهای فروشگاه" className="mt-6 border-t border-white/15 pt-3">
                        <ul className="space-y-1">
                          {SideMenuItems.map((item) => (
                            <li key={item.href}>
                              <LocalizedClientLink
                                href={item.href}
                                onClick={close}
                                className="block rounded-md px-2 py-3 text-sm hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                              >
                                {item.label}
                              </LocalizedClientLink>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    </div>

                    <div className="border-t border-white/10 px-5 py-4">
                      <div
                        className="flex items-center justify-between"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      <Text className="mt-4 txt-compact-small text-white/60">
                        © {new Date().getFullYear()} وای‌پ‌ویر
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
