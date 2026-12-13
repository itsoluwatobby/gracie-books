import { useState } from 'react';
import { Text } from '@react-three/drei';
import { helper } from '../../utils/helper';

const TABLE_WIDTH = 3.6;
const TABLE_DEPTH = 1.3;
const TABLE_HEIGHT = 0.9;

// A small, deterministic palette so each featured "cover" reads as a distinct
// card rather than a plain gray box, without needing to load real cover art —
// drei's Html (DOM-in-3D) proved unreliable here: its screen-space projection
// went badly wrong once the scroll-driven camera was in motion, and loading the
// real image as a WebGL texture needs the storage bucket to have CORS enabled,
// which it currently doesn't. Title + price + click-through to the real book
// page is what actually matters for "data-driven"; the artwork is secondary.
const COVER_COLORS = ['#1d6ded', '#8b5e3c', '#166534', '#7c2d12'];

type FeaturedBookProps = {
  book: Book;
  x: number;
  color: string;
  onSelect: (book: Book) => void;
};

function FeaturedBook({ book, x, color, onSelect }: FeaturedBookProps) {
  const [hovered, setHovered] = useState(false);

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
      {/* Below the title, still on the box face — placing it below the box
          entirely would put it at/under the table surface and get clipped. */}
      <Text position={[0, 0.12, 0.03]} fontSize={0.07} color="#fde68a" anchorX="center" anchorY="middle">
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

// The one spot in the store with real data rendered — actual titles and prices
// from the catalog (not procedural placeholders), each opening an info panel
// with the real book's details, so the walkthrough ends on something genuinely
// tied to the store rather than pure decoration.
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
