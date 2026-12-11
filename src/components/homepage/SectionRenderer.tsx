import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../ui/Button';
import BookGrid from '../books/BookGrid';
import BookCardLoading from '../Loaders/BookCardLoading';
import { getIcon } from '../../utils/iconRegistry';

export type BookGridData = Record<HomepageBookGridSource, { books: Book[]; isLoading: boolean }>;

type SectionRendererProps = {
  section: HomepageSection;
  bookGridData: BookGridData;
  appName: string;
};

const SectionRenderer: React.FC<SectionRendererProps> = ({ section, bookGridData, appName }) => {
  switch (section.type) {
    case 'hero': {
      const content = section.content as HomepageHeroContent;
      return (
        <section className="bg-blue-900 text-white relative transition-all overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <img
              src={content.backgroundImage}
              alt="Books Background"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="mx-auto px-8 max-sm:p-4 py-20 lg:py-32 relative z-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              {content.heading}
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-blue-100 max-w-xl">
              {content.subheading}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to={content.primaryCta.link}>
                <Button size="lg" className="shadow-xl">{content.primaryCta.label}</Button>
              </Link>
              <Link to={content.secondaryCta.link}>
                <Button variant="outline" size="lg" className="bg-white">{content.secondaryCta.label}</Button>
              </Link>
            </div>
          </div>
        </section>
      );
    }

    case 'categoryCards': {
      const content = section.content as HomepageCategoryCardsContent;
      return (
        <section className="py-16 bg-gradient-to-b from-blue-50 to-white">
          <div className="containe mx-auto px-8 max-sm:p-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 text-blue-900">
              {content.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {content.cards.map((card, index) => {
                const Icon = getIcon(card.icon);
                return (
                  <div key={index} className="bg-white p-8 rounded-lg shadow-md text-center hover:shadow-lg transition-shadow">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon size={28} className="text-blue-800" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
                    <p className="text-gray-600 mb-4">{card.description}</p>
                    <Link to={card.link} className="text-blue-700 font-medium hover:text-blue-900 transition-colors">
                      {card.linkLabel} →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    case 'bookGrid': {
      const content = section.content as HomepageBookGridContent;
      const data = bookGridData[content.source];
      return (
        <section className="py-16 bg-white">
          <div className="mx-auto px-8 max-sm:p-4">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-blue-900">
                {content.heading}
              </h2>
              <Link to={content.viewAllLink} className="text-blue-700 hover:text-blue-900 font-medium">
                {content.viewAllLabel} →
              </Link>
            </div>
            {data?.isLoading ? <BookCardLoading /> : <BookGrid books={data?.books ?? []} />}
          </div>
        </section>
      );
    }

    case 'newsletter': {
      const content = section.content as HomepageNewsletterContent;
      return (
        <section className="py-16 bg-blue-800 text-white">
          <div className="px-8 max-sm:p-4 mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {content.heading.replace('{appName}', appName)}
            </h2>
            <p className="text-blue-100 mb-8 max-w-2xl mx-auto">
              {content.subheading}
            </p>
            <form className="max-w-lg mx-auto flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder="Coming Soon..."
                disabled
                className="flex-grow px-4 py-3 rounded-md text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <Button type="submit" disabled>Subscribe</Button>
            </form>
            <p className="text-sm text-blue-200 mt-4">
              We respect your privacy. Unsubscribe at any time.
            </p>
          </div>
        </section>
      );
    }

    case 'valueCards': {
      const content = section.content as HomepageValueCardsContent;
      return (
        <div className="my-12 p-8">
          <section className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-blue-900 mb-8 text-center">
              {content.heading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {content.cards.map((card, index) => {
                const Icon = getIcon(card.icon);
                return (
                  <div key={index} className="bg-white rounded-lg shadow-md p-6 text-center hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
                    <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Icon size={32} className="text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{card.title}</h3>
                    <p className="text-gray-600">{card.description}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      );
    }

    case 'customText': {
      const content = section.content as HomepageCustomTextContent;
      return (
        <section className="py-16 bg-white">
          <div className="mx-auto px-8 max-sm:p-4 max-w-3xl text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4 text-blue-900">{content.heading}</h2>
            <p className="text-gray-600 whitespace-pre-line">{content.body}</p>
          </div>
        </section>
      );
    }

    default:
      return null;
  }
};

export default SectionRenderer;
