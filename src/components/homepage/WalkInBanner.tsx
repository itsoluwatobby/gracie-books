import { Link } from 'react-router-dom';
import { DoorOpen, ArrowRight } from 'lucide-react';
import { PageRoutes } from '../../utils/pageRoutes';

// A fixed entry point into the 3D walk-in experience — intentionally NOT part of
// the configurable homepage CMS sections, so it always appears regardless of how
// the admin reorders/hides the dynamic sections below it.
export default function WalkInBanner() {
  return (
    <div className="px-8 max-sm:px-4 py-6">
      <Link
        to={PageRoutes.walkIn}
        className="group relative flex items-center justify-between gap-6 overflow-hidden rounded-2xl px-8 py-7 max-sm:px-5 max-sm:py-6 text-white shadow-lg transition-transform duration-300 hover:scale-[1.01]"
        style={{ background: 'linear-gradient(135deg, #1d6ded 0%, #0227a4 100%)' }}
      >
        <div className="flex items-center gap-5">
          <div className="hidden sm:flex items-center justify-center bg-white/15 rounded-full p-4 flex-shrink-0">
            <DoorOpen size={28} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold">Step Inside Our Store</h2>
            <p className="text-blue-100 mt-1 text-sm md:text-base max-w-md">
              Take a 3D walkthrough — browse the shelves and featured picks as if you were really here.
            </p>
          </div>
        </div>
        <div className="flex-shrink-0 inline-flex items-center gap-1.5 bg-white text-blue-800 font-semibold px-5 py-2.5 rounded-full group-hover:gap-2.5 transition-all">
          Walk In <ArrowRight size={16} />
        </div>
      </Link>
    </div>
  );
}
