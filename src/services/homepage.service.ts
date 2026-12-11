import { doc, getDoc, setDoc } from "firebase/firestore";
import { ApplicationDB } from "../firebase/config";
import { StorageModels } from "../utils/constants";
import { getDefaultHomepageConfig } from "../utils/defaultHomepageConfig";

type ConfigVariant = 'live' | 'draft';

class HomepageServices {
  private docRef(variant: ConfigVariant) {
    return doc(ApplicationDB, StorageModels.siteConfig, `homepage_${variant}`);
  }

  public async getConfig(variant: ConfigVariant): Promise<HomepageConfig | null> {
    const snapshot = await getDoc(this.docRef(variant));
    return snapshot.exists() ? (snapshot.data() as HomepageConfig) : null;
  }

  public async saveDraft(config: HomepageConfig) {
    const payload: HomepageConfig = { ...config, updatedAt: new Date().toISOString() };
    await setDoc(this.docRef('draft'), payload);
    return payload;
  }

  public async publish(config: HomepageConfig) {
    const payload: HomepageConfig = { ...config, updatedAt: new Date().toISOString() };
    await setDoc(this.docRef('draft'), payload);
    await setDoc(this.docRef('live'), payload);
    return payload;
  }

  public async getLiveConfigOrDefault(): Promise<HomepageConfig> {
    const live = await this.getConfig('live');
    if (live) return live;

    const fallback = getDefaultHomepageConfig();
    await setDoc(this.docRef('live'), fallback);
    return fallback;
  }

  public async getDraftConfigOrSeed(): Promise<{ draft: HomepageConfig; live: HomepageConfig | null }> {
    const [draft, live] = await Promise.all([this.getConfig('draft'), this.getConfig('live')]);
    if (draft) return { draft, live };

    const seed = live ?? getDefaultHomepageConfig();
    await setDoc(this.docRef('draft'), seed);
    return { draft: seed, live };
  }
}

export const homepageServices = new HomepageServices();
