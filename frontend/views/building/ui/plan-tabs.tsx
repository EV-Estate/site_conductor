"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@evinvest/uikit";

import { useId, type KeyboardEvent } from "react";

import { Desk, type DeskLabels, type Plan } from "./desk";

/** Moves focus and selection together with the arrows, Home and End. */
function selectByKey(event: KeyboardEvent<HTMLButtonElement>) {
  const tabs = Array.from(
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="tab"]'
    ) ?? []
  );
  const at = tabs.indexOf(event.currentTarget);
  const to = {
    ArrowRight: at + 1,
    ArrowLeft: at - 1,
    Home: 0,
    End: tabs.length - 1,
  }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  // The kit's list handler moves the tab stop but not the focus.
  event.stopPropagation();
  const next = tabs[(to + tabs.length) % tabs.length];
  next?.focus();
  next?.click();
}

export function PlanTabs({
  plans,
  labels,
}: {
  plans: Plan[];
  labels: DeskLabels & { choose: string };
}) {
  const id = useId();
  // Only the selected panel is rendered, so one id serves every tab.
  const panelId = `${id}-panel`;
  const [first] = plans;
  if (plans.length < 2)
    return (
      <div className="plans">
        {first && <Desk plan={first} labels={labels} />}
      </div>
    );
  return (
    <Tabs className="plans" defaultValue={first?.id}>
      <TabsList aria-label={labels.choose}>
        {plans.map(plan => (
          <TabsTrigger
            key={plan.id}
            id={`${id}-${plan.id}`}
            value={plan.id}
            aria-controls={panelId}
            onKeyDown={selectByKey}
          >
            {plan.tab}
          </TabsTrigger>
        ))}
      </TabsList>
      {plans.map(plan => (
        <TabsContent
          key={plan.id}
          id={panelId}
          value={plan.id}
          aria-labelledby={`${id}-${plan.id}`}
        >
          <Desk plan={plan} labels={labels} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
