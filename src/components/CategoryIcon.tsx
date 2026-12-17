import React from 'react';
import {
  Image,
  Type,
  Code2,
  ShieldCheck,
  Palette,
  ArrowLeftRight,
  Sigma,
  TrendingUp,
  HeartPulse,
  Clock,
  Wrench,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Image,
  Type,
  Code2,
  ShieldCheck,
  Palette,
  ArrowLeftRight,
  Sigma,
  TrendingUp,
  HeartPulse,
  Clock,
};

export const CategoryIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-4 h-4' }) => {
  const Comp = ICON_MAP[name] ?? Wrench;
  return <Comp className={className} />;
};
