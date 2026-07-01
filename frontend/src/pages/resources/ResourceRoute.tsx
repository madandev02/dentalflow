import { ResourcePage } from '../../components/ResourcePage';
import type { ResourceKey } from '../../data/resourceConfigs';

export function ResourceRoute({ resourceKey }: { resourceKey: ResourceKey }): JSX.Element {
  return <ResourcePage resourceKey={resourceKey} />;
}
