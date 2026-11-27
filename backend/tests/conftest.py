import os
os.environ["DATABASE_URL"] = "sqlite:///./test_civictrack.db"

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.seed import seed_database


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    seed_database()


@pytest.fixture
def client():
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c
