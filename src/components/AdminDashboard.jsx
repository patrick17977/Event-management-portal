
import { useEffect, useState } from "react";

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: "",
    description: "",
    category: "Technical",
    event_date: "",
    event_time: "",
    venue: "",
    fee: 0,
    capacity: 50
  };

  const [formData, setFormData] = useState(emptyForm);

  const token = localStorage.getItem("eventifyToken");

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/events"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch events");
      }

      setEvents(data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // HANDLE INPUT
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // RESET FORM
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingEventId(null);
  };


  // ADD OR UPDATE EVENT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSaving(true);

    try {
      const isEditing = editingEventId !== null;

      const response = await fetch(
        isEditing
          ? `http://localhost:5000/api/admin/events/${editingEventId}`
          : "http://localhost:5000/api/admin/events",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...formData,
            fee: Number(formData.fee),
            capacity: Number(formData.capacity)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save event");
      }

      setMessage(
        isEditing
          ? "Event updated successfully!"
          : "Event added successfully!"
      );

      resetForm();

      await fetchEvents();

      // Update Upcoming Events in App.jsx
      window.dispatchEvent(new Event("eventify-events-updated"));

    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };


  // FORMAT DATE FOR EDIT FORM
  const formatDate = (dateValue) => {
    const date = new Date(dateValue);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // EDIT EVENT
  const handleEdit = (event) => {
    setEditingEventId(event.event_id);

    setFormData({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "Technical",
      event_date: formatDate(event.event_date),
      event_time: event.event_time?.slice(0, 5) || "",
      venue: event.venue || "",
      fee: event.fee ?? 0,
      capacity: event.capacity ?? 50
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // DELETE EVENT
  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/events/${eventId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete event");
      }

      setMessage(data.message || "Event deleted successfully!");

      await fetchEvents();

      window.dispatchEvent(new Event("eventify-events-updated"));

      if (editingEventId === eventId) {
        resetForm();
      }

    } catch (error) {
      setMessage(error.message);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    margin: "8px 0 15px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    boxSizing: "border-box"
  };

  return (
    <div style={{
      maxWidth: "1000px",
      margin: "30px auto",
      padding: "25px",
      background: "#fff",
      borderRadius: "15px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
    }}>

      <h2 style={{
        color: "#F4510B",
        textAlign: "center"
      }}>
        Admin Dashboard
      </h2>

      <h3>
        {editingEventId !== null ? "Edit Event" : "Add New Event"}
      </h3>

      <form onSubmit={handleSubmit}>

        <label>Event Title</label>
        <input
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter event title"
          style={inputStyle}
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter event description"
          style={inputStyle}
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="Technical">Technical</option>
          <option value="Non-Technical">Non-Technical</option>
          <option value="Workshop">Workshop</option>
        </select>

        <label>Event Date</label>
        <input
          type="date"
          name="event_date"
          value={formData.event_date}
          onChange={handleChange}
          style={inputStyle}
          required
        />

        <label>Event Time</label>
        <input
          type="time"
          name="event_time"
          value={formData.event_time}
          onChange={handleChange}
          style={inputStyle}
          required
        />

        <label>Venue</label>
        <input
          name="venue"
          value={formData.venue}
          onChange={handleChange}
          placeholder="Enter venue"
          style={inputStyle}
          required
        />

        <label>Registration Fee (₹)</label>
        <input
          type="number"
          name="fee"
          value={formData.fee}
          onChange={handleChange}
          min="0"
          style={inputStyle}
          required
        />

        <label>Maximum Participants</label>
        <input
          type="number"
          name="capacity"
          value={formData.capacity}
          onChange={handleChange}
          min="1"
          style={inputStyle}
          required
        />

        <button
          type="submit"
          disabled={saving}
          style={{
            background: "#F4510B",
            color: "white",
            padding: "13px 25px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          {saving
            ? "Saving..."
            : editingEventId !== null
              ? "Update Event"
              : "Add Event"}
        </button>

        {editingEventId !== null && (
          <button
            type="button"
            onClick={resetForm}
            style={{
              marginLeft: "10px",
              padding: "13px 25px",
              background: "#555",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            Cancel Edit
          </button>
        )}

      </form>

      {message && (
        <p style={{
          color: "#F4510B",
          textAlign: "center",
          fontWeight: "bold"
        }}>
          {message}
        </p>
      )}

      <h3 style={{ marginTop: "35px" }}>
        All Events ({events.length})
      </h3>

      {events.map((event) => (
        <div
          key={event.event_id}
          style={{
            padding: "18px",
            margin: "12px 0",
            background: "#fff5e0",
            borderRadius: "10px"
          }}
        >
          <h4 style={{ color: "#F4510B" }}>
            {event.title}
          </h4>

          <p>Category: {event.category}</p>
          <p>Venue: {event.venue}</p>
          <p>Fee: ₹{event.fee}</p>
          <p>Capacity: {event.capacity}</p>

          <button
            onClick={() => handleEdit(event)}
            style={{
              background: "#2563eb",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
              marginRight: "10px"
            }}
          >
            Edit
          </button>

          <button
            onClick={() => handleDelete(event.event_id)}
            style={{
              background: "#dc2626",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer"
            }}
          >
            Delete
          </button>

        </div>
      ))}

    </div>
  );
}

export default AdminDashboard;
