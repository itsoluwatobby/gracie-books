import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import Button from '../ui/Button';
import { bookServices } from '../../services';
import { TableRow } from './TableRow';
import { LoadingBook } from './LoadingBook';
import toast from 'react-hot-toast';
// import { deleteImageFromStorage } from '../../supabase/config';
import { deleteFromFirebaseStorage } from '../../firebase/config';

type ManageBooksProps = {
  books: Book[];
  appState: AppState;
  handleEditBook: (book: Book) => void;
  formatCurrency: (val: number) => string;
  setShowBookModal: React.Dispatch<React.SetStateAction<boolean>>;
  setBooks: React.Dispatch<React.SetStateAction<Book[]>>;
}

const TableHead = ['Book', 'Author', 'Price', 'Quantity', 'status', 'Actions'];
export default function ManageBooks(
  {
    books,
    appState,
    setBooks,
    handleEditBook,
    formatCurrency,
    setShowBookModal,
  }: ManageBooksProps
  ) {
  // const { reload } = useCartContext();
  // const [books, setBooks] = useState<Book[]>([]);
  // const [appState, setAppState] = useState<AppState>(initAppState)

  const { isLoading, isError, errMsg } = appState;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Book['status']>('all');
  const [genreFilter, setGenreFilter] = useState('all');

  const allGenres = useMemo(
    () => Array.from(new Set(books.flatMap((book) => book.genre))).sort(),
    [books],
  );

  const displayedBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return books
      .filter((book) => {
        if (statusFilter !== 'all' && book.status !== statusFilter) return false;
        if (genreFilter !== 'all' && !book.genre.includes(genreFilter)) return false;
        if (!query) return true;
        return (
          book.title.toLowerCase().includes(query) ||
          book.authors.some((author) => author.toLowerCase().includes(query)) ||
          book.isbn?.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'private' ? 1 : -1;
        const authorA = a.authors[0]?.toLowerCase() ?? '';
        const authorB = b.authors[0]?.toLowerCase() ?? '';
        return authorA.localeCompare(authorB);
      });
  }, [books, searchQuery, statusFilter, genreFilter]);

  // useEffect(() => {
  //   let isMounted = true;
  //   (async () => {
  //     if (!isMounted) return;
  //     try {
  //       setAppState((prev) => ({ ...prev, isLoading: true }));
  //       const inventory = await bookServices.getBooks();
  //       setBooks(inventory);
  //     } catch (err: any) {
  //       setAppState((prev) => ({ ...prev, isError: true, errMsg: err.message }));
  //     } finally {
  //       setAppState((prev) => ({ ...prev, isLoading: false }));
  //     }
  //   })();

  //   return () => {
  //     isMounted = false;
  //   }
  // }, [reload.bookUpdate_reload])

  const handleDelete = async (bookId: string, coverImage?: string) => {
    try {
      await bookServices.removeBook(bookId);
      if (coverImage) {
        await deleteFromFirebaseStorage(coverImage);
      }
      setBooks((prev) => prev?.filter((book) => book.id !== bookId));
    } catch {
      toast.error('Error removing book');
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Manage Books</h2>
        <Button
        onClick={() => setShowBookModal(true)}
        >Add New Book</Button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-grow min-w-[200px] max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, author or ISBN..."
            className="w-full border border-gray-300 rounded-md pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | Book['status'])}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="all">All status</option>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>

        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="all">All genres</option>
          {allGenres.map((genre) => (
            <option key={genre} value={genre}>{genre}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {
                  TableHead.map((head) => (
                    <th scope="col" 
                    key={head}
                    className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {head}
                    </th>
                  ))
                }
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {
                isLoading ?
                [...Array(8).keys()].map((index) => (
                  <LoadingBook key={index} />
                ))
                :
                isError ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-red-400">
                      {errMsg}
                    </td>
                  </tr>
                )
                :
                displayedBooks?.length ? (
                  displayedBooks.map(book => (
                    <TableRow
                      key={book.id}
                      book={book}
                      handleDelete={handleDelete}
                      handleEditBook={handleEditBook}
                      formatCurrency={formatCurrency}
                    />
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-500">
                      {books?.length ? 'No books match your search/filters' : 'No books at the moment'}
                    </td>
                  </tr>
                )
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}