from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_get_all_jobs():
    response = client.get("/api/jobs")

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert len(data) > 0

    first_job = data[0]

    expected_fields = {
        "job_id",
        "pad_name",
        "status_name",
        "region_name",
        "plan_start_date",
        "days_planned",
        "percent_complete",
    }

    assert expected_fields.issubset(first_job.keys())


def test_region_filter_is_case_insensitive():
    upper = client.get("/api/jobs?region=Permian")
    lower = client.get("/api/jobs?region=permian")

    assert upper.status_code == 200
    assert lower.status_code == 200

    assert upper.json() == lower.json()


def test_status_filter_is_case_insensitive():
    upper = client.get("/api/jobs?status=Active")
    lower = client.get("/api/jobs?status=active")

    assert upper.status_code == 200
    assert lower.status_code == 200

    assert upper.json() == lower.json()


def test_combined_filters_apply_and_logic():
    response = client.get(
        "/api/jobs?region=Permian&status=Cancelled"
    )

    assert response.status_code == 200

    data = response.json()

    assert data == []


def test_unknown_region_returns_empty_list():
    response = client.get("/api/jobs?region=---")

    assert response.status_code == 200
    assert response.json() == []


def test_get_regions():
    response = client.get("/api/jobs/regions")

    assert response.status_code == 200

    data = response.json()

    assert isinstance(data, list)
    assert data == sorted(data)
    assert len(data) == len(set(data))


def test_get_job_by_valid_id():
    jobs_response = client.get("/api/jobs")

    first_job_id = jobs_response.json()[0]["job_id"]

    response = client.get(f"/api/jobs/{first_job_id}")

    assert response.status_code == 200

    data = response.json()

    assert data["job_id"] == first_job_id


def test_get_job_by_invalid_id_returns_404():
    response = client.get("/api/jobs/not-a-real-job")

    assert response.status_code == 404


def test_malformed_job_id_does_not_return_500():
    response = client.get("/api/jobs/*&^&")

    assert response.status_code != 500