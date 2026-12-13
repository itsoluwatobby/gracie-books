import { Suspense, useState } from 'react';
import { Image, Text } from '@react-three/drei';
import { helper } from '../../utils/helper';
import ImageLoadBoundary from './ImageLoadBoundary';

const TABLE_WIDTH = 3.6;
const TABLE_DEPTH = 1.3;
const TABLE_HEIGHT = 0.9;

// Fallback palette for books with no cover image, or whose cover fails to load
// (404, network error) — real artwork is the primary presentation now that the
// storage bucket has CORS enabled, but a bad URL should never crash the scene.
const COVER_COLORS = ['#1d6ded', '#8b5e3c', '#166534', '#7c2d12'];

type FeaturedBookProps = {
  book: Book;
  x: number;
  color: string;
  onSelect: (book: Book) => void;
};

function TitleCard({ book, color }: { book: Book; color: string }) {
  return (
    <>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.72, 0.04]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <Text
        position={[0, 0.48, 0.03]}
        fontSize={0.055}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.42}
        textAlign="center"
      >
        {book.title}
      </Text>
    </>
  );
}

function CoverImage({ url }: { url: string }) {
  return <Image url={url} position={[0, 0.4, 0.021]} scale={[0.5, 0.72]} radius={0.02} />;
}

function FeaturedBook({ book, x, color, onSelect }: FeaturedBookProps) {
  const [hovered, setHovered] = useState(false);
  const cover = book.coverImage || book.icon;
  const fallback = <TitleCard book={book} color={color} />;

  return (
    <group
      position={[x, TABLE_HEIGHT, 0]}
      rotation={[-0.35, 0, 0]}
      scale={hovered ? 1.06 : 1}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(book);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {cover ? (
        <ImageLoadBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <CoverImage url={cover} />
          </Suspense>
        </ImageLoadBoundary>
      ) : (
        fallback
      )}

      {/* A small price tag over the bottom of the cover, with its own backing
          plate so it stays legible regardless of what's in the artwork there. */}
      <mesh position={[0, 0.1, 0.03]}>
        <planeGeometry args={[0.34, 0.11]} />
        <meshStandardMaterial color="#111827" transparent opacity={0.82} />
      </mesh>
      <Text position={[0, 0.1, 0.035]} fontSize={0.06} color="#fde68a" anchorX="center" anchorY="middle">
        {helper.formatPrice(book.price)}
      </Text>
    </group>
  );
}

type FeaturedDisplayProps = {
  books: Book[];
  position: [number, number, number];
  onSelect: (book: Book) => void;
};

// The one spot in the store with real data rendered — actual cover art, titles
// and prices from the catalog (not procedural placeholders), each opening an
// info panel with the real book's details, so the walkthrough ends on something
// genuinely tied to the store rather than pure decoration.
export default function FeaturedDisplay({ books, position, onSelect }: FeaturedDisplayProps) {
  const featured = books.slice(0, 4);
  const spacing = featured.length > 1 ? TABLE_WIDTH / (featured.length + 1) : 0;

  return (
    <group position={position}>
      <mesh position={[0, TABLE_HEIGHT / 2, 0]}>
        <boxGeometry args={[TABLE_WIDTH, TABLE_HEIGHT, TABLE_DEPTH]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.5} />
      </mesh>
      <mesh position={[0, TABLE_HEIGHT + 0.015, 0]}>
        <boxGeometry args={[TABLE_WIDTH + 0.06, 0.03, TABLE_DEPTH + 0.06]} />
        <meshStandardMaterial color="#f4f7fb" roughness={0.7} />
      </mesh>

      <Text position={[0, TABLE_HEIGHT + 1.35, -TABLE_DEPTH / 2 - 0.05]} fontSize={0.32} color="#1d6ded" anchorX="center" anchorY="middle">
        Featured Books
      </Text>

      {featured.map((book, i) => (
        <FeaturedBook
          key={book.id}
          book={book}
          x={-TABLE_WIDTH / 2 + spacing * (i + 1)}
          color={COVER_COLORS[i % COVER_COLORS.length]}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
