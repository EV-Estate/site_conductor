"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@evinvest/uikit";

import { Desk, type DeskLabels, type Plan } from "./desk";

export function PlanTabs({
  plans,
  labels,
}: {
  plans: Plan[];
  labels: DeskLabels & { choose: string };
}) {
  return (
    <Tabs className="plans" defaultValue={plans[0]?.id}>
      {plans.length > 1 && (
        <TabsList aria-label={labels.choose}>
          {plans.map(plan => (
            <TabsTrigger key={plan.id} value={plan.id}>
              {plan.tab}
            </TabsTrigger>
          ))}
        </TabsList>
      )}
      {plans.map(plan => (
        <TabsContent key={plan.id} value={plan.id}>
          <Desk plan={plan} labels={labels} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
