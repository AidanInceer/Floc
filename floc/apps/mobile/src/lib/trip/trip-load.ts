type Rejection = { data?: { code?: string } | null; message?: string } | null;

export const COULD_NOT_CONNECT = "Could not connect. Check your connection and try again.";

export function tripLoad(query: {
  isError: boolean;
  hasData: boolean;
  error: Rejection;
}): "show" | "leave" | "retry" {
  if (!query.isError) return "show";
  const code = query.error?.data?.code;
  if (code === "NOT_FOUND" || code === "FORBIDDEN") return "leave";
  return query.hasData ? "show" : "retry";
}

export function joinProblem(error: NonNullable<Rejection>, deadLink: string): string {
  const code = error.data?.code;
  if (!code) return COULD_NOT_CONNECT;
  return code === "BAD_REQUEST" ? (error.message ?? deadLink) : deadLink;
}
