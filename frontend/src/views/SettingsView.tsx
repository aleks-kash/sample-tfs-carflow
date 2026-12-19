import { ReferenceCatalogManager } from '../components/ReferenceCatalogManager';

/**
 * Settings page hosting the normalized reference catalog CRUD manager.
 *
 * @returns Rendered Settings view.
 */
export function SettingsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <ReferenceCatalogManager />
    </div>
  );
}

