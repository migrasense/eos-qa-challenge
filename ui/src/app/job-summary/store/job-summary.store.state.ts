import { inject, Injectable } from '@angular/core';
import { Action, State, StateContext } from '@ngxs/store';
import { tap } from 'rxjs';
import { JobSummaryDataService } from '../job-summary.data.service';
import { JobSummaryStoreModel as StateModel } from './job-summary.store.model';
import { JobSummaryStorePayload as Payload } from './job-summary.store.payload';
import { mapDtoToJobSummaryItem } from '../models/job-summary.data.map';

@State<StateModel.State>({
  name: 'jobSummary',
  defaults: StateModel.defaults,
})
@Injectable()
export class JobSummaryStoreState {
  private dataService = inject(JobSummaryDataService);

  @Action(Payload.LoadJobSummary)
  loadJobSummary(ctx: StateContext<StateModel.State>) {
    ctx.patchState({ loading: true });
    return this.dataService.getJobSummary().pipe(
      tap(items => {
        ctx.patchState({
          items: items.map(mapDtoToJobSummaryItem),
          loading: false,
        });
      })
    );
  }

  @Action(Payload.SetRegionFilter)
  setRegionFilter(ctx: StateContext<StateModel.State>, action: Payload.SetRegionFilter) {
    ctx.patchState({ selectedRegion: action.region });
  }
}
