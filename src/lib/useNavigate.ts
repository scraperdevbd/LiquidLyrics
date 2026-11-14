import { useAppStore } from "../stores/app";
import type { PageId } from "../types";

export function useNavigate(): (page: PageId) => void {
  return useAppStore((state) => state.setPage);
}
