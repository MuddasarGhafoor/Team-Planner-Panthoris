"use client";

import { ArrowDownUp, Columns3, ListFilter, Rows3, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { View } from "@/lib/preferences";
import { SORT_LABELS, type SortKey, type StatusFilter } from "@/lib/tasks";
import { STATUS_LABELS, STATUSES } from "@/lib/types";

const FILTER_ITEMS = [
  { value: "all", label: "All statuses" },
  ...STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];
const SORT_ITEMS = (Object.keys(SORT_LABELS) as SortKey[]).map((key) => ({ value: key, label: SORT_LABELS[key] }));

/** Search, status filter (list view), sort, reload and the board/list switch. */
export function TaskToolbar({
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  onReload,
  reloadDisabled,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (filter: StatusFilter) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  view: View;
  onViewChange: (view: View) => void;
  onReload: () => void;
  reloadDisabled: boolean;
}) {
  return (
    // Phones and small tablets: search + reload + view on the first row, filter + sort below.
    // From `md`: everything on one row.
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative order-1 min-w-0 flex-1 md:w-60 md:flex-none lg:w-72">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="text"
          inputMode="search"
          aria-label="Search tasks"
          placeholder="Search tasks"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onQueryChange("");
          }}
          className="h-9 bg-card pr-8 pl-8"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label="Clear search"
            className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
            onClick={() => onQueryChange("")}
          >
            <X />
          </Button>
        )}
      </div>

      <div className="order-3 flex w-full items-center gap-2 md:order-2 md:ml-auto md:w-auto">
        {view === "list" && (
          <Select
            value={statusFilter}
            items={FILTER_ITEMS}
            onValueChange={(next) => {
              if (next) onStatusFilterChange(next as StatusFilter);
            }}
          >
            <SelectTrigger aria-label="Filter by status" className="h-9! min-w-0 flex-1 bg-card md:w-38 md:flex-none">
              <ListFilter className="text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTER_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        <Select
          value={sort}
          items={SORT_ITEMS}
          onValueChange={(next) => {
            if (next) onSortChange(next as SortKey);
          }}
        >
          <SelectTrigger aria-label="Sort tasks" className="h-9! min-w-0 flex-1 bg-card md:w-40 md:flex-none">
            <ArrowDownUp className="text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="order-2 flex items-center gap-2 md:order-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="Reload tasks"
                disabled={reloadDisabled}
                onClick={onReload}
                className="bg-card"
              />
            }
          >
            <RefreshCw />
          </TooltipTrigger>
          <TooltipContent>Reload from the API</TooltipContent>
        </Tooltip>

        <ToggleGroup
          aria-label="View"
          spacing={1}
          value={[view]}
          onValueChange={(next) => {
            const value = next[0];
            if (value === "board" || value === "list") onViewChange(value);
          }}
          className="rounded-lg border bg-muted p-0.5"
        >
          <ToggleGroupItem
            value="board"
            aria-label="Board view"
            title="Board view"
            className="h-7 px-2 text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            <Columns3 />
            <span className="hidden lg:inline">Board</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="list"
            aria-label="List view"
            title="List view"
            className="h-7 px-2 text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
          >
            <Rows3 />
            <span className="hidden lg:inline">List</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}
