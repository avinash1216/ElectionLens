"""
Data Pipeline: Ingest India Lok Sabha election CSV data into BigQuery.

Usage:
    python -m pipeline.ingest --csv data/raw/election_results.csv
    python -m pipeline.ingest --generate  # Generate sample data for testing
"""

import argparse
import os
import sys
import pandas as pd
from google.cloud import bigquery

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.config import GCP_PROJECT_ID, BIGQUERY_DATASET, BIGQUERY_TABLE, FULL_TABLE_ID


def create_dataset_if_not_exists(client: bigquery.Client):
    """Create BigQuery dataset if it doesn't exist."""
    dataset_ref = f"{GCP_PROJECT_ID}.{BIGQUERY_DATASET}"
    try:
        client.get_dataset(dataset_ref)
        print(f"Dataset {dataset_ref} already exists.")
    except Exception:
        dataset = bigquery.Dataset(dataset_ref)
        dataset.location = "US"
        client.create_dataset(dataset, exists_ok=True)
        print(f"Created dataset {dataset_ref}")


def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and standardize the election data."""
    # Standardize column names
    df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

    # Map common column name variations
    column_mapping = {
        "st_name": "state",
        "state_name": "state",
        "pc_name": "constituency",
        "constituency_name": "constituency",
        "cand_name": "candidate",
        "candidate_name": "candidate",
        "partyname": "party",
        "party_name": "party",
        "partyabbre": "party",
        "totvotpoll": "votes",
        "total_votes_polled": "votes",
        "votes_polled": "votes",
        "electors": "total_electors",
        "total_electors_in_constituency": "total_electors",
        "over_total_electors_in_constituency": "total_electors",
        "over_total_votes_polled_in_constituency": "total_votes_in_constituency",
        "total_votes_polled_in_constituency": "total_votes_in_constituency",
    }

    for old_name, new_name in column_mapping.items():
        if old_name in df.columns and new_name not in df.columns:
            df = df.rename(columns={old_name: new_name})

    # Ensure required columns exist
    required_cols = ["year", "state", "constituency", "candidate", "party", "votes"]
    for col in required_cols:
        if col not in df.columns:
            print(f"WARNING: Missing column '{col}'. Available columns: {list(df.columns)}")

    # Clean string columns
    for col in ["state", "constituency", "candidate", "party"]:
        if col in df.columns:
            df[col] = df[col].astype(str).str.strip().str.upper()

    # Clean numeric columns
    if "votes" in df.columns:
        df["votes"] = pd.to_numeric(df["votes"], errors="coerce").fillna(0).astype(int)

    if "total_votes_in_constituency" in df.columns:
        df["total_votes_in_constituency"] = (
            pd.to_numeric(df["total_votes_in_constituency"], errors="coerce")
            .fillna(0)
            .astype(int)
        )

    if "year" in df.columns:
        df["year"] = pd.to_numeric(df["year"], errors="coerce").fillna(0).astype(int)

    # Calculate position (rank) within each constituency
    if "votes" in df.columns and "constituency" in df.columns and "state" in df.columns:
        df["position"] = df.groupby(["year", "state", "constituency"])["votes"].rank(
            ascending=False, method="min"
        ).astype(int)

    # Calculate total votes in constituency if not present
    if "total_votes_in_constituency" not in df.columns and "votes" in df.columns:
        df["total_votes_in_constituency"] = df.groupby(
            ["year", "state", "constituency"]
        )["votes"].transform("sum")

    # Remove rows with no votes
    if "votes" in df.columns:
        df = df[df["votes"] > 0]

    return df


def generate_sample_data() -> pd.DataFrame:
    """Generate realistic sample India election data for testing."""
    import random

    random.seed(42)

    states = [
        "ANDHRA PRADESH", "ASSAM", "BIHAR", "CHHATTISGARH", "GOA",
        "GUJARAT", "HARYANA", "HIMACHAL PRADESH", "JHARKHAND", "KARNATAKA",
        "KERALA", "MADHYA PRADESH", "MAHARASHTRA", "MANIPUR", "MEGHALAYA",
        "MIZORAM", "NAGALAND", "ODISHA", "PUNJAB", "RAJASTHAN",
        "SIKKIM", "TAMIL NADU", "TELANGANA", "TRIPURA", "UTTAR PRADESH",
        "UTTARAKHAND", "WEST BENGAL", "DELHI", "JAMMU & KASHMIR",
    ]

    # Seats per state (approximate)
    state_seats = {
        "UTTAR PRADESH": 80, "MAHARASHTRA": 48, "WEST BENGAL": 42,
        "BIHAR": 40, "TAMIL NADU": 39, "MADHYA PRADESH": 29,
        "KARNATAKA": 28, "GUJARAT": 26, "RAJASTHAN": 25,
        "ANDHRA PRADESH": 25, "ODISHA": 21, "KERALA": 20,
        "TELANGANA": 17, "JHARKHAND": 14, "ASSAM": 14,
        "PUNJAB": 13, "CHHATTISGARH": 11, "HARYANA": 10,
        "DELHI": 7, "JAMMU & KASHMIR": 6, "UTTARAKHAND": 5,
        "HIMACHAL PRADESH": 4, "TRIPURA": 2, "MEGHALAYA": 2,
        "MANIPUR": 2, "GOA": 2, "NAGALAND": 1, "MIZORAM": 1,
        "SIKKIM": 1,
    }

    parties = ["BJP", "INC", "TMC", "DMK", "YSR Congress", "SP", "BSP",
               "AITC", "BJD", "SHS", "NCP", "TDP", "JD(U)", "AAP",
               "CPI(M)", "TRS", "AIADMK", "RJD", "JMM", "IND"]

    # Party strength by year (approximate seat share for top parties)
    party_strength = {
        2009: {"INC": 0.38, "BJP": 0.21, "BSP": 0.04, "SP": 0.04, "TMC": 0.03},
        2014: {"BJP": 0.51, "INC": 0.08, "AITC": 0.06, "BJD": 0.04, "TDP": 0.03},
        2019: {"BJP": 0.56, "INC": 0.10, "DMK": 0.04, "TMC": 0.04, "YSR Congress": 0.04},
        2024: {"BJP": 0.44, "INC": 0.18, "SP": 0.07, "TMC": 0.05, "DMK": 0.04},
    }

    rows = []
    for year in [2009, 2014, 2019, 2024]:
        strengths = party_strength[year]
        for state in states:
            num_seats = state_seats.get(state, 2)
            for seat_num in range(1, num_seats + 1):
                constituency = f"{state}-{seat_num:02d}"
                num_candidates = random.randint(5, 15)
                total_votes = random.randint(400000, 1200000)

                # Determine winner based on party strength
                winner_party = random.choices(
                    list(strengths.keys()),
                    weights=list(strengths.values()),
                    k=1
                )[0]

                # Generate candidate votes
                remaining_votes = total_votes
                candidates = []
                for i in range(num_candidates):
                    if i == 0:
                        party = winner_party
                        vote_pct = random.uniform(0.35, 0.60)
                    elif i == 1:
                        party = random.choice([p for p in parties[:5] if p != winner_party])
                        vote_pct = random.uniform(0.20, 0.40)
                    else:
                        party = random.choice(parties)
                        vote_pct = random.uniform(0.01, 0.10)

                    votes = int(total_votes * vote_pct)
                    remaining_votes -= votes

                    candidates.append({
                        "year": year,
                        "state": state,
                        "constituency": constituency,
                        "candidate": f"CANDIDATE_{state[:3]}_{seat_num}_{i+1}",
                        "party": party,
                        "votes": max(votes, 100),
                        "total_votes_in_constituency": total_votes,
                    })

                rows.extend(candidates)

    df = pd.DataFrame(rows)

    # Calculate position
    df["position"] = df.groupby(["year", "state", "constituency"])["votes"].rank(
        ascending=False, method="min"
    ).astype(int)

    return df


def load_to_bigquery(df: pd.DataFrame, client: bigquery.Client):
    """Load DataFrame into BigQuery."""
    # Define schema
    schema = [
        bigquery.SchemaField("year", "INTEGER"),
        bigquery.SchemaField("state", "STRING"),
        bigquery.SchemaField("constituency", "STRING"),
        bigquery.SchemaField("candidate", "STRING"),
        bigquery.SchemaField("party", "STRING"),
        bigquery.SchemaField("votes", "INTEGER"),
        bigquery.SchemaField("total_votes_in_constituency", "INTEGER"),
        bigquery.SchemaField("position", "INTEGER"),
    ]

    job_config = bigquery.LoadJobConfig(
        schema=schema,
        write_disposition=bigquery.WriteDisposition.WRITE_TRUNCATE,
    )

    print(f"Loading {len(df)} rows into {FULL_TABLE_ID}...")
    job = client.load_table_from_dataframe(df, FULL_TABLE_ID, job_config=job_config)
    job.result()  # Wait for completion

    table = client.get_table(FULL_TABLE_ID)
    print(f"Loaded {table.num_rows} rows into {FULL_TABLE_ID}")


def main():
    parser = argparse.ArgumentParser(description="Ingest election data into BigQuery")
    parser.add_argument("--csv", type=str, help="Path to CSV file")
    parser.add_argument("--generate", action="store_true", help="Generate sample data")
    args = parser.parse_args()

    client = bigquery.Client(project=GCP_PROJECT_ID)

    # Create dataset
    create_dataset_if_not_exists(client)

    if args.generate:
        print("Generating sample election data...")
        df = generate_sample_data()
        print(f"Generated {len(df)} rows across {df['year'].nunique()} election years")
    elif args.csv:
        print(f"Reading CSV from {args.csv}...")
        df = pd.read_csv(args.csv)
        df = clean_dataframe(df)
        print(f"Cleaned data: {len(df)} rows")
    else:
        print("Please specify --csv <path> or --generate")
        sys.exit(1)

    # Show summary
    print("\nData Summary:")
    print(f"  Years: {sorted(df['year'].unique())}")
    print(f"  States: {df['state'].nunique()}")
    print(f"  Total rows: {len(df)}")

    # Select only the columns we need
    columns = ["year", "state", "constituency", "candidate", "party",
               "votes", "total_votes_in_constituency", "position"]
    df = df[[c for c in columns if c in df.columns]]

    # Load to BigQuery
    load_to_bigquery(df, client)
    print("\nDone! Data loaded successfully.")


if __name__ == "__main__":
    main()
