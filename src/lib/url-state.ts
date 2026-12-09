/** Replace the query string without a navigation; useSearchParams picks the change up. */
export function replaceUrl(params: URLSearchParams): void {
  const query = params.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}
