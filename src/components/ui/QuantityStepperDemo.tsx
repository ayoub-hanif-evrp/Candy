"use client";

import { useState } from "react";
import { QuantityStepper } from "@/components/ui/QuantityStepper";

type QuantityStepperDemoProps = {
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
};

export function QuantityStepperDemo({
  label,
  decreaseLabel,
  increaseLabel,
}: QuantityStepperDemoProps) {
  const [value, setValue] = useState(1);

  return (
    <QuantityStepper
      value={value}
      onChange={setValue}
      min={1}
      max={5}
      label={label}
      decreaseLabel={decreaseLabel}
      increaseLabel={increaseLabel}
    />
  );
}
