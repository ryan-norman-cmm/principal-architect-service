import { InitiativeCard } from './InitiativeCard';
import type { InitiativeResource } from '../../types/initiative';

interface InitiativeCardsGridProps {
  initiatives: InitiativeResource[];
}

/**
 * InitiativeCardsGrid Component
 * Responsive grid layout for displaying initiative cards
 * Grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
 *
 * @param initiatives - Array of initiative resources to display
 */
export const InitiativeCardsGrid = ({
  initiatives,
}: InitiativeCardsGridProps) => {
  return (
    <div
      className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
      role='list'
      aria-label='Initiative resources list'
    >
      {initiatives.map(initiative => (
        <div key={initiative.id} role='listitem'>
          <InitiativeCard initiative={initiative} />
        </div>
      ))}
    </div>
  );
};
