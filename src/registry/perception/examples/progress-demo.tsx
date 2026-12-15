"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/registry/perception/ui/progress";

export default function ProgressDemo() {
  const [value, setValue] = useState(13);
  useEffect(() => {
    const timer = setTimeout(() => setValue(66), 500);
    return () => clearTimeout(timer);
  }, []);
  return <Progress value={value} locale="en-US" aria-label="Upload progress" className="w-3/5" />;
}
