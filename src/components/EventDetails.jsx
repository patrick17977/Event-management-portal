
function EventDetails({ event, onClose, onRegister }) {
  if (!event) return null;

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.65)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      zIndex: 1000
    }}>
      <div style={{
        background: "#fff",
        width: "100%",
        maxWidth: "600px",
        maxHeight: "85vh",
        overflowY: "auto",
        padding: "30px",
        borderRadius: "15px",
        color: "#26170F"
      }}>
        <h2 style={{ color: "#F4510B" }}>
          {event.title}
        </h2>

        <p>{event.description}</p>

        <p><b>Category:</b> {event.category}</p>

        <p>
          <b>Date:</b>{" "}
          {new Date(event.event_date).toLocaleDateString("en-IN")}
        </p>

        <p><b>Time:</b> {event.event_time}</p>
        <p><b>Venue:</b> {event.venue}</p>
        <p><b>Registration Fee:</b> ₹{event.fee}</p>
        <p><b>Maximum Participants:</b> {event.capacity}</p>

        <button
          onClick={() => onRegister(event.event_id)}
          style={{
            background: "#F4510B",
            color: "white",
            padding: "12px 22px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          Register Now
        </button>

        <button
          onClick={onClose}
          style={{
            background: "#555",
            color: "white",
            padding: "12px 22px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default EventDetails;
