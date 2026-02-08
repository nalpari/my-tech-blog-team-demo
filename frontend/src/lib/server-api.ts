/**
 * Returns the API base URL for server-side fetch calls.
 * Inside Docker, the frontend container cannot reach the backend via localhost.
 * INTERNAL_API_URL (e.g. http://backend:8080/api) is used for server-to-server
 * communication within the Docker network.
 * Falls back to NEXT_PUBLIC_API_URL for local development outside Docker.
 */
export function getServerApiUrl(): string {
  return process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
}
