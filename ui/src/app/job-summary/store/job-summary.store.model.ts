import { JobSummaryDataModel } from '../models/job-summary.data.model';

export namespace JobSummaryStoreModel {
  export interface State {
    items: JobSummaryDataModel.Item[];
    selectedRegion: string | null;
    loading: boolean;
  }

  export const defaults: State = {
    items: [],
    selectedRegion: null,
    loading: false,
  };
}
