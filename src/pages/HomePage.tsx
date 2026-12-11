import React from 'react';
import Layout from '../components/layout/Layout';
import HomepageSections from '../components/homepage/HomepageSections';
import { MetaTags } from '../components/layout/OGgraph';

const HomePage: React.FC = () => {
  return (
    <Layout>
      <MetaTags
        title="Discover Your Next Favorite Book"
        description="From bestsellers to hidden gems, find the perfect books for your reading journey. Quality literature at competitive prices."
        keywords="buy books online, bestsellers, new releases, book store, fiction, non-fiction"
      />

      <HomepageSections />
    </Layout>
  );
};

export default HomePage;
