import { useEffect } from "react";

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} | PharmaReg`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}
