import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { JobSummaryStoreSelectors } from '../../store/job-summary.store.selectors';
import { JobSummaryStorePayload } from '../../store/job-summary.store.payload';
import { StatusBadgePipe } from '../../pipes/status-badge.pipe';

@Component({
  selector: 'app-jobs-summary',
  standalone: true,
  imports: [AsyncPipe, StatusBadgePipe],
  templateUrl: './jobs-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JobStatusSummaryComponent implements OnInit {
  private store = inject(Store);

  filteredItems$ = this.store.select(JobSummaryStoreSelectors.filteredItems);
  regions$ = this.store.select(JobSummaryStoreSelectors.regions);

  ngOnInit(): void {
    this.store.dispatch(new JobSummaryStorePayload.LoadJobSummary());
  }

  onRegionChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.dispatch(new JobSummaryStorePayload.SetRegionFilter(value));
  }
}
