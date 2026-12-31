"use client";

import { useEffect, useState } from "react";
import { buttonStyles } from "@/shared/components/ui/button-styles";
import { fetchDemoComparisons, type DemoComparison } from "@/shared/demo/api";

/** Referencias de ejemplo que la demostración puede comparar. */
export function DemoReferences({ onChoose }: { onChoose: (reference: string) => void }) {
  const [samples, setSamples] = useState<DemoComparison[]>([]);

  useEffect(() => {
    let active = true;
    fetchDemoComparisons().then((found) => {
      if (active) setSamples(found);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ul aria-label="Referencias de ejemplo" className="flex flex-wrap gap-2">
      {samples.map(({ label, reference }) => (
        <li key={label} className="flex">
          <button
            type="button"
            onClick={() => onChoose(reference)}
            className={buttonStyles({ variant: "secondary" })}
          >
            {label}
          </button>
        </li>
      ))}
    </ul>
  );
}
