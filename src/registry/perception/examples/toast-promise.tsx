"use client";

import { Button } from "@/registry/perception/ui/button";
import { toast } from "@/registry/perception/ui/toast";

const deploy = (fail: boolean) =>
  new Promise<string>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("Build failed")) : resolve("northwind-web")), 2000));

export default function ToastPromise() {
  const run = (fail: boolean) =>
    toast
      .promise(deploy(fail), {
        loading: { title: "Deploying...", description: "Building northwind-web." },
        success: (name) => ({ title: "Deployed", description: `${name} is live.` }),
        error: (error) => ({ title: "Deploy failed", description: error instanceof Error ? error.message : "Something went wrong." }),
      })
      .catch(() => {});

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="outline" onClick={() => run(false)}>
        Deploy
      </Button>
      <Button variant="outline" onClick={() => run(true)}>
        Deploy and fail
      </Button>
    </div>
  );
}
