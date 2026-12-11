import {
  TrendingUp,
  BookOpen,
  ShoppingBag,
  Recycle,
  Heart,
  Star,
  Users,
  Truck,
  Shield,
  Package,
  Gift,
  Award,
  Clock,
  Smile,
  Globe,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export const IconRegistry: Record<string, LucideIcon> = {
  TrendingUp,
  BookOpen,
  ShoppingBag,
  Recycle,
  Heart,
  Star,
  Users,
  Truck,
  Shield,
  Package,
  Gift,
  Award,
  Clock,
  Smile,
  Globe,
  Zap,
};

export const IconOptions = Object.keys(IconRegistry);

export const getIcon = (name: string): LucideIcon => IconRegistry[name] ?? Star;
