import { useEffect, useState } from "react";
import { homepageServices } from "../services";

type ConfigVariant = 'live' | 'draft';

export const useHomepageConfig = (variant: ConfigVariant = 'live') => {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const config = variant === 'draft'
          ? (await homepageServices.getDraftConfigOrSeed()).draft
          : await homepageServices.getLiveConfigOrDefault();
        if (!isMounted) return;
        setSections(config.sections.filter((section) => section.visible));
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [variant]);

  return { sections, isLoading };
};
