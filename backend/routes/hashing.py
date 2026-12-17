from flask import Blueprint, request, current_app
import hashlib, hmac, time
from backend.database.db import get_db

hashing_bp = Blueprint("hashing", __name__)

ALGORITHMS = (
    "md5", "sha1", "sha224", "sha256", "sha384",
    "sha512", "sha3-256", "sha3-512", "blake2b", "blake2s"
)


@hashing_bp.get("/algorithms")
def algorithms():
    return {"success": True, "algorithms": list(ALGORITHMS)}


@hashing_bp.post("/<algorithm>")
def generate(algorithm):
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    algorithm = algorithm.lower()
    if algorithm not in ALGORITHMS:
        return {"success": False, "error": "Unknown hash algorithm"}, 404
    start = time.perf_counter()
    value = hashlib.new(algorithm.replace("-", ""), text.encode("utf-8")).hexdigest()
    elapsed_ms = (time.perf_counter() - start) * 1000
    with get_db(current_app.config["DATABASE"]) as db:
        db.execute(
            "INSERT INTO operations(category,algorithm,operation,execution_time) VALUES(?,?,?,?)",
            ("hashing", algorithm, "hash", elapsed_ms),
        )
        db.commit()
    return {"success": True, "result": value}


@hashing_bp.post("/compare")
def compare():
    data = request.get_json(silent=True) or {}
    text = data.get("text", "")
    hash_value = data.get("hash", "").lower()
    algorithm = data.get("algorithm", "sha256").lower()
    if algorithm not in ALGORITHMS:
        return {"success": False, "error": "Unknown hash algorithm"}, 400
    computed = hashlib.new(algorithm.replace("-", ""), text.encode("utf-8")).hexdigest()
    return {
        "success": True,
        "match": hmac.compare_digest(computed, hash_value),
        "computed": computed,
    }