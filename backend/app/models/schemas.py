from pydantic import BaseModel
from typing import Optional


class ElectionSummary(BaseModel):
    year: int
    total_seats: int
    total_candidates: int
    total_votes: int
    voter_turnout: Optional[float] = None
    winning_party: str
    winning_party_seats: int
    parties_with_seats: int


class StateResult(BaseModel):
    state: str
    total_seats: int
    winning_party: str
    winning_party_seats: int
    total_votes: int
    voter_turnout: Optional[float] = None


class PartyPerformance(BaseModel):
    party: str
    year: int
    seats_won: int
    total_votes: int
    vote_share: float


class ConstituencyResult(BaseModel):
    constituency: str
    state: str
    winner: str
    winner_party: str
    winner_votes: int
    runner_up: str
    runner_up_party: str
    runner_up_votes: int
    margin: int
    total_votes: int


class TrendData(BaseModel):
    party: str
    years: list[int]
    seats: list[int]
    vote_shares: list[float]


class ChatRequest(BaseModel):
    question: str
    year: Optional[int] = None


class ChatResponse(BaseModel):
    answer: str
    data_context: Optional[dict] = None


class TopMargin(BaseModel):
    constituency: str
    state: str
    winner: str
    winner_party: str
    margin: int
    total_votes: int
