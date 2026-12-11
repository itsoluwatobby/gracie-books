import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';
import HomepageSections from '../components/homepage/HomepageSections';
import { MetaTags } from '../components/layout/OGgraph';
import { PageRoutes } from '../utils/pageRoutes';

const HomepagePreviewPage: React.FC = () => {
  return (
    <Layout>
      <MetaTags
        title="Homepage Preview"
        description="Admin preview of unpublished homepage changes."
        noindex
      />

      <div className="bg-amber-400 text-amber-950 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
        <span className="text-sm font-medium">
          Preview mode — this shows your saved draft, not what's currently live on the site.
        </span>
        <Link to={PageRoutes.dashboard} className="flex items-center gap-1 text-sm font-semibold underline">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>

      <HomepageSections variant="draft" />
    </Layout>
  );
};

export default HomepagePreviewPage;
