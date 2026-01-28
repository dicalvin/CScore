
import { FOOTBALL_API_KEY, FOOTBALL_API_BASE_URL } from '../constants';
import { Match } from '../types';

export const fetchLiveMatches = async (): Promise<Match[]> => {
  try {
    const response = await fetch(`${FOOTBALL_API_BASE_URL}/fixtures?live=all`, {
      method: "GET",
      headers: {
        "x-apisports-key": FOOTBALL_API_KEY,
      },
    });
    const data = await response.json();
    return data.response || [];
  } catch (error) {
    console.error("Error fetching live matches:", error);
    return [];
  }
};

export const fetchNextLeagueFixtures = async (leagueId: number): Promise<Match[]> => {
  try {
    // Fetch the next 20 fixtures for a specific league to show forthcoming games
    const response = await fetch(`${FOOTBALL_API_BASE_URL}/fixtures?league=${leagueId}&next=20`, {
      method: "GET",
      headers: {
        "x-apisports-key": FOOTBALL_API_KEY,
      },
    });
    const data = await response.json();
    return data.response || [];
  } catch (error) {
    console.error(`Error fetching next fixtures for league ${leagueId}:`, error);
    return [];
  }
};

export const fetchAllTodayFixtures = async (): Promise<Match[]> => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await fetch(`${FOOTBALL_API_BASE_URL}/fixtures?date=${today}`, {
        method: "GET",
        headers: {
          "x-apisports-key": FOOTBALL_API_KEY,
        },
      });
      const data = await response.json();
      return data.response || [];
    } catch (error) {
      console.error("Error fetching today's matches:", error);
      return [];
    }
};
