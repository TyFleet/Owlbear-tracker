import { useTurnTrackerState } from "../useTurnTrackerState";
import { useIsGM } from "../obr/useIsGM";
import { useObrTheme } from "../obr/useObrTheme";
import { getActiveTurnName } from "../logic/turns";
import { GMControls } from "./GMControls";
import { GroupView } from "./GroupView";
import { IndividualView } from "./IndividualView";

export default function App() {
  const { state, updateState, ready } = useTurnTrackerState();
  const isGM = useIsGM();
  useObrTheme();

  if (!ready) {
    return <div className="panel">Loading…</div>;
  }

  const activeTurnName = getActiveTurnName(state);

  return (
    <div className="panel">
      <header className="header">
        <h1>Turn Tracker</h1>
        <span className="round-badge">Round {state.round}</span>
      </header>

      {isGM && <GMControls state={state} update={updateState} />}

      {state.combatants.length === 0 ? (
        <p className="empty-state">
          {isGM ? "Select tokens on the map and add them to start." : "Waiting for the GM to start combat."}
        </p>
      ) : state.groupInitiativeEnabled ? (
        <GroupView state={state} isGM={isGM} update={updateState} />
      ) : (
        <IndividualView state={state} isGM={isGM} update={updateState} />
      )}

      {activeTurnName && <div className="active-banner">{activeTurnName}'s turn</div>}
    </div>
  );
}
