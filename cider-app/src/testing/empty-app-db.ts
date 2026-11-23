import { EMPTY } from 'rxjs';
import { AppDB } from '../app/data-services/indexed-db/db';

export function provideEmptyAppDb() {
  const query = {
    toArray: async () => [],
    sortBy: async () => [],
    filter: () => query,
    where: () => query,
    toCollection: () => query
  };
  return {
    provide: AppDB,
    useValue: { table: () => query, isOpen: () => false, onLoad: () => EMPTY, onChange: () => EMPTY }
  };
}
