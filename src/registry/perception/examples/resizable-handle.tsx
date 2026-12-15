import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/registry/perception/ui/resizable";

export default function ResizableHandleDemo() {
  return (
    <ResizablePanelGroup orientation="horizontal" className="min-h-50 max-w-md rounded-lg border">
      <ResizablePanel defaultSize="25%" minSize="15%">
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-medium">Sidebar</span>
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="75%" minSize="40%">
        <div className="flex h-full items-center justify-center p-6">
          <span className="font-medium">Content</span>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
