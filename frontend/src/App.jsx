import { useState } from "react";
import EventForm from "./components/EventForm.jsx";
import EventList from "./components/EventList.jsx";
import UserSummary from "./components/UserSummary.jsx";
import "./app.css";

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  function handleEventCreated() {
    setRefreshTrigger((n) => n + 1);
  }

  return (
    <div className="container">
      <h1>Event Tracker</h1>
      <EventForm onEventCreated={handleEventCreated} />
      <EventList refreshTrigger={refreshTrigger} />
      <UserSummary />
    </div>
  );
}

export default App;