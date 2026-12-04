"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Container } from "@/components/container";
import { notify } from "@/components/notify";
import { DeleteTaskDialog } from "@/components/planner/delete-task-dialog";
import { MobileWorkspaceControls, SiteFooter, SiteHeader } from "@/components/planner/site-chrome";
import { PermissionNotice, SpaceHeader } from "@/components/planner/space-header";
import { SpaceSummary } from "@/components/planner/space-summary";
import { EmptyState, ErrorState, LoadingState, NoResults } from "@/components/planner/states";
import { currentRole, moveTask } from "@/components/planner/task-actions";
import { TaskBoard } from "@/components/planner/task-board";
import { TaskFormDialog, type TaskFormConfig } from "@/components/planner/task-form-dialog";
import { TaskList } from "@/components/planner/task-list";
import type { TaskHandlers } from "@/components/planner/task-menu";
import { TaskToolbar } from "@/components/planner/task-toolbar";
import { UpgradeDialog } from "@/components/planner/upgrade-dialog";
import { useIsPhone, useToday } from "@/hooks/use-client-values";
import { todayKey } from "@/lib/dates";
import { ApiError, errorMessage, isRetryable } from "@/lib/fake-api";
import { effectiveRole, permissionsFor } from "@/lib/permissions";
import { setPreferences, usePreferences, type View } from "@/lib/preferences";
import { useTaskStore, taskStore } from "@/lib/task-store";
import { filterTasks, sampleTasks, sortTasks, summarize, type StatusFilter } from "@/lib/tasks";
import { SPACES, TASK_LIMIT, type SpaceId, type Status, type Task, type TaskInput } from "@/lib/types";

/** The whole app: header, the active space's tasks, dialogs and footer. */
export function Planner() {
  const prefs = usePreferences();
  const store = useTaskStore();
  const today = useToday();
  const isPhone = useIsPhone();

  const space = prefs.space;
  const spaceLabel = SPACES[space].label;
  const role = effectiveRole(space, prefs.teamRole);
  const permissions = permissionsFor(role);
  // Until a view is picked: board on desktop, list on phones.
  const view: View = prefs.view ?? (isPhone ? "list" : "board");

  const current = store[space];
  const tasks = current.tasks;
  const loading = current.status === "idle" || current.status === "loading";
  const ready = current.status === "ready";
  const isPending = Object.keys(current.pending).length > 0;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const activeFilter: StatusFilter = view === "list" ? statusFilter : "all";

  const formKey = useRef(0);
  const [formOpen, setFormOpen] = useState(false);
  const [formConfig, setFormConfig] = useState<TaskFormConfig | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [addingSamples, setAddingSamples] = useState(false);

  // Load the active space from the fake API the first time it's shown.
  useEffect(() => {
    taskStore.ensureLoaded(space);
  }, [space]);

  // Press "N" anywhere (outside text fields and dialogs) to add a task.
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== "n" || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select, [contenteditable='true'], [role='dialog'], [role='alertdialog']")) {
      return;
    }
    if (formOpen || deleteOpen || upgradeOpen) return;
    event.preventDefault();
    openCreate();
  });
  useEffect(() => {
    const handler = (event: KeyboardEvent) => onShortcut(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const visibleTasks = useMemo(
    () => sortTasks(filterTasks(tasks, query, activeFilter), prefs.sort),
    [tasks, query, activeFilter, prefs.sort],
  );
  const summary = useMemo(() => (ready ? summarize(tasks, today) : null), [ready, tasks, today]);

  function openCreate(status: Status = "todo") {
    if (!permissions.canCreate || !ready) return;
    if (tasks.length >= TASK_LIMIT) {
      setUpgradeOpen(true);
      return;
    }
    formKey.current += 1;
    setFormConfig({
      mode: "create",
      defaults: { title: "", dueDate: todayKey(), status },
      key: formKey.current,
    });
    setFormOpen(true);
  }

  function openEdit(task: Task) {
    formKey.current += 1;
    setFormConfig({ mode: "edit", task, defaults: task, key: formKey.current });
    setFormOpen(true);
  }

  async function submitForm(input: TaskInput) {
    if (!formConfig) return;
    const role = currentRole(space);

    if (formConfig.mode === "create") {
      try {
        await taskStore.create(space, role, input);
      } catch (error) {
        // Someone hit the limit between opening the form and saving: show the upgrade message.
        if (error instanceof ApiError && error.code === "LIMIT_REACHED") {
          setFormOpen(false);
          setUpgradeOpen(true);
          return;
        }
        throw error;
      }
      setFormOpen(false);
      notify.success("Task added", { description: input.title });
      return;
    }

    const task = formConfig.task!;
    const patch: Partial<TaskInput> = {};
    if (input.title !== task.title) patch.title = input.title;
    if (input.dueDate !== task.dueDate) patch.dueDate = input.dueDate;
    if (input.status !== task.status) patch.status = input.status;
    if (Object.keys(patch).length > 0) {
      await taskStore.update(space, role, task.id, patch);
      notify.success("Changes saved", { description: input.title });
    }
    setFormOpen(false);
  }

  async function confirmDelete(task: Task) {
    await taskStore.remove(space, currentRole(space), task.id);
    setDeleteOpen(false);
    notify.success("Task deleted", { description: task.title });
  }

  async function addSamples() {
    setAddingSamples(true);
    try {
      const created = await taskStore.createMany(space, currentRole(space), sampleTasks(space, todayKey()));
      notify.success(`Added ${created.length} sample tasks`, {
        description: `Add one more to reach the free limit of ${TASK_LIMIT}.`,
      });
    } catch (error) {
      notify.error("Couldn't add sample tasks", {
        id: "add-samples",
        description: errorMessage(error),
        action: isRetryable(error) ? { label: "Retry", onClick: () => void addSamples() } : undefined,
      });
    } finally {
      setAddingSamples(false);
    }
  }

  const handlers: TaskHandlers = {
    onEdit: openEdit,
    onMove: (task, status) => void moveTask(space, task.id, task.title, status),
    onToggleDone: (task) => void moveTask(space, task.id, task.title, task.status === "done" ? "todo" : "done"),
    onDelete: (task) => {
      setDeleteTarget(task);
      setDeleteOpen(true);
    },
  };

  const workspace = {
    space,
    onSpaceChange: (next: SpaceId) => setPreferences({ space: next }),
    role: prefs.teamRole,
    onRoleChange: (next: typeof prefs.teamRole) => setPreferences({ teamRole: next }),
  };

  function renderTasks() {
    if (loading) return <LoadingState view={view} />;
    if (current.status === "error") {
      return <ErrorState message={current.error ?? ""} onRetry={() => void taskStore.load(space)} />;
    }
    if (tasks.length === 0) {
      return (
        <EmptyState
          spaceLabel={spaceLabel}
          canCreate={permissions.canCreate}
          onCreate={() => openCreate()}
          onAddSamples={() => void addSamples()}
          addingSamples={addingSamples}
        />
      );
    }
    if (visibleTasks.length === 0) {
      return (
        <NoResults
          onClear={() => {
            setQuery("");
            setStatusFilter("all");
          }}
        />
      );
    }
    const shared = { tasks: visibleTasks, today, permissions, handlers, pending: current.pending };
    return view === "board" ? (
      <TaskBoard {...shared} onAdd={openCreate} />
    ) : (
      <TaskList {...shared} totalCount={tasks.length} />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader {...workspace} />
      <main className="flex-1">
        <Container className="flex flex-col gap-6 py-6 sm:py-10">
          <MobileWorkspaceControls {...workspace} />
          <SpaceHeader space={space} canCreate={permissions.canCreate} ready={ready} onCreate={() => openCreate()} />
          {space === "team" && <PermissionNotice role={role} />}
          <SpaceSummary summary={summary} loading={loading} onUpgrade={() => setUpgradeOpen(true)} />
          <section aria-label={`${spaceLabel} tasks`} className="flex flex-col gap-4">
            <TaskToolbar
              query={query}
              onQueryChange={setQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sort={prefs.sort}
              onSortChange={(sort) => setPreferences({ sort })}
              view={view}
              onViewChange={(next) => setPreferences({ view: next })}
              onReload={() => void taskStore.load(space)}
              reloadDisabled={loading || isPending}
            />
            {renderTasks()}
          </section>
        </Container>
      </main>
      <SiteFooter />

      {formConfig && (
        <TaskFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          config={formConfig}
          spaceLabel={spaceLabel}
          onSubmit={submitForm}
        />
      )}
      <DeleteTaskDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        task={deleteTarget}
        spaceLabel={spaceLabel}
        onConfirm={confirmDelete}
      />
      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        spaceLabel={spaceLabel}
        isOwner={role === "owner"}
      />
    </MotionConfig>
  );
}
