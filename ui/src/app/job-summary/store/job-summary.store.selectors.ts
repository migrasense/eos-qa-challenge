import { Selector } from '@ngxs/store';
import { JobSummaryStoreState } from './job-summary.store.state';
import { JobSummaryStoreModel } from './job-summary.store.model';
import { JobSummaryDataModel } from '../models/job-summary.data.model';

export class JobSummaryStoreSelectors {
  @Selector([JobSummaryStoreState])
  static items(state: JobSummaryStoreModel.State): JobSummaryDataModel.Item[] {
    return state.items;
  }

  @Selector([JobSummaryStoreState])
  static filteredItems(state: JobSummaryStoreModel.State): JobSummaryDataModel.Item[] {
    if (state.selectedRegion === null) return state.items;
    return state.items.filter(item => item.regionName === state.selectedRegion);
  }

  @Selector([JobSummaryStoreSelectors.items])
  static regions(items: JobSummaryDataModel.Item[]): string[] {
    return [...new Set(items.map(item => item.regionName))].sort();
  }
}
