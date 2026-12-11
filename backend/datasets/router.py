from fastapi import APIRouter, File, HTTPException, UploadFile
from .manager import (
    BUILTIN_CATALOG,
    load_builtin_dataframe,
    parse_csv_bytes,
    profile_dataframe,
)

router = APIRouter(prefix="/api/datasets", tags=["Datasets"])


@router.get("/builtin")
def list_builtin_datasets():
    return {"datasets": BUILTIN_CATALOG}


@router.get("/builtin/{dataset_id}")
def get_builtin_dataset(dataset_id: str):
    try:
        name, df = load_builtin_dataframe(dataset_id)
        return profile_dataframe(name, df)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/upload")
async def upload_csv_dataset(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    try:
        content = await file.read()
        name, df = parse_csv_bytes(file.filename, content)
        return profile_dataframe(name, df)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}")