import {
  Baby,
  Bike,
  BookOpen,
  Car,
  Dumbbell,
  Gamepad2,
  Gift,
  Guitar,
  Hammer,
  Home,
  Laptop,
  PawPrint,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  Tag,
  Utensils,
  Watch,
  type LucideIcon,
} from "lucide-react";

/**
 * The backend stores a short icon name on each category (not an image URL).
 * This maps the names we know to a lucide icon and falls back to a tag, so an
 * unfamiliar name never breaks the page.
 */
const ICONS: Record<string, LucideIcon> = {
  baby: Baby,
  beauty: Sparkles,
  bike: Bike,
  book: BookOpen,
  books: BookOpen,
  car: Car,
  clothing: Shirt,
  fashion: Shirt,
  food: Utensils,
  furniture: Sofa,
  games: Gamepad2,
  gift: Gift,
  home: Home,
  kitchen: Utensils,
  laptop: Laptop,
  music: Guitar,
  pets: PawPrint,
  phone: Smartphone,
  smartphone: Smartphone,
  sports: Dumbbell,
  tag: Tag,
  tools: Hammer,
  vehicles: Car,
  watch: Watch,
};

export default function CategoryIcon({
  icon,
  className,
}: {
  icon?: string;
  className?: string;
}) {
  const Icon = ICONS[(icon ?? "").trim().toLowerCase()] ?? Tag;

  return <Icon className={className} />;
}
