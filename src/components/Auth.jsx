
import { useEffect, useState } from "react";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventifyUser") || "null");
    } catch {
      return null;
    }
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    student_id: "",
    department: "",
    year_of_study: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Open login form when requested by another component
  useEffect(() => {
    const openLogin = () => openForm(true);

    window.addEventListener("eventify-open-login", openLogin);

    return () => {
      window.removeEventListener("eventify-open-login", openLogin);
    };
  }, []);

  const openForm = (login) => {
    setIsLogin(login);
    setMessage("");
    setIsOpen(true);
  };

  const closeForm = () => {
    setIsOpen(false);
    setMessage("");
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/${isLogin ? "login" : "signup"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isLogin
              ? { email: form.email, password: form.password }
              : form
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (isLogin) {
        localStorage.setItem("eventifyToken", data.token);
        localStorage.setItem("eventifyUser", JSON.stringify(data.user));

        setLoggedInUser(data.user);
        window.dispatchEvent(new Event("eventify-auth-change"));

        closeForm();
      } else {
        setMessage("Account created successfully! Please log in.");
        setIsLogin(true);
        setForm({
          name: "",
          email: "",
          password: "",
          student_id: "",
          department: "",
          year_of_study: ""
        });
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("eventifyToken");
    localStorage.removeItem("eventifyUser");

    setLoggedInUser(null);
    window.dispatchEvent(new Event("eventify-auth-change"));
    setMessage("");
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "7px",
    boxSizing: "border-box",
    background: "#3b2a20",
    color: "white",
    border: "1px solid #70432C",
    borderRadius: "8px"
  };

  const authButton = {
    padding: "10px 20px",
    border: "2px solid #F4510B",
    borderRadius: "25px",
    background: "#F4510B",
    color: "white",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer"
  };

  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "15px",
          flexWrap: "wrap",
          width: "100%"
        }}
      >
        {loggedInUser ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              width: "100%"
            }}
          >
            <span
              style={{
                color: "#26170F",
                fontWeight: "bold",
                fontSize: "18px"
              }}
            >
              Welcome, {loggedInUser.name}
            </span>

            <button onClick={handleLogout} style={authButton}>
              Logout
            </button>
          </div>
        ) : (
          <>
            <button onClick={() => openForm(true)} style={authButton}>
              Log in
            </button>

            <button onClick={() => openForm(false)} style={authButton}>
              Sign up
            </button>
          </>
        )}
      </div>

      {isOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "15px"
          }}
        >
          <div
            style={{
              background: "#26170F",
              color: "white",
              width: "100%",
              maxWidth: "450px",
              padding: "30px",
              borderRadius: "18px",
              maxHeight: "85vh",
              overflowY: "auto",
              boxSizing: "border-box"
            }}
          >
            <button
              onClick={closeForm}
              style={{
                display: "block",
                marginLeft: "auto",
                background: "transparent",
                color: "white",
                border: "1px solid #F4510B",
                padding: "8px 16px",
                borderRadius: "20px",
                cursor: "pointer"
              }}
            >
              Close
            </button>

            <h2 style={{ color: "#FF9800", marginTop: "15px" }}>
              {isLogin ? "Welcome Back!" : "Create Account"}
            </h2>

            <p style={{ color: "#ddd" }}>
              {isLogin
                ? "Log in to your Eventify account."
                : "Join Eventify today!"}
            </p>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <>
                  <label>Full Name</label>
                  <input
                    style={inputStyle}
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />

                  <label style={{ display: "block", marginTop: "15px" }}>
                    Student ID
                  </label>
                  <input
                    style={inputStyle}
                    name="student_id"
                    placeholder="Enter your student ID"
                    value={form.student_id}
                    onChange={handleChange}
                  />

                  <label style={{ display: "block", marginTop: "15px" }}>
                    Department
                  </label>
                  <input
                    style={inputStyle}
                    name="department"
                    placeholder="Enter your department"
                    value={form.department}
                    onChange={handleChange}
                  />

                  <label style={{ display: "block", marginTop: "15px" }}>
                    Year of Study
                  </label>
                  <select
                    style={inputStyle}
                    name="year_of_study"
                    value={form.year_of_study}
                    onChange={handleChange}
                  >
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </>
              )}

              <label style={{ display: "block", marginTop: "15px" }}>
                Email
              </label>
              <input
                style={inputStyle}
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />

              <label style={{ display: "block", marginTop: "15px" }}>
                Password
              </label>
              <input
                style={inputStyle}
                type="password"
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={8}
              />

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "13px",
                  marginTop: "20px",
                  background: "#F4510B",
                  color: "white",
                  border: "none",
                  borderRadius: "25px",
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                    ? "Log In"
                    : "Sign Up"}
              </button>
            </form>

            {message && (
              <p style={{ textAlign: "center", color: "#FF9800" }}>
                {message}
              </p>
            )}

            <p style={{ textAlign: "center", marginTop: "20px" }}>
              {isLogin
                ? "Don't have an account?"
                : "Already have an account?"}

              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setMessage("");
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: "#FF9800",
                  cursor: "pointer",
                  fontWeight: "bold"
                }}
              >
                {isLogin ? " Sign Up" : " Login"}
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Auth;
