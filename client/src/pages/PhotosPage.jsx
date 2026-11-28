import { PhotosCardSection } from '../components/PhotosCardSection';

export function PhotosPage({ invite }) {
  return (
    <main className="page-section">
      <PhotosCardSection invite={invite} asCard={false} />
    </main>
  );
}
