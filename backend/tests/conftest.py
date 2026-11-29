import os

# A long secret keeps the signing library quiet; production enforces this length itself.
os.environ.setdefault("JWT_SECRET", "test-only-secret-" + "x" * 32)
