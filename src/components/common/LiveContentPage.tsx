import { ContentPage } from "@/components/common/ContentPage";
import { useCatalog } from "@/lib/catalog-context";
import type { PageId } from "@/lib/content-store";

export function LiveContentPage({ id }: { id: PageId }) {
  const { content, ready } = useCatalog();
  if (!ready) {
    return <p className="container-page py-12 text-sm text-muted-foreground">Loading page…</p>;
  }
  return <ContentPage page={content.pages[id]} />;
}
