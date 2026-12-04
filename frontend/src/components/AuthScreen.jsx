
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthScreen() {
  const { login, register } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      if (isRegister) {
        const { data, error } = await register(email, password, fullName);

        if (error) throw error;

        if (!data.session) {
          setMessage("Registration successful. Check your email to confirm your account, then log in.");
        } else {
          setMessage("Account created successfully!");
        }
      } else {
        const { error } = await login(email, password);
        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={styles.page}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <div style={styles.logo}>✦ TaskFlow</div>

        <h1 style={styles.heading}>
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>

        <p style={styles.subtitle}>
          {isRegister
            ? "Start organizing your work, one task at a time."
            : "Log in to continue to your workspace."}
        </p>

        {isRegister && (
          <label style={styles.label}>
            Full name
            <input
              style={styles.input}
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </label>
        )}

        <label style={styles.label}>
          Email address
          <input
            style={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label style={styles.label}>
          Password
          <input
            style={styles.input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            required
          />
        </label>

        {error && <p style={styles.error}>{error}</p>}
        {message && <p style={styles.message}>{message}</p>}

        <button type="submit" disabled={submitting} style={styles.button}>
          {submitting
            ? "Please wait..."
            : isRegister
              ? "Create account"
              : "Log in"}
        </button>

        <p style={styles.switchText}>
          {isRegister ? "Already have an account?" : "New to TaskFlow?"}{" "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
              setMessage("");
            }}
            style={styles.switchButton}
          >
            {isRegister ? "Log in" : "Create account"}
          </button>
        </p>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: "24px",
    background: "#100d19",
    color: "#f5f0ff",
    fontFamily: "Inter, Arial, sans-serif"
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "36px",
    border: "1px solid #352b49",
    borderRadius: "20px",
    background: "#1b1627",
    boxSizing: "border-box"
  },
  logo: {
    color: "#c4a7ff",
    fontSize: "22px",
    fontWeight: "800",
    marginBottom: "28px"
  },
  heading: {
    fontSize: "27px",
    margin: "0 0 8px"
  },
  subtitle: {
    color: "#aaa0bb",
    lineHeight: 1.5,
    marginBottom: "26px"
  },
  label: {
    display: "block",
    color: "#e5dcef",
    fontSize: "14px",
    marginBottom: "17px"
  },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "13px",
    marginTop: "8px",
    border: "1px solid #493b60",
    borderRadius: "9px",
    background: "#120f1b",
    color: "#fff",
    fontSize: "15px",
    outline: "none"
  },
  button: {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    border: "none",
    borderRadius: "9px",
    background: "#9b78e8",
    color: "#fff",
    fontSize: "15px",
    fontWeight: "700",
    cursor: "pointer"
  },
  switchText: {
    textAlign: "center",
    color: "#aaa0bb",
    fontSize: "14px",
    marginTop: "23px"
  },
  switchButton: {
    border: "none",
    background: "none",
    color: "#c4a7ff",
    fontWeight: "700",
    cursor: "pointer"
  },
  error: {
    color: "#ff9292",
    fontSize: "13px"
  },
  message: {
    color: "#9be0b4",
    fontSize: "13px",
    lineHeight: 1.5
  }
};
