from fastapi.testclient import TestClient
from io import BytesIO

from PIL import Image

from app.main import app
from app.services.dataset_service import dataset_service
from app.services.experiment_service import ExperimentService


client = TestClient(app)


def use_unconfigured_dataset(monkeypatch, tmp_path) -> None:
    subset = tmp_path / "course_subset"
    monkeypatch.setattr(dataset_service, "course_subset_dir", subset)
    monkeypatch.setattr(dataset_service, "dataset_yaml", subset / "dataset.yaml")


def test_health_endpoint() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_system_endpoint_reports_local_mode() -> None:
    response = client.get("/api/system")
    assert response.status_code == 200
    assert response.json()["mode"] == "local"
    assert "device" in response.json()
    assert "lab_status" in response.json()


def test_development_status_reports_real_capability_flags() -> None:
    response = client.get("/api/development/status")
    payload = response.json()
    assert response.status_code == 200
    assert isinstance(payload["dataset_ready"], bool)
    assert isinstance(payload["base_model_available"], bool)
    assert isinstance(payload["completed_experiments"], int)


def test_dataset_missing_state_is_truthful(monkeypatch, tmp_path) -> None:
    use_unconfigured_dataset(monkeypatch, tmp_path)
    response = client.get("/api/dataset/summary")
    payload = response.json()
    assert response.status_code == 200
    assert payload["configured"] is False
    assert payload["total_images"] == 0
    assert payload["setup_instructions"]
    assert "python" not in payload["setup_instructions"].lower()


def test_experiment_collection_is_a_local_metadata_endpoint() -> None:
    response = client.get("/api/experiments")
    assert response.status_code == 200
    assert isinstance(response.json()["experiments"], list)


def test_experiment_metadata_is_stored_in_a_transparent_local_folder(tmp_path) -> None:
    service = ExperimentService(tmp_path)
    experiment_id, directory = service.create({"epochs": 5}, {"device": "cpu"})
    details = service.details(experiment_id)
    assert directory.name == experiment_id
    assert details["parameters"]["epochs"] == 5
    assert details["device"]["device"] == "cpu"


def test_metrics_preserve_the_epoch_written_by_ultralytics(tmp_path) -> None:
    results = tmp_path / "results.csv"
    results.write_text(
        "epoch,train/box_loss,train/cls_loss,train/l1_loss,metrics/precision(B),metrics/recall(B),metrics/mAP50(B)\n"
        "1,1.0,2.0,3.0,0.1,0.2,0.3\n",
        encoding="utf-8",
    )
    metrics = ExperimentService().metrics_from_csv(results)
    assert metrics["latest"]["epoch"] == 1


def test_training_request_validates_parameters_before_a_job_starts() -> None:
    response = client.post("/api/training/start", json={"epochs": 0})
    assert response.status_code == 422


def test_training_reports_dataset_setup_requirement_without_creating_fake_work(monkeypatch, tmp_path) -> None:
    use_unconfigured_dataset(monkeypatch, tmp_path)
    response = client.post("/api/training/start", json={})
    assert response.status_code == 409
    assert "Dataset Not Configured" in response.json()["detail"]


def test_augmentation_preview_uses_uploaded_image_bytes() -> None:
    buffer = BytesIO()
    Image.new("RGB", (4, 4), color=(90, 120, 180)).save(buffer, format="PNG")
    response = client.post(
        "/api/augmentation/preview",
        files={"image": ("sample.png", buffer.getvalue(), "image/png")},
        data={"brightness": "0.5", "contrast": "1.0", "blur_radius": "0.0", "horizontal_flip": "false"},
    )
    payload = response.json()
    assert response.status_code == 200
    assert payload["original_image"].startswith("data:image/jpeg;base64,")
    assert payload["original_image"] != payload["augmented_image"]
