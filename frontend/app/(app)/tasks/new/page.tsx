"use client";

/**
 * /tasks/new — the New Task builder page.
 *
 * Thin page wrapper: a page header with "Save as Template" + "Run Now" actions
 * (wired to the form via a registered-actions bridge) and the `NewTaskForm`.
 */

import * as React from "react";
import { motion } from "framer-motion";
import { Play, Save, Sparkles, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { NewTaskForm } from "@/components/tasks/new-task-form";

interface FormActions {
  runNow: () => void;
  saveTemplate: () => void;
  submitting: boolean;
}

export default function NewTaskPage() {
  const actionsRef = React.useRef<FormActions | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const registerActions = React.useCallback((actions: FormActions) => {
    actionsRef.current = actions;
    setSubmitting(actions.submitting);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl gradient-primary text-white shadow-lg shadow-violet-500/25">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">New Task</h1>
            <p className="text-sm text-muted-foreground">
              Describe your goal in plain English and let an agent get it done.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => actionsRef.current?.saveTemplate()}
            type="button"
          >
            <Save className="h-4 w-4" />
            Save as Template
          </Button>
          <Button
            variant="gradient"
            onClick={() => actionsRef.current?.runNow()}
            disabled={submitting}
            type="button"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run Now
          </Button>
        </div>
      </motion.div>

      <NewTaskForm registerActions={registerActions} />
    </div>
  );
}
