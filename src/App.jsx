import { useState, useEffect } from "react";
import "./index.css";

export default function App() {
  const [availability, setAvailability] = useState({});
  const [bookedInfo, setBookedInfo] = useState(null);
  const [roomsToBook, setRoomsToBook] = useState(1);
  const [error, setError] = useState("");

  // Load availability on start
  useEffect(() => {
    refreshAvailability();
  }, []);

  function refreshAvailability() {
    fetch("http://localhost:8080/api/hotel/availability")
      .then((res) => res.json())
      .then((data) => setAvailability(data))
      .catch((err) => console.error("Error loading availability:", err));
  }

  // Booking with validation
  function handleBook() {
    if (roomsToBook < 1 || roomsToBook > 5) {
      setError("❌ Guests can book between 1 and 5 rooms only.");
      return;
    }
    setError("");

    fetch(`http://localhost:8080/api/hotel/book/${roomsToBook}`, {
      method: "POST",
    })
      .then((res) => res.json())
      .then((data) => {
        setBookedInfo(data);
        refreshAvailability();
      })
      .catch((err) => console.error("Error booking rooms:", err));
  }

  function resetHotel() {
    fetch("http://localhost:8080/api/hotel/reset", { method: "POST" }).then(
      () => {
        setBookedInfo(null);
        setError("");
        refreshAvailability();
      }
    );
  }

  function randomOccupancy() {
    fetch("http://localhost:8080/api/hotel/random", { method: "POST" }).then(
      () => {
        setBookedInfo(null);
        setError("");
        refreshAvailability();
      }
    );
  }

  // Helper: generate full hotel structure
  function getAllRooms() {
    const hotel = {};
    for (let f = 1; f <= 9; f++) {
      hotel[f] = Array.from({ length: 10 }, (_, i) => f * 100 + (i + 1));
    }
    hotel[10] = Array.from({ length: 7 }, (_, i) => 1000 + (i + 1));
    return hotel;
  }

  const allRooms = getAllRooms();

  return (
    <div className="container">
      <h1 className="title">🏨 Hotel Reservation System</h1>

      {/* Legend */}
      <div className="legend">
        <span className="legend-box available"></span> Available
        <span className="legend-box booked"></span> Booked
      </div>

      {/* Controls */}
      <div className="controls">
        <input
          type="number"
          min="1"
          max="5"
          value={roomsToBook}
          onChange={(e) => setRoomsToBook(Number(e.target.value))}
        />
        <button onClick={handleBook} className="btn">
          Book
        </button>
        <button onClick={randomOccupancy} className="btn random">
          Random Occupancy
        </button>
        <button onClick={resetHotel} className="btn reset">
          Reset
        </button>
      </div>

      {/* Error message */}
      {error && <p className="error">{error}</p>}

      {/* Hotel Grid */}
      <div>
        {Object.keys(allRooms).map((floor) => (
          <div key={floor} className="floor">
            <span className="floor-label">Floor {floor}</span>
            {allRooms[floor].map((room) => {
              const isAvailable =
                availability[floor] &&
                availability[floor].includes(room);
              return (
                <div
                  key={room}
                  className={`room ${isAvailable ? "" : "booked"}`}
                >
                  {room}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Booking Info */}
      {bookedInfo && bookedInfo.rooms.length > 0 && (
        <div className="booking-info">
          <h3>📋 Booking Summary</h3>
          {/* <p>✅ Booked Rooms: {bookedInfo.rooms.join(", ")}</p> */}
          <p>
            ✅ Booked Rooms:{" "}
            {bookedInfo.rooms.map((room) => (
              <span key={room} className="booked-room">
                {room}
              </span>
            ))}
          </p>
          <p>
            ⏱ Travel Time: 
            <span className="travel-time">{bookedInfo.travelTime} mins</span>
            {/* {bookedInfo.travelTime} mins */}
          </p>
        </div>
      )}
    </div>
  );
}

