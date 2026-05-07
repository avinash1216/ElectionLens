from google.cloud import bigquery
from app.config import GCP_PROJECT_ID, BIGQUERY_DATASET, BIGQUERY_TABLE, FULL_TABLE_ID

client = bigquery.Client(project=GCP_PROJECT_ID)


def _run_query(query: str, params: list = None) -> list[dict]:
    """Execute a BigQuery query and return results as list of dicts."""
    job_config = bigquery.QueryJobConfig()
    if params:
        job_config.query_parameters = params
    query_job = client.query(query, job_config=job_config)
    results = query_job.result()
    return [dict(row) for row in results]


def get_available_years() -> list[int]:
    """Get all available election years."""
    query = f"""
        SELECT DISTINCT year
        FROM `{FULL_TABLE_ID}`
        ORDER BY year
    """
    rows = _run_query(query)
    return [row["year"] for row in rows]


def get_election_summary(year: int) -> dict:
    """Get national summary for a given election year."""
    query = f"""
        WITH winners AS (
            SELECT *
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year AND position = 1
        ),
        all_candidates AS (
            SELECT *
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year
        ),
        party_seats AS (
            SELECT party, COUNT(*) as seats
            FROM winners
            GROUP BY party
            ORDER BY seats DESC
            LIMIT 1
        )
        SELECT
            @year as year,
            (SELECT COUNT(DISTINCT constituency) FROM winners) as total_seats,
            (SELECT COUNT(*) FROM all_candidates) as total_candidates,
            (SELECT SUM(total_votes_in_constituency) FROM winners) as total_votes,
            (SELECT party FROM party_seats) as winning_party,
            (SELECT seats FROM party_seats) as winning_party_seats,
            (SELECT COUNT(DISTINCT party) FROM winners) as parties_with_seats
    """
    params = [bigquery.ScalarQueryParameter("year", "INT64", year)]
    rows = _run_query(query, params)
    return rows[0] if rows else {}


def get_state_results(year: int) -> list[dict]:
    """Get state-wise results for a given year."""
    query = f"""
        WITH winners AS (
            SELECT *
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year AND position = 1
        ),
        state_party AS (
            SELECT
                state,
                party,
                COUNT(*) as seats,
                ROW_NUMBER() OVER (PARTITION BY state ORDER BY COUNT(*) DESC) as rn
            FROM winners
            GROUP BY state, party
        )
        SELECT
            w.state,
            COUNT(*) as total_seats,
            sp.party as winning_party,
            sp.seats as winning_party_seats,
            SUM(w.total_votes_in_constituency) as total_votes
        FROM winners w
        JOIN state_party sp ON w.state = sp.state AND sp.rn = 1
        GROUP BY w.state, sp.party, sp.seats
        ORDER BY w.state
    """
    params = [bigquery.ScalarQueryParameter("year", "INT64", year)]
    return _run_query(query, params)


def get_state_constituencies(state: str, year: int) -> list[dict]:
    """Get constituency-level results for a state in a given year."""
    query = f"""
        WITH ranked AS (
            SELECT
                constituency,
                state,
                candidate,
                party,
                votes,
                total_votes_in_constituency,
                position
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year AND LOWER(state) = LOWER(@state)
        ),
        winners AS (
            SELECT * FROM ranked WHERE position = 1
        ),
        runners AS (
            SELECT * FROM ranked WHERE position = 2
        )
        SELECT
            w.constituency,
            w.state,
            w.candidate as winner,
            w.party as winner_party,
            w.votes as winner_votes,
            COALESCE(r.candidate, 'N/A') as runner_up,
            COALESCE(r.party, 'N/A') as runner_up_party,
            COALESCE(r.votes, 0) as runner_up_votes,
            (w.votes - COALESCE(r.votes, 0)) as margin,
            w.total_votes_in_constituency as total_votes
        FROM winners w
        LEFT JOIN runners r ON w.constituency = r.constituency AND w.state = r.state
        ORDER BY w.constituency
    """
    params = [
        bigquery.ScalarQueryParameter("year", "INT64", year),
        bigquery.ScalarQueryParameter("state", "STRING", state),
    ]
    return _run_query(query, params)


def get_party_performance(party: str) -> list[dict]:
    """Get a party's performance across all elections."""
    query = f"""
        WITH winners AS (
            SELECT *
            FROM `{FULL_TABLE_ID}`
            WHERE position = 1
        ),
        all_data AS (
            SELECT *
            FROM `{FULL_TABLE_ID}`
        )
        SELECT
            a.year,
            @party as party,
            COUNTIF(w.party IS NOT NULL) as seats_won,
            SUM(a.votes) as total_votes,
            ROUND(SAFE_DIVIDE(SUM(a.votes), SUM(a.total_votes_in_constituency)) * 100, 2) as vote_share
        FROM all_data a
        LEFT JOIN winners w ON a.year = w.year
            AND a.constituency = w.constituency
            AND a.state = w.state
            AND a.party = w.party
            AND LOWER(a.party) = LOWER(@party)
        WHERE LOWER(a.party) = LOWER(@party)
        GROUP BY a.year
        ORDER BY a.year
    """
    params = [bigquery.ScalarQueryParameter("party", "STRING", party)]
    return _run_query(query, params)


def get_party_trends() -> list[dict]:
    """Get trends for major parties across all elections."""
    query = f"""
        WITH winners AS (
            SELECT year, party, COUNT(*) as seats_won
            FROM `{FULL_TABLE_ID}`
            WHERE position = 1
            GROUP BY year, party
        ),
        vote_shares AS (
            SELECT
                year,
                party,
                ROUND(SAFE_DIVIDE(SUM(votes), SUM(total_votes_in_constituency)) * 100, 2) as vote_share
            FROM `{FULL_TABLE_ID}`
            GROUP BY year, party
        ),
        major_parties AS (
            SELECT party, SUM(seats_won) as total_seats
            FROM winners
            GROUP BY party
            ORDER BY total_seats DESC
            LIMIT 10
        )
        SELECT
            w.year,
            w.party,
            w.seats_won,
            COALESCE(v.vote_share, 0) as vote_share
        FROM winners w
        JOIN major_parties mp ON w.party = mp.party
        LEFT JOIN vote_shares v ON w.year = v.year AND w.party = v.party
        ORDER BY w.party, w.year
    """
    return _run_query(query)


def get_top_margins(year: int, limit: int = 10) -> list[dict]:
    """Get constituencies with highest victory margins."""
    query = f"""
        WITH ranked AS (
            SELECT
                constituency,
                state,
                candidate,
                party,
                votes,
                total_votes_in_constituency,
                position
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year
        ),
        winners AS (SELECT * FROM ranked WHERE position = 1),
        runners AS (SELECT * FROM ranked WHERE position = 2)
        SELECT
            w.constituency,
            w.state,
            w.candidate as winner,
            w.party as winner_party,
            (w.votes - COALESCE(r.votes, 0)) as margin,
            w.total_votes_in_constituency as total_votes
        FROM winners w
        LEFT JOIN runners r ON w.constituency = r.constituency AND w.state = r.state
        ORDER BY margin DESC
        LIMIT @limit
    """
    params = [
        bigquery.ScalarQueryParameter("year", "INT64", year),
        bigquery.ScalarQueryParameter("limit", "INT64", limit),
    ]
    return _run_query(query, params)


def get_party_seat_distribution(year: int) -> list[dict]:
    """Get seat distribution by party for a given year."""
    query = f"""
        SELECT
            party,
            COUNT(*) as seats
        FROM `{FULL_TABLE_ID}`
        WHERE year = @year AND position = 1
        GROUP BY party
        ORDER BY seats DESC
    """
    params = [bigquery.ScalarQueryParameter("year", "INT64", year)]
    return _run_query(query, params)


def get_vote_share_distribution(year: int) -> list[dict]:
    """Get vote share distribution by party for a given year."""
    query = f"""
        WITH party_votes AS (
            SELECT
                party,
                SUM(votes) as total_party_votes
            FROM `{FULL_TABLE_ID}`
            WHERE year = @year
            GROUP BY party
        ),
        grand_total AS (
            SELECT SUM(total_party_votes) as grand_total FROM party_votes
        )
        SELECT
            pv.party,
            pv.total_party_votes as votes,
            ROUND(SAFE_DIVIDE(pv.total_party_votes, gt.grand_total) * 100, 2) as vote_share
        FROM party_votes pv
        CROSS JOIN grand_total gt
        ORDER BY pv.total_party_votes DESC
        LIMIT 15
    """
    params = [bigquery.ScalarQueryParameter("year", "INT64", year)]
    return _run_query(query, params)


def get_election_data_for_ai(year: int = None) -> str:
    """Get a summary of election data formatted for AI context."""
    year_filter = f"WHERE year = {year}" if year else ""
    query = f"""
        WITH summary AS (
            SELECT
                year,
                COUNT(DISTINCT constituency) as total_seats,
                COUNT(*) as total_candidates,
                COUNT(DISTINCT party) as total_parties,
                COUNT(DISTINCT state) as total_states
            FROM `{FULL_TABLE_ID}`
            {year_filter}
            GROUP BY year
        ),
        top_parties AS (
            SELECT
                year,
                party,
                COUNT(*) as seats_won
            FROM `{FULL_TABLE_ID}`
            WHERE position = 1 {f'AND year = {year}' if year else ''}
            GROUP BY year, party
            ORDER BY year, seats_won DESC
        )
        SELECT * FROM summary
        ORDER BY year
    """
    rows = _run_query(query)

    # Also get top parties
    party_query = f"""
        SELECT
            year,
            party,
            COUNT(*) as seats_won,
            ROUND(SAFE_DIVIDE(SUM(votes), SUM(total_votes_in_constituency)) * 100, 2) as vote_share
        FROM `{FULL_TABLE_ID}`
        WHERE position = 1 {f'AND year = {year}' if year else ''}
        GROUP BY year, party
        HAVING COUNT(*) >= 5
        ORDER BY year, seats_won DESC
    """
    party_rows = _run_query(party_query)

    context = "Indian Lok Sabha Election Data Summary:\n\n"
    for row in rows:
        context += f"Year {row['year']}: {row['total_seats']} seats, {row['total_candidates']} candidates, {row['total_parties']} parties, {row['total_states']} states\n"

    context += "\nParty-wise seats won (parties with 5+ seats):\n"
    for row in party_rows:
        context += f"  {row['year']} - {row['party']}: {row['seats_won']} seats ({row['vote_share']}% vote share)\n"

    return context
