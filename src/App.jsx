
import { useEffect, useState } from "react";

import Auth from "./components/Auth";
import AdminDashboard from "./components/AdminDashboard";
import EventDetails from "./components/EventDetails";

import pic from "./assets/pic.png";
import pic2 from "./assets/pic2.png";
import pic3 from "./assets/pic3.png";

import "./App.css";

function App() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registeringEvent, setRegisteringEvent] = useState(null);

  const [myRegistrations, setMyRegistrations] = useState([]);
  const [showRegistrations, setShowRegistrations] = useState(false);

  const [cancellingId, setCancellingId] = useState(null);
  const [cancelMessage, setCancelMessage] = useState("");

  const [selectedEvent, setSelectedEvent] = useState(null);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventifyUser") || "null");
    } catch {
      return null;
    }
  });

  const isAdmin = currentUser?.role === "admin";

  // LISTEN FOR LOGIN AND LOGOUT
  useEffect(() => {
    const checkUser = () => {
      try {
        setCurrentUser(
          JSON.parse(localStorage.getItem("eventifyUser") || "null")
        );
      } catch {
        setCurrentUser(null);
      }
    };

    window.addEventListener("storage", checkUser);
    window.addEventListener("eventify-auth-change", checkUser);

    return () => {
      window.removeEventListener("storage", checkUser);
      window.removeEventListener("eventify-auth-change", checkUser);
    };
  }, []);

  // FETCH EVENTS FROM BACKEND
  useEffect(() => {
    const loadEvents = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/events");

        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }

        const data = await response.json();

        setEvents(data);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();

    window.addEventListener("eventify-events-updated", loadEvents);

    return () => {
      window.removeEventListener("eventify-events-updated", loadEvents);
    };
  }, []);

  // REGISTER FOR EVENT
  const handleRegister = async (eventId) => {
    const token = localStorage.getItem("eventifyToken");

    if (!token) {
      setRegistrationMessage("Please log in before registering.");
      setSelectedEvent(null);
      return;
    }

    setRegisteringEvent(eventId);
    setRegistrationMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/registrations/${eventId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setRegistrationMessage(data.message);

      if (showRegistrations) {
        await fetchMyRegistrations();
      }
    } catch (error) {
      setRegistrationMessage(error.message);
    } finally {
      setRegisteringEvent(null);
    }
  };

  // FETCH MY REGISTRATIONS
  const fetchMyRegistrations = async () => {
    const token = localStorage.getItem("eventifyToken");

    if (!token) {
      alert("Please log in first!");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/registrations/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch registrations");
      }

      setMyRegistrations(data);
      setShowRegistrations(true);
    } catch (error) {
      alert(error.message);
    }
  };

  // CANCEL REGISTRATION
  const handleCancel = async (registrationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("eventifyToken");

    if (!token) {
      alert("Please log in first!");
      return;
    }

    setCancellingId(registrationId);
    setCancelMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/registrations/${registrationId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setCancelMessage(data.message);
      await fetchMyRegistrations();
    } catch (error) {
      setCancelMessage(error.message);
    } finally {
      setCancellingId(null);
    }
  };

  // SEARCH AND CATEGORY FILTER
  const filteredEvents = events.filter((event) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      event.title?.toLowerCase().includes(search) ||
      event.category?.toLowerCase().includes(search) ||
      event.venue?.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      event.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // SCROLL TO EVENTS
  const browseEvents = () => {
    document.getElementById("events-section")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  // OPEN REGISTRATION
  const openRegistration = () => {
    if (!currentUser) {
      window.dispatchEvent(new Event("eventify-open-login"));
      return;
    }

    browseEvents();
  };

  return (
    <div className="eventify-page">

      {/* HEADER */}
      <header className="header">
        <div className="header-top">
          <div className="header-brand">
            <h1>Eventify</h1>
            <p className="tagline">Discover . Create . Connect</p>
            <p className="header-description">
              Explore events, meet new people and discover amazing experiences.
            </p>
          </div>

          <div className="header-auth">
            <Auth />
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="intro">
        <h2>Find your next unforgettable experience</h2>
        <p>
          Hackathons, robot battles, design jams and hands-on workshops.
          <br />
          Browse the schedule, register in a click and keep track of
          everything you've signed up for.
        </p>
        <button className="hero-button" onClick={browseEvents}>
          Browse Events
        </button>
        <button className="hero-button" onClick={openRegistration}>
          Registration
        </button>
      </section>

      {/* HOMEPAGE IMAGES */}
      <section className="images">
        <img src={pic} alt="Technical college event" />
        <img src={pic2} alt="College event presentation" />
        <img src={pic3} alt="Quiz competition" />
      </section>

      {/* ADMIN DASHBOARD */}
      {isAdmin && (
        <div className="admin-section">
          <AdminDashboard />
        </div>
      )}

      {/* MY REGISTRATIONS BUTTON */}
      {currentUser && (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <button
            className="hero-button"
            onClick={() => {
              if (showRegistrations) {
                setShowRegistrations(false);
              } else {
                fetchMyRegistrations();
              }
            }}
          >
            {showRegistrations
              ? "Hide My Registrations"
              : "My Registrations"}
          </button>
        </div>
      )}

      {/* MY REGISTRATIONS */}
      {showRegistrations && currentUser && (
        <section className="registrations-section">

          <h2>My Registrations</h2>

          {cancelMessage && (
            <p style={{ textAlign: "center", color: "#F4510B" }}>
              {cancelMessage}
            </p>
          )}

          {myRegistrations.length === 0 ? (
            <div className="registration-card">
              <h3>No Registrations Yet!</h3>
              <p>
                Explore upcoming events and register for your favourites.
              </p>
            </div>
          ) : (
            <div className="grid">

              {myRegistrations.map((item) => (
                <div className="registration-card" key={item.registration_id}>

                  <h3>{item.title}</h3>

                  <p><b>Category:</b> {item.category}</p>

                  <p>
                    <b>Date:</b>{" "}
                    {new Date(item.event_date).toLocaleDateString("en-IN")}
                  </p>

                  <p><b>Time:</b> {item.event_time}</p>
                  <p><b>Venue:</b> {item.venue}</p>

                  <p style={{ color: "green", fontWeight: "bold" }}>
                    ● Registered
                  </p>

                  <button
                    className="register-button"
                    onClick={() => handleCancel(item.registration_id)}
                    disabled={cancellingId === item.registration_id}
                  >
                    {cancellingId === item.registration_id
                      ? "Cancelling..."
                      : "Cancel Registration"}
                  </button>

                </div>
              ))}

            </div>
          )}

        </section>
      )}

      {/* SCHEDULE INTRO AND SEARCH CONTROLS */}
      <section className="schedule-controls" id="events-section">
        <h2>Browse Events</h2>
        <h2>Schedule</h2>
        <p>Check out the event schedule and plan your attendance.</p>

        <h2 className="search-title">Search Events</h2>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search events by name, category or venue..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-buttons">
          {["All", "Technical", "Non-Technical", "Workshop"].map((category) => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category === "Workshop" ? "Workshops" : category === "All" ? "All Events" : category}
            </button>
          ))}
        </div>
      </section>

      {/* EVENT SCHEDULE */}
      <section className="event-schedule">
        {registrationMessage && (
          <p className="status-message">{registrationMessage}</p>
        )}

        {loading && <p className="status-message">Loading events...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && filteredEvents.length === 0 && (
          <p className="status-message">No events found. Try another search!</p>
        )}

        {filteredEvents.map((event) => {
          const eventDate = new Date(event.event_date);

          return (
            <article className="event-card" key={event.event_id}>
              <div className="event-date">
                <h1>{eventDate.getDate()}</h1>
                <div>
                  <h3>
                    {eventDate.toLocaleDateString("en-IN", { month: "long" })}
                  </h3>
                  <p>{eventDate.toLocaleDateString("en-IN", { weekday: "long" })}</p>
                </div>
              </div>

              <div className="event-content">
                <span className="event-category">{event.category}</span>
                <h2>{event.title}</h2>
                <p>{event.description}</p>
              </div>

              <div className="event-info">
                <span><b>Time:</b> {event.event_time}</span>
                <span><b>Venue:</b> {event.venue}</span>
                <span><b>Fee:</b> {Number(event.fee) === 0 ? "Free" : `₹${event.fee}`}</span>
                <button onClick={() => setSelectedEvent(event)}>View Details</button>
                <button
                  onClick={() => handleRegister(event.event_id)}
                  disabled={registeringEvent === event.event_id}
                >
                  {registeringEvent === event.event_id ? "Registering..." : "Register"}
                </button>
              </div>
            </article>
          );
        })}

        {selectedEvent && (
          <EventDetails
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
            onRegister={handleRegister}
          />
        )}
      </section>

      {/* FOOTER */}
      <footer className="eventify-footer">

        <div className="footer-main">

          <div className="footer-about">
            <h1>Eventify</h1>

            <h2>Discover. Create. Connect.</h2>

            <p>
              One place for every event on campus.
              Discover exciting events, meet new people
              and create unforgettable memories.
            </p>

            {!currentUser && (
              <button
                className="footer-login"
                onClick={() =>
                  window.dispatchEvent(new Event("eventify-open-login"))
                }
              >
                Login to Eventify
              </button>
            )}
          </div>

          <div className="footer-steps">
            <h2>How Eventify Works</h2>

            <div className="step">
              <span>1</span>
              <div>
                <h3>Explore Events</h3>
                <p>Browse technical and non-technical events.</p>
              </div>
            </div>

            <div className="step">
              <span>2</span>
              <div>
                <h3>Register</h3>
                <p>Choose your favourite event and register.</p>
              </div>
            </div>

            <div className="step">
              <span>3</span>
              <div>
                <h3>Enjoy the Experience</h3>
                <p>Join the event and make great memories.</p>
              </div>
            </div>
          </div>

          <div className="footer-contact">
            <h2>Contact</h2>

            <p>Have questions about an event?</p>
            <p>Explore Eventify and stay connected.</p>

            <h3>Follow Eventify</h3>

            <div className="social-links">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                Instagram
              </a>

              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </div>
          </div>

        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Eventify. All rights reserved.
          <br />
          Discover. Create. Connect.
        </div>

      </footer>

    </div>
  );
}

export default App;
