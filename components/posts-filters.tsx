"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon } from "./icons";
import { Dropdown } from "./interactive";
import { PlatformIcon } from "./platform-icon";

/** `platformId` opts a row into showing its brand logo — the fastest way to
 *  scan a list of 11 near-identically-shaped names. */
type Option = { value: string; label: string; platformId?: string };

export function PostsFilters({
  typeOptions,
  platformOptions,
}: {
  typeOptions: Option[];
  platformOptions: Option[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function hrefFor(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all" || (key === "sort" && value === "recent")) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    return `/dashboard/posts${params.toString() ? `?${params}` : ""}`;
  }

  function setParam(key: string, value: string) {
    router.push(hrefFor(key, value));
  }

  return (
      <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
        <label className="w-full min-w-0 sm:w-64">
          <span className="sr-only">Search posts</span>
          <span className="relative block">
            <Icon
              name="search"
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              className="h-10 w-full rounded-full border border-line bg-page py-2 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-muted/75 focus:border-primary focus:ring-2 focus:ring-primary/15"
              defaultValue={searchParams.get("q") ?? ""}
              placeholder="Search posts"
              onKeyDown={(e) => {
                if (e.key === "Enter") setParam("q", e.currentTarget.value.trim());
              }}
              onBlur={(e) => setParam("q", e.currentTarget.value.trim())}
            />
          </span>
        </label>
        <FilterDropdown
            label="Sort"
            value={searchParams.get("sort") ?? "recent"}
            options={[
              { value: "recent", label: "Most recent" },
              { value: "oldest", label: "Oldest first" },
            ]}
            hrefFor={(value) => hrefFor("sort", value)}
          />
        <FilterDropdown
            label="Type"
            value={searchParams.get("type") ?? "all"}
            options={typeOptions}
            hrefFor={(value) => hrefFor("type", value)}
          />
        <FilterDropdown
            label="Platform"
            value={searchParams.get("platform") ?? "all"}
            options={platformOptions}
            hrefFor={(value) => hrefFor("platform", value)}
          />
      </div>
  );
}

function FilterDropdown({
  label,
  value,
  options,
  hrefFor,
}: {
  label: string;
  value: string;
  options: Option[];
  hrefFor: (value: string) => string;
}) {
  // Optimistic: the trigger label and checkmark flip instantly on click,
  // ahead of the real navigation settling.
  const [optimisticValue, setOptimisticValue] = useState(value);
  useEffect(() => setOptimisticValue(value), [value]);
  const selected = options.find((option) => option.value === optimisticValue) ?? options[0];
  return (
    <div className="min-w-0">
      <Dropdown
        align="right"
        width={220}
        trigger={
          <button
            type="button"
            aria-label={`${label}: ${selected.label}`}
            className={`btn-subtle h-10 max-w-44 ${selected !== options[0] ? "!border-ink" : ""}`}
          >
            <span className="flex min-w-0 items-center gap-2">
              {selected.platformId && <PlatformIcon id={selected.platformId} size={16} />}
              <span className="truncate">{selected.label}</span>
            </span>
            <Icon name="chevronDown" size={15} className="shrink-0 text-muted" />
          </button>
        }
      >
        {/* Tall enough for "All" + 11 platforms so the tail isn't hidden
            behind a scrollbar nobody notices; still scrolls on short screens. */}
        <div className="max-h-[min(27rem,60vh)] overflow-y-auto py-1">
          {options.map((option) => {
            const active = option.value === optimisticValue;
            return (
              <Link
                key={option.value}
                href={hrefFor(option.value)}
                onClick={() => setOptimisticValue(option.value)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold transition-colors hover:bg-page ${
                  active ? "text-primary-deep" : "text-ink"
                }`}
              >
                <Icon
                  name="check"
                  size={14}
                  className={`shrink-0 ${active ? "text-primary-deep" : "opacity-0"}`}
                />
                {option.platformId && <PlatformIcon id={option.platformId} size={16} />}
                <span className="truncate">{option.label}</span>
              </Link>
            );
          })}
        </div>
      </Dropdown>
    </div>
  );
}
