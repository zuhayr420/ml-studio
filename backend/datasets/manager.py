import io
import numpy as np
import pandas as pd
from sklearn import datasets as sk_datasets

# In-memory store for the currently active dataset (used by later phases)
ACTIVE_DATASET: dict = {"name": None, "df": None}

BUILTIN_CATALOG = [
    {"id": "iris", "name": "Iris", "task": "Classification"},
    {"id": "wine", "name": "Wine", "task": "Classification"},
    {"id": "breast_cancer", "name": "Breast Cancer", "task": "Classification"},
    {"id": "diabetes", "name": "Diabetes", "task": "Regression"},
    {"id": "moons", "name": "Moons (Synthetic)", "task": "Classification"},
    {"id": "circles", "name": "Circles (Synthetic)", "task": "Classification"},
    {"id": "blobs", "name": "Blobs (Synthetic)", "task": "Clustering"},
]


def load_builtin_dataframe(dataset_id: str) -> tuple[str, pd.DataFrame]:
    if dataset_id == "iris":
        data = sk_datasets.load_iris(as_frame=True)
        return "Iris", data.frame
    if dataset_id == "wine":
        data = sk_datasets.load_wine(as_frame=True)
        return "Wine", data.frame
    if dataset_id == "breast_cancer":
        data = sk_datasets.load_breast_cancer(as_frame=True)
        return "Breast Cancer", data.frame
    if dataset_id == "diabetes":
        data = sk_datasets.load_diabetes(as_frame=True)
        return "Diabetes", data.frame
    if dataset_id == "moons":
        X, y = sk_datasets.make_moons(n_samples=200, noise=0.15, random_state=42)
        df = pd.DataFrame(X, columns=["feature_1", "feature_2"])
        df["target"] = y
        return "Moons (Synthetic)", df
    if dataset_id == "circles":
        X, y = sk_datasets.make_circles(n_samples=200, noise=0.08, factor=0.5, random_state=42)
        df = pd.DataFrame(X, columns=["feature_1", "feature_2"])
        df["target"] = y
        return "Circles (Synthetic)", df
    if dataset_id == "blobs":
        X, y = sk_datasets.make_blobs(n_samples=200, centers=3, random_state=42)
        df = pd.DataFrame(X, columns=["feature_1", "feature_2"])
        df["cluster"] = y
        return "Blobs (Synthetic)", df

    raise ValueError(f"Unknown built-in dataset: {dataset_id}")


def parse_csv_bytes(filename: str, content: bytes) -> tuple[str, pd.DataFrame]:
    df = pd.read_csv(io.BytesIO(content))
    return filename, df


def profile_dataframe(name: str, df: pd.DataFrame) -> dict:
    ACTIVE_DATASET["name"] = name
    ACTIVE_DATASET["df"] = df

    columns_info = []
    num_count = 0
    cat_count = 0

    for col in df.columns:
        series = df[col]
        is_numeric = pd.api.types.is_numeric_dtype(series)
        if is_numeric:
            num_count += 1
        else:
            cat_count += 1

        missing = int(series.isna().sum())
        col_meta = {
            "name": str(col),
            "kind": "NUM" if is_numeric else "CAT",
            "dtype": str(series.dtype),
            "missing": missing,
            "unique": int(series.nunique(dropna=True)),
            "mean": round(float(series.mean()), 4) if is_numeric and not series.dropna().empty else None,
            "std": round(float(series.std()), 4) if is_numeric and len(series.dropna()) > 1 else None,
        }
        columns_info.append(col_meta)

    preview_df = df.head(20).replace({np.nan: None})

    return {
        "name": name,
        "rows": int(df.shape[0]),
        "cols": int(df.shape[1]),
        "total_missing": int(df.isna().sum().sum()),
        "numerical_cols": num_count,
        "categorical_cols": cat_count,
        "columns": columns_info,
        "preview": preview_df.to_dict(orient="records"),
    }