import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CatalogItem } from "@/lib/catalog";
import { seedItems, setLiveItems } from "@/lib/catalog-live";
import {
  emptyOverrides,
  mergeCatalog,
  readCatalogOverrides,
  writeCatalogOverrides,
  type CatalogOverrides,
} from "@/lib/catalog-store";
import {
  emptyContent,
  mergeContent,
  readContentOverrides,
  writeContentOverrides,
  type ContentOverrides,
  type LiveContent,
} from "@/lib/content-store";
import { defaultFeatures, readFeatures, writeFeatures, type FeatureFlags } from "@/lib/feature-store";

interface CatalogValue {
  items: CatalogItem[];
  overrides: CatalogOverrides;
  features: FeatureFlags;
  content: LiveContent;
  contentOverrides: ContentOverrides;
  ready: boolean;
  saveOverrides: (next: CatalogOverrides) => void;
  saveFeatures: (next: FeatureFlags) => void;
  saveContent: (next: ContentOverrides) => void;
}

const CatalogContext = createContext<CatalogValue>({
  items: seedItems,
  overrides: emptyOverrides(),
  features: defaultFeatures,
  content: mergeContent(emptyContent()),
  contentOverrides: emptyContent(),
  ready: false,
  saveOverrides: () => undefined,
  saveFeatures: () => undefined,
  saveContent: () => undefined,
});

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [overrides, setOverrides] = useState<CatalogOverrides>(emptyOverrides);
  const [features, setFeatures] = useState<FeatureFlags>(defaultFeatures);
  const [contentOverrides, setContentOverrides] = useState<ContentOverrides>(emptyContent);
  const [ready, setReady] = useState(false);
  const items = useMemo(() => mergeCatalog(overrides), [overrides]);
  const content = useMemo(() => mergeContent(contentOverrides), [contentOverrides]);

  useEffect(() => {
    const nextOverrides = readCatalogOverrides();
    const nextFeatures = readFeatures();
    const nextContent = readContentOverrides();
    setOverrides(nextOverrides);
    setFeatures(nextFeatures);
    setContentOverrides(nextContent);
    setLiveItems(mergeCatalog(nextOverrides));
    setReady(true);
  }, []);

  useEffect(() => {
    setLiveItems(items);
  }, [items]);

  const saveOverrides = useCallback((next: CatalogOverrides) => {
    writeCatalogOverrides(next);
    setLiveItems(mergeCatalog(next));
    setOverrides(next);
  }, []);

  const saveFeatures = useCallback((next: FeatureFlags) => {
    writeFeatures(next);
    setFeatures(next);
  }, []);

  const saveContent = useCallback((next: ContentOverrides) => {
    writeContentOverrides(next);
    setContentOverrides(next);
  }, []);

  const value = useMemo(
    () => ({
      items,
      overrides,
      features,
      content,
      contentOverrides,
      ready,
      saveOverrides,
      saveFeatures,
      saveContent,
    }),
    [content, contentOverrides, features, items, overrides, ready, saveContent, saveFeatures, saveOverrides],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  return useContext(CatalogContext);
}
