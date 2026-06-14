import { useState } from "react";
import EventList from "./components/EventList.jsx";
import "./app.css";

function App() {
  // refreshTrigger : incrémenté après chaque création d'événement
  // pour forcer le rechargement de la liste
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  return (
    <div className="container">
      <h1>Event Tracker</h1>
      <EventList refreshTrigger={refreshTrigger} />
    </div>
  );
}

export default App;