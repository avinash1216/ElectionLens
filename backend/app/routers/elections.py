from fastapi import APIRouter, Query
from app.services import bigquery_service

router = APIRouter(prefix="/api/elections", tags=["elections"])


@router.get("/years")
async def get_years():
    """Get all available election years."""
    years = bigquery_service.get_available_years()
    return {"years": years}


@router.get("/summary")
async def get_summary(year: int = Query(..., description="Election year")):
    """Get national election summary for a given year."""
    summary = bigquery_service.get_election_summary(year)
    return summary


@router.get("/states")
async def get_states(year: int = Query(..., description="Election year")):
    """Get state-wise election results for a given year."""
    results = bigquery_service.get_state_results(year)
    return {"year": year, "states": results}


@router.get("/state/{state_name}")
async def get_state_detail(
    state_name: str,
    year: int = Query(..., description="Election year"),
):
    """Get constituency-level results for a specific state."""
    constituencies = bigquery_service.get_state_constituencies(state_name, year)
    return {
        "state": state_name,
        "year": year,
        "constituencies": constituencies,
    }


@router.get("/party/{party_name}")
async def get_party(party_name: str):
    """Get a party's performance across all elections."""
    performance = bigquery_service.get_party_performance(party_name)
    return {"party": party_name, "performance": performance}


@router.get("/trends")
async def get_trends():
    """Get trend data for major parties across all elections."""
    trends = bigquery_service.get_party_trends()

    # Group by party
    party_data = {}
    for row in trends:
        party = row["party"]
        if party not in party_data:
            party_data[party] = {"party": party, "years": [], "seats": [], "vote_shares": []}
        party_data[party]["years"].append(row["year"])
        party_data[party]["seats"].append(row["seats_won"])
        party_data[party]["vote_shares"].append(row["vote_share"])

    return {"trends": list(party_data.values())}


@router.get("/top-margins")
async def get_top_margins(
    year: int = Query(..., description="Election year"),
    limit: int = Query(10, description="Number of results"),
):
    """Get constituencies with highest victory margins."""
    margins = bigquery_service.get_top_margins(year, limit)
    return {"year": year, "top_margins": margins}


@router.get("/seat-distribution")
async def get_seat_distribution(year: int = Query(..., description="Election year")):
    """Get seat distribution by party for a given year."""
    distribution = bigquery_service.get_party_seat_distribution(year)
    return {"year": year, "distribution": distribution}


@router.get("/vote-share")
async def get_vote_share(year: int = Query(..., description="Election year")):
    """Get vote share distribution by party for a given year."""
    distribution = bigquery_service.get_vote_share_distribution(year)
    return {"year": year, "vote_share": distribution}
