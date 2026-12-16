import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/perception/ui/resizable";

export default function ResizableVertical() {
  return (
    <ResizablePanelGroup orientation="vertical" className="min-h-50 max-w-md rounded-lg border">
      <ResizablePanel defaultSize="25%">
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-medium">Header</span>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize="75%">
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-medium">Content</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
