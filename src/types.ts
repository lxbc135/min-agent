export type ToolName =
  | "list_files"
  | "read_file"
  | "write_file"
  | "create_vue_hello_world_app"
  | "final";

export interface ReActStep {
  thought: string;
  action: ToolName;
  actionInput?: Record<string, unknown>;
}

export interface ToolResult {
  ok: boolean;
  output: string;
}
