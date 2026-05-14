export namespace JobSummaryDataModel {
  export interface Item {
    jobId: string;
    padName: string;
    statusName: string;
    regionName: string;
    planStartDate: string;
    daysPlanned: number;
    percentComplete: number;
  }
}
