"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";

type Predictor = "Kristaps" | "Ronalds";
type Outcome = "" | "Away" | "Home" | "OT";
type Conference = "West" | "East" | "Final";
type Round = "First Round" | "Second Round" | "Conference Final" | "Stanley Cup Final";

type DailyGame = {
  id: string;
  date: string;
  awayTeam: string;
  homeTeam: string;
  actualOutcome: Outcome;
  actualBestPlayer: string;
  predictions: Record<Predictor, { outcome: Outcome; bestPlayer: string }>;
};

type Series = {
  id: string;
  conference: Conference;
  round: Round;
  slot: number;
  teamA: string;
  teamB: string;
  actualWinner: string;
  actualGames: string;
  predictions: Record<Predictor, { winner: string; games: string }>;
};

type AppState = {
  dailyGames: DailyGame[];
  series: Series[];
  activePredictor: Predictor;
  newGame: { date: string; awayTeam: string; homeTeam: string };
};

const PREDICTORS: Predictor[] = ["Kristaps", "Ronalds"];
const STORAGE_KEY = "nhl-one-v6-stable";
const emptyDaily = { outcome: "" as Outcome, bestPlayer: "" };
const emptySeriesPick = { winner: "", games: "" };

function id() {
  return Math.random().toString(36).slice(2, 10);
}

function makeSeries(idValue: string, conference: Conference, round: Round, slot: number, teamA: string, teamB: string): Series {
  return {
    id: idValue,
    conference,
    round,
    slot,
    teamA,
    teamB,
    actualWinner: "",
    actualGames: "",
    predictions: {
      Kristaps: { ...emptySeriesPick },
      Ronalds: { ...emptySeriesPick }
    }
  };
}

const initialDailyGames: DailyGame[] = [
  {
    id: id(),
    date: "2026-04-18",
    awayTeam: "Colorado Avalanche",
    homeTeam: "Dallas Stars",
    actualOutcome: "Away",
    actualBestPlayer: "Nathan MacKinnon",
    predictions: {
      Kristaps: { outcome: "Away", bestPlayer: "Nathan MacKinnon" },
      Ronalds: { outcome: "OT", bestPlayer: "Mikko Rantanen" }
    }
  },
  {
    id: id(),
    date: "2026-04-19",
    awayTeam: "Toronto Maple Leafs",
    homeTeam: "Florida Panthers",
    actualOutcome: "Home",
    actualBestPlayer: "Matthew Tkachuk",
    predictions: {
      Kristaps: { outcome: "Home", bestPlayer: "Auston Matthews" },
      Ronalds: { outcome: "Home", bestPlayer: "Matthew Tkachuk" }
    }
  }
];

const initialSeries: Series[] = [
  makeSeries("west-r1-1", "West", "First Round", 1, "West Seed 1", "West Wild Card 2"),
  makeSeries("west-r1-2", "West", "First Round", 2, "West Seed 2", "West Wild Card 1"),
  makeSeries("west-r1-3", "West", "First Round", 3, "West Seed 3", "West Seed 6"),
  makeSeries("west-r1-4", "West", "First Round", 4, "West Seed 4", "West Seed 5"),
  makeSeries("west-r2-1", "West", "Second Round", 1, "West First Round Winner 1", "West First Round Winner 2"),
  makeSeries("west-r2-2", "West", "Second Round", 2, "West First Round Winner 3", "West First Round Winner 4"),
  makeSeries("west-final", "West", "Conference Final", 1, "West Second Round Winner 1", "West Second Round Winner 2"),
  makeSeries("east-r1-1", "East", "First Round", 1, "East Seed 1", "East Wild Card 2"),
  makeSeries("east-r1-2", "East", "First Round", 2, "East Seed 2", "East Wild Card 1"),
  makeSeries("east-r1-3", "East", "First Round", 3, "East Seed 3", "East Seed 6"),
  makeSeries("east-r1-4", "East", "First Round", 4, "East Seed 4", "East Seed 5"),
  makeSeries("east-r2-1", "East", "Second Round", 1, "East First Round Winner 1", "East First Round Winner 2"),
  makeSeries("east-r2-2", "East", "Second Round", 2, "East First Round Winner 3", "East First Round Winner 4"),
  makeSeries("east-final", "East", "Conference Final", 1, "East Second Round Winner 1", "East Second Round Winner 2"),
  makeSeries("cup-final", "Final", "Stanley Cup Final", 1, "Western Conference Champion", "Eastern Conference Champion")
];

function defaultState(): AppState {
  return {
    dailyGames: initialDailyGames,
    series: initialSeries,
    activePredictor: "Kristaps",
    newGame: { date: "", awayTeam: "", homeTeam: "" }
  };
}

function normalizeState(raw: any): AppState {
  const fresh = defaultState();
  if (!raw || typeof raw !== "object") return fresh;
  return {
    dailyGames: Array.isArray(raw.dailyGames) ? raw.dailyGames.map(normalizeDailyGame) : fresh.dailyGames,
    series: Array.isArray(raw.series) ? raw.series.map(normalizeSeries) : fresh.series,
    activePredictor: raw.activePredictor === "Ronalds" ? "Ronalds" : "Kristaps",
    newGame: {
      date: raw.newGame?.date || "",
      awayTeam: raw.newGame?.awayTeam || "",
      homeTeam: raw.newGame?.homeTeam || ""
    }
  };
}

function normalizeDailyGame(game: any): DailyGame {
  return {
    id: game.id || id(),
    date: game.date || "",
    awayTeam: game.awayTeam || "Away Team",
    homeTeam: game.homeTeam || "Home Team",
    actualOutcome: game.actualOutcome ?? game.actualWinner ?? "",
    actualBestPlayer: game.actualBestPlayer || "",
    predictions: {
      Kristaps: {
        outcome: game.predictions?.Kristaps?.outcome ?? game.predictions?.Kristaps?.winner ?? "",
        bestPlayer: game.predictions?.Kristaps?.bestPlayer || ""
      },
      Ronalds: {
        outcome: game.predictions?.Ronalds?.outcome ?? game.predictions?.Ronalds?.winner ?? "",
        bestPlayer: game.predictions?.Ronalds?.bestPlayer || ""
      }
    }
  };
}

function normalizeSeries(series: any): Series {
  return {
    id: series.id || id(),
    conference: series.conference || "West",
    round: series.round || "First Round",
    slot: series.slot || 1,
    teamA: series.teamA || "Team A",
    teamB: series.teamB || "Team B",
    actualWinner: series.actualWinner || "",
    actualGames: series.actualGames || "",
    predictions: {
      Kristaps: series.predictions?.Kristaps || { ...emptySeriesPick },
      Ronalds: series.predictions?.Ronalds || { ...emptySeriesPick }
    }
  };
}

function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeState(JSON.parse(saved)) : defaultState();
  } catch {
    return defaultState();
  }
}

function outcomeLabel(game: DailyGame, outcome: Outcome) {
  if (outcome === "Away") return `${game.awayTeam} win`;
  if (outcome === "Home") return `${game.homeTeam} win`;
  if (outcome === "OT") return "Game goes to overtime";
  return "Not set";
}

function seriesTeams(series: Series) {
  return [series.teamA, series.teamB].filter((team) => team.trim());
}

function dailyPoints(game: DailyGame, predictor: Predictor) {
  const pick = game.predictions[predictor];
  let points = 0;
  if (game.actualOutcome && pick.outcome === game.actualOutcome) points += 1;
  if (game.actualBestPlayer.trim() && pick.bestPlayer.trim() && game.actualBestPlayer.trim().toLowerCase() === pick.bestPlayer.trim().toLowerCase()) points += 1;
  return points;
}

function seriesPoints(series: Series, predictor: Predictor) {
  const pick = series.predictions[predictor];
  let points = 0;
  if (series.actualWinner && pick.winner && series.actualWinner === pick.winner) points += 2;
  if (series.actualGames && pick.games && series.actualGames === pick.games) points += 1;
  return points;
}

export default function HockeyPredictionLeague() {
  const [state, setState] = useState<AppState>(loadState);
  const [message, setMessage] = useState("Ready. Add games, edit teams, and your data will save in this browser.");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const totals = useMemo(() => {
    return PREDICTORS.map((predictor) => {
      const daily = state.dailyGames.reduce((sum, game) => sum + dailyPoints(game, predictor), 0);
      const bracket = state.series.reduce((sum, series) => sum + seriesPoints(series, predictor), 0);
      return { predictor, daily, bracket, total: daily + bracket };
    });
  }, [state.dailyGames, state.series]);

  const leader = totals[0].total === totals[1].total ? "Tied" : totals[0].total > totals[1].total ? "Kristaps" : "Ronalds";

  function setNewGame(field: keyof AppState["newGame"], value: string) {
    setState((current) => ({ ...current, newGame: { ...current.newGame, [field]: value } }));
  }

  function addDailyGame(event?: FormEvent) {
    event?.preventDefault();
    const date = state.newGame.date.trim();
    const awayTeam = state.newGame.awayTeam.trim();
    const homeTeam = state.newGame.homeTeam.trim();

    if (!date || !awayTeam || !homeTeam) {
      setMessage("Please add date, away team and home team first.");
      return;
    }

    const newGame: DailyGame = {
      id: id(),
      date,
      awayTeam,
      homeTeam,
      actualOutcome: "",
      actualBestPlayer: "",
      predictions: {
        Kristaps: { ...emptyDaily },
        Ronalds: { ...emptyDaily }
      }
    };

    setState((current) => ({
      ...current,
      dailyGames: [newGame, ...current.dailyGames],
      newGame: { date: "", awayTeam: "", homeTeam: "" }
    }));
    setMessage(`Added ${awayTeam} at ${homeTeam}.`);
  }

  function updateDailyGame(gameId: string, updater: (game: DailyGame) => DailyGame) {
    setState((current) => ({
      ...current,
      dailyGames: current.dailyGames.map((game) => (game.id === gameId ? updater(game) : game))
    }));
  }

  function removeDailyGame(gameId: string) {
    setState((current) => ({ ...current, dailyGames: current.dailyGames.filter((game) => game.id !== gameId) }));
    setMessage("Daily game removed.");
  }

  function updateSeries(seriesId: string, updater: (series: Series) => Series) {
    setState((current) => ({
      ...current,
      series: current.series.map((series) => (series.id === seriesId ? updater(series) : series))
    }));
  }

  function resetDemo() {
    setState(defaultState());
    setMessage("Demo data restored.");
  }

  return (
    <main className="shell" id="dashboard">
      <aside className="sidebar">
        <div className="brand"><span>🏒</span><div><strong>NHL One</strong><small>Kristaps vs Ronalds</small></div></div>
        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#daily">Daily Predictions</a>
          <a href="#bracket">Playoff Bracket</a>
          <a href="#standings">Standings</a>
          <a href="#rules">Rules</a>
        </nav>
        <div className="statusCard"><small>Current leader</small><strong>{leader}</strong><p>{message}</p></div>
      </aside>

      <section className="content">
        <header className="hero">
          <div>
            <p className="eyebrow">Hockey prediction league</p>
            <h1>Daily predictions and a stable editable playoff bracket.</h1>
            <p className="heroText">Predict away win, home win or overtime for daily games. Edit bracket teams later when the playoff teams are known.</p>
          </div>
          <button className="secondaryButton" type="button" onClick={resetDemo}>Reset demo data</button>
        </header>

        <section className="scoreGrid" id="standings">
          {totals.map((item) => <article className="scoreCard" key={item.predictor}><span>{item.predictor}</span><strong>{item.total}</strong><p>Daily: {item.daily} · Bracket: {item.bracket}</p></article>)}
          <article className="scoreCard leader"><span>Leader</span><strong>{leader}</strong><p>Scores update automatically</p></article>
        </section>

        <section className="panel" id="daily">
          <div className="sectionHeader"><div><p className="eyebrow">Daily predictions</p><h2>Add daily games</h2></div></div>
          <form className="addGameForm" onSubmit={addDailyGame}>
            <label>Date<input type="date" value={state.newGame.date} onChange={(e) => setNewGame("date", e.target.value)} /></label>
            <label>Away team full name<input value={state.newGame.awayTeam} placeholder="e.g. Edmonton Oilers" onChange={(e) => setNewGame("awayTeam", e.target.value)} /></label>
            <label>Home team full name<input value={state.newGame.homeTeam} placeholder="e.g. Florida Panthers" onChange={(e) => setNewGame("homeTeam", e.target.value)} /></label>
            <button className="primaryButton" type="submit">+ Add daily game</button>
          </form>

          <div className="dailyGrid">
            {state.dailyGames.map((game) => <DailyGameCard key={game.id} game={game} updateDailyGame={updateDailyGame} removeDailyGame={removeDailyGame} />)}
          </div>
        </section>

        <section className="panel bracketPanel" id="bracket">
          <div className="sectionHeader bracketHeader">
            <div>
              <p className="eyebrow">Playoff bracket</p>
              <h2>Editable bracket teams and predictions</h2>
              <p className="muted">This bracket is intentionally wider so full team names stay readable. Scroll sideways if your screen is smaller.</p>
            </div>
            <div className="toggleGroup">
              {PREDICTORS.map((predictor) => <button type="button" key={predictor} onClick={() => setState((current) => ({ ...current, activePredictor: predictor }))} className={state.activePredictor === predictor ? "active" : ""}>{predictor}</button>)}
            </div>
          </div>
          <StableBracket series={state.series} activePredictor={state.activePredictor} updateSeries={updateSeries} />
        </section>

        <section className="panel" id="rules">
          <div className="sectionHeader"><div><p className="eyebrow">Rules</p><h2>Scoring system</h2></div></div>
          <div className="rulesGrid">
            <div><strong>Daily game outcome</strong><span>1 point</span><small>Away win, home win or overtime</small></div>
            <div><strong>Best player in daily game</strong><span>1 point</span><small>Exact player name match</small></div>
            <div><strong>Playoff series winner</strong><span>2 points</span><small>Correct advancing team</small></div>
            <div><strong>Correct number of games</strong><span>1 point</span><small>4, 5, 6 or 7 games</small></div>
          </div>
        </section>
      </section>
    </main>
  );
}

function DailyGameCard({ game, updateDailyGame, removeDailyGame }: { game: DailyGame; updateDailyGame: (id: string, updater: (game: DailyGame) => DailyGame) => void; removeDailyGame: (id: string) => void }) {
  return (
    <article className="dailyCard">
      <div className="dailyTop">
        <div><span className="dateBadge">{game.date || "No date"}</span><h3>{game.awayTeam} <em>at</em> {game.homeTeam}</h3></div>
        <button type="button" className="dangerButton" onClick={() => removeDailyGame(game.id)}>Remove</button>
      </div>

      <div className="actualBox">
        <label>Actual game outcome<select value={game.actualOutcome} onChange={(e) => updateDailyGame(game.id, (current) => ({ ...current, actualOutcome: e.target.value as Outcome }))}><option value="">Not set</option><option value="Away">{game.awayTeam} win</option><option value="Home">{game.homeTeam} win</option><option value="OT">Game goes to overtime</option></select></label>
        <label>Actual best player<input value={game.actualBestPlayer} placeholder="Full player name" onChange={(e) => updateDailyGame(game.id, (current) => ({ ...current, actualBestPlayer: e.target.value }))} /></label>
      </div>

      <div className="predictionRows">
        {PREDICTORS.map((predictor) => {
          const pick = game.predictions[predictor];
          const points = dailyPoints(game, predictor);
          return (
            <div className="predictionRow" key={predictor}>
              <strong>{predictor}</strong>
              <label>Outcome prediction<select value={pick.outcome} onChange={(e) => updateDailyGame(game.id, (current) => ({ ...current, predictions: { ...current.predictions, [predictor]: { ...current.predictions[predictor], outcome: e.target.value as Outcome } } }))}><option value="">Choose</option><option value="Away">{game.awayTeam} win</option><option value="Home">{game.homeTeam} win</option><option value="OT">Game goes to overtime</option></select></label>
              <label>Best player prediction<input value={pick.bestPlayer} placeholder="Full player name" onChange={(e) => updateDailyGame(game.id, (current) => ({ ...current, predictions: { ...current.predictions, [predictor]: { ...current.predictions[predictor], bestPlayer: e.target.value } } }))} /></label>
              <div className="points"><b>{points}</b><span>/2 pts</span></div>
            </div>
          );
        })}
      </div>

      <p className="summary">Actual: <strong>{outcomeLabel(game, game.actualOutcome)}</strong>{game.actualBestPlayer ? <> · Best player: <strong>{game.actualBestPlayer}</strong></> : null}</p>
    </article>
  );
}

function StableBracket({ series, activePredictor, updateSeries }: { series: Series[]; activePredictor: Predictor; updateSeries: (id: string, updater: (series: Series) => Series) => void }) {
  const by = (conference: Conference, round: Round) => series.filter((s) => s.conference === conference && s.round === round).sort((a, b) => a.slot - b.slot);
  const cup = series.filter((s) => s.conference === "Final");
  return (
    <div className="bracketScroll">
      <div className="bracketCanvas">
        <BracketLane title="West First Round" items={by("West", "First Round")} activePredictor={activePredictor} updateSeries={updateSeries} />
        <BracketLane title="West Second Round" items={by("West", "Second Round")} activePredictor={activePredictor} updateSeries={updateSeries} spacing="spaced" />
        <BracketLane title="West Final" items={by("West", "Conference Final")} activePredictor={activePredictor} updateSeries={updateSeries} spacing="center" />
        <BracketLane title="Stanley Cup Final" items={cup} activePredictor={activePredictor} updateSeries={updateSeries} spacing="cup" />
        <BracketLane title="East Final" items={by("East", "Conference Final")} activePredictor={activePredictor} updateSeries={updateSeries} spacing="center" />
        <BracketLane title="East Second Round" items={by("East", "Second Round")} activePredictor={activePredictor} updateSeries={updateSeries} spacing="spaced" />
        <BracketLane title="East First Round" items={by("East", "First Round")} activePredictor={activePredictor} updateSeries={updateSeries} />
      </div>
    </div>
  );
}

function BracketLane({ title, items, activePredictor, updateSeries, spacing }: { title: string; items: Series[]; activePredictor: Predictor; updateSeries: (id: string, updater: (series: Series) => Series) => void; spacing?: "spaced" | "center" | "cup" }) {
  return <div className={`bracketLane ${spacing || ""}`}><h3>{title}</h3>{items.map((item) => <SeriesCard key={item.id} item={item} activePredictor={activePredictor} updateSeries={updateSeries} />)}</div>;
}

function SeriesCard({ item, activePredictor, updateSeries }: { item: Series; activePredictor: Predictor; updateSeries: (id: string, updater: (series: Series) => Series) => void }) {
  const pick = item.predictions[activePredictor];
  const points = seriesPoints(item, activePredictor);
  const teams = seriesTeams(item);
  return (
    <article className="seriesCard">
      <div className="teamEdit"><input value={item.teamA} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, teamA: e.target.value }))} /><input value={item.teamB} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, teamB: e.target.value }))} /></div>
      <div className="seriesPickGrid">
        <label>{activePredictor} winner<select value={pick.winner} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, predictions: { ...current.predictions, [activePredictor]: { ...current.predictions[activePredictor], winner: e.target.value } } }))}><option value="">Choose</option>{teams.map((team) => <option key={team} value={team}>{team}</option>)}</select></label>
        <label>Games<select value={pick.games} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, predictions: { ...current.predictions, [activePredictor]: { ...current.predictions[activePredictor], games: e.target.value } } }))}><option value="">-</option>{[4,5,6,7].map((n) => <option key={n} value={String(n)}>{n}</option>)}</select></label>
      </div>
      <div className="seriesPickGrid actualLine">
        <label>Actual winner<select value={item.actualWinner} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, actualWinner: e.target.value }))}><option value="">Not set</option>{teams.map((team) => <option key={team} value={team}>{team}</option>)}</select></label>
        <label>Actual games<select value={item.actualGames} onChange={(e) => updateSeries(item.id, (current) => ({ ...current, actualGames: e.target.value }))}><option value="">-</option>{[4,5,6,7].map((n) => <option key={n} value={String(n)}>{n}</option>)}</select></label>
      </div>
      <div className="seriesFooter"><span>{activePredictor}: {pick.winner || "No pick"}{pick.games ? ` in ${pick.games}` : ""}</span><b>{points}/3</b></div>
    </article>
  );
}
