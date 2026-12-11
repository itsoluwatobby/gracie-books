export const getDefaultHomepageConfig = (): HomepageConfig => ({
  updatedAt: new Date().toISOString(),
  sections: [
    {
      id: 'hero',
      type: 'hero',
      visible: true,
      content: {
        heading: 'Discover Your Next Favorite Book',
        subheading: 'From bestsellers to hidden gems, find the perfect books for your reading journey.',
        backgroundImage: 'https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750',
        primaryCta: { label: 'Browse Collection', link: '/books' },
        secondaryCta: { label: 'New Books', link: '/new-releases' },
      } satisfies HomepageHeroContent,
    },
    {
      id: 'categories',
      type: 'categoryCards',
      visible: true,
      content: {
        heading: 'Explore Our Categories',
        cards: [
          { icon: 'TrendingUp', title: 'Bestsellers', description: "Discover the most popular books that readers can't put down.", link: '/bestsellers', linkLabel: 'View Bestsellers' },
          { icon: 'BookOpen', title: 'New Books', description: 'Be among the first to read the latest and most anticipated titles.', link: '/new-releases', linkLabel: 'View New Books' },
          { icon: 'ShoppingBag', title: 'Special Deals', description: "Great books at amazing prices. Limited-time offers you don't want to miss.", link: '/pending', linkLabel: 'View Deals' },
        ],
      } satisfies HomepageCategoryCardsContent,
    },
    {
      id: 'featured',
      type: 'bookGrid',
      visible: true,
      content: { source: 'featured', heading: 'Featured Books', viewAllLink: '/books', viewAllLabel: 'View All' } satisfies HomepageBookGridContent,
    },
    {
      id: 'bestsellers',
      type: 'bookGrid',
      visible: true,
      content: { source: 'bestsellers', heading: 'Bestsellers', viewAllLink: '/bestsellers', viewAllLabel: 'View All' } satisfies HomepageBookGridContent,
    },
    {
      id: 'newArrivals',
      type: 'bookGrid',
      visible: true,
      content: { source: 'newArrivals', heading: 'New Arrivals', viewAllLink: '/new-releases', viewAllLabel: 'View All' } satisfies HomepageBookGridContent,
    },
    {
      id: 'newsletter',
      type: 'newsletter',
      visible: true,
      content: {
        heading: 'Stay Updated with {appName}',
        subheading: 'Subscribe to our newsletter for the latest book releases, author interviews, and exclusive deals.',
      } satisfies HomepageNewsletterContent,
    },
    {
      id: 'whatWeStandFor',
      type: 'valueCards',
      visible: true,
      content: {
        heading: 'What We Stand For',
        cards: [
          { icon: 'Recycle', title: 'Sustainability', description: 'Giving books a second life reduces waste and promotes environmental responsibility.' },
          { icon: 'Heart', title: 'Affordability', description: 'Quality books at prices that make reading accessible to everyone.' },
          { icon: 'Star', title: 'Quality', description: 'Every book is carefully inspected to ensure you receive excellent condition items.' },
          { icon: 'Users', title: 'Community', description: 'Building connections between book lovers and fostering a reading community.' },
        ],
      } satisfies HomepageValueCardsContent,
    },
    {
      id: 'howWeWork',
      type: 'valueCards',
      visible: true,
      content: {
        heading: 'How We Work',
        cards: [
          { icon: 'Truck', title: 'Delivery & Pickup', description: 'Choose between convenient home delivery or pickup from our location. We offer flexible options to suit your schedule and preferences.' },
          { icon: 'Shield', title: 'Payment Validates Order', description: 'Your order is confirmed only after payment is received. This ensures availability and helps us maintain accurate inventory.' },
          { icon: 'Package', title: '4-Week Stockpile', description: 'We maintain a rolling inventory with fresh arrivals every week. Books are held for up to 4 weeks before being rotated.' },
          { icon: 'BookOpen', title: 'Quality Assurance', description: 'Each book undergoes careful inspection for condition, completeness, and readability before being added to our collection.' },
        ],
      } satisfies HomepageValueCardsContent,
    },
  ],
});

export const ADDABLE_HOMEPAGE_SECTION_TYPES: HomepageSectionType[] = ['categoryCards', 'valueCards', 'customText', 'newsletter'];

export const getDefaultSectionContent = (type: HomepageSectionType): HomepageSectionContent => {
  switch (type) {
    case 'categoryCards':
      return { heading: 'New Section', cards: [{ icon: 'Star', title: 'Card title', description: 'Card description', link: '/', linkLabel: 'Learn more' }] };
    case 'valueCards':
      return { heading: 'New Section', cards: [{ icon: 'Star', title: 'Card title', description: 'Card description' }] };
    case 'newsletter':
      return { heading: 'Stay Updated with {appName}', subheading: 'Subscribe for updates.' };
    case 'customText':
      return { heading: 'New Section', body: 'Write something here.' };
    case 'hero':
      return { heading: '', subheading: '', backgroundImage: '', primaryCta: { label: '', link: '' }, secondaryCta: { label: '', link: '' } };
    case 'bookGrid':
      return { source: 'featured', heading: '', viewAllLink: '', viewAllLabel: '' };
  }
};
