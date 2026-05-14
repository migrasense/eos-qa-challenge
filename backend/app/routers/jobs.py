from fastapi import APIRouter, Query

from app.data import JOB_SUMMARY_DATA
from app.models import JobSummaryItem

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.get("", response_model=list[JobSummaryItem])
def get_jobs(
    region: str | None = Query(default=None, description="Filter by region name"),
    status: str | None = Query(default=None, description="Filter by status name"),
) -> list[JobSummaryItem]:
    results = []
    for job in JOB_SUMMARY_DATA:
        if region and job["region_name"] != region:
            continue
        if not region and status and job["status_name"] != status:
            continue
        results.append(JobSummaryItem(**job))
    return results


@router.get("/regions", response_model=list[str])
def get_regions() -> list[str]:
    return sorted({job["region_name"] for job in JOB_SUMMARY_DATA})


@router.get("/{job_id}", response_model=JobSummaryItem)
def get_job(job_id: str) -> JobSummaryItem:
    job = next((j for j in JOB_SUMMARY_DATA if j["job_id"] == job_id), None)
    return JobSummaryItem(**job)
