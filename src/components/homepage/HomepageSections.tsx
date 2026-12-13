import React from 'react';
import useAuthContext from '../../context/useAuthContext';
import { useGetBooks } from '../../hooks/useGetBooks';
import { useHomepageConfig } from '../../hooks/useHomepageConfig';
import SectionRenderer, { BookGridData } from './SectionRenderer';

type HomepageSectionsProps = {
  variant?: 'live' | 'draft';
};

const HomepageSections: React.FC<HomepageSectionsProps> = ({ variant = 'live' }) => {
  const { app } = useAuthContext() as AuthContextType;
  const { sections, isLoading: sectionsLoading } = useHomepageConfig(variant);

  const pageSize = 10;
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
  tenDaysAgo.setHours(0, 0, 0, 0);

  const { booksData: newArrivals, appState: newArrivalsAppState } = useGetBooks(
    {
      createdAt: tenDaysAgo.toISOString(),
      status: "public",
      pagination: { pageSize },
    });

  // orderByField must match the "rating" range filter — Firestore rejects a query
  // that filters with an inequality on one field but orders by another. Sorting by
  // rating descending also fits "bestsellers" better than the previous createdAt order.
  const { booksData: bestsellers, appState: bestSellerAppState } = useGetBooks(
    { status: "public", pagination: { pageSize, orderByField: "rating", orderDirection: "desc" }, rating: 3 })

  const { booksData: featuredBooks, appState: featuredBooksAppState } = useGetBooks(
    {
      status: "public",
      pagination: {
        pageSize,
        orderByField: "title",
        orderDirection: "asc",
      },
    })

  const bookGridData: BookGridData = {
    featured: { books: featuredBooks?.books ?? [], isLoading: !!featuredBooksAppState?.isLoading },
    bestsellers: { books: bestsellers?.books ?? [], isLoading: !!bestSellerAppState?.isLoading },
    newArrivals: { books: newArrivals?.books ?? [], isLoading: !!newArrivalsAppState?.isLoading },
  };

  if (sectionsLoading) return null;

  return (
    <>
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          bookGridData={bookGridData}
          appName={app.name}
        />
      ))}
    </>
  );
};

export default HomepageSections;
