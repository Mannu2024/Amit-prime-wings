import {
  Award,
  Briefcase,
  Building2,
  Car,
  Factory,
  GraduationCap,
  Hammer,
  Home,
  KeyRound,
  Landmark,
  Layers,
  Repeat,
  Stethoscope,
  TrendingUp,
  Truck,
  User,
} from 'lucide-react';
import { LoanProduct } from '../types/finance';

export function LoanProductIcon({
  iconKey,
  className = 'w-5 h-5 text-[#1A56DB]',
}: {
  iconKey: LoanProduct['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'user':
      return <User className={className} />;
    case 'stethoscope':
      return <Stethoscope className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'repeat':
      return <Repeat className={className} />;
    case 'hammer':
      return <Hammer className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'truck':
      return <Truck className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'building':
      return <Building2 className={className} />;
    case 'factory':
      return <Factory className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'trending':
      return <TrendingUp className={className} />;
  }
}
