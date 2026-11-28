import { WishesCardSection } from '../components/WishesCardSection';

export function WishesPage({ invite }) {
  return (
    <main className="page-section">
      <WishesCardSection invite={invite} asCard={false} />
    </main>
  );
}
