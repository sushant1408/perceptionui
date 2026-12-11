import { CodeBlock } from "./code-block";
import { getItemSource } from "./registry-source";

/** Every file a registry item ships, titled and copyable, for manual installation. */
export async function ComponentSource({ name }: { name: string }) {
  const files = await getItemSource(name);
  return files.map((file) => (
    <CodeBlock
      key={file.path}
      code={file.code}
      lang={file.path.endsWith(".css") ? "css" : "tsx"}
      title={file.path.split("/").pop()}
    />
  ));
}
