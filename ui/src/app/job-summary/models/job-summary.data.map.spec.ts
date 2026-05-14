// Unit tests for the mapper function.

// Complete this as part of Part 4 of the assessment.
// Uncomment, fill in the expectations, and add any additional cases you think are valuable.

// TODO: Uncomment and complete.

import { mapDtoToJobSummaryItem } from './job-summary.data.map';
import { DtoJobSummaryDataModel } from './dto-job-summary.data.model';

describe('mapDtoToJobSummaryItem', () => {
  const dto: DtoJobSummaryDataModel.Item = {
    job_id: 'job-001',
    pad_name: 'Permian Basin Alpha',
    status_name: 'Active',
    region_name: 'Permian',
    plan_start_date: '2025-03-01',
    days_planned: 45,
    percent_complete: 62,
  };

  it('should map all fields to camelCase', () => {
    const result = mapDtoToJobSummaryItem(dto);
    expect(result.jobId).toBe(dto.job_id);
    expect(result.padName).toBe(dto.pad_name);
    expect(result.statusName).toBe(dto.status_name);
    expect(result.regionName).toBe(dto.region_name);
    expect(result.planStartDate).toBe(dto.plan_start_date);
    expect(result.daysPlanned).toBe(dto.days_planned);
    expect(result.percentComplete).toBe(dto.percent_complete);
  });

  it('should handle every field without throwing', () => {
    expect(() => mapDtoToJobSummaryItem(dto)).not.toThrow();
  });
});
