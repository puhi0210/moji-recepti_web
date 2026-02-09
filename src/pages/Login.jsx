import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../auth";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      await login(email, password);
      nav("/recipes");
    } catch (e2) {
      setErr(e2?.response?.data?.error?.message || e2.message || "Login failed");
    }
  }

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h1 className="h3 mb-3">Moji Recepti</h1>
      <div className="card">
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <label className="form-label">Email</label>
            <input className="form-control mb-3" value={email} onChange={(e)=>setEmail(e.target.value)} />

            <label className="form-label">Password</label>
            <input type="password" className="form-control mb-3" value={password} onChange={(e)=>setPassword(e.target.value)} />

            {err && <div className="alert alert-danger py-2 mb-3">{err}</div>}

            <button className="btn btn-primary w-100" type="submit">Login</button>
          </form>
        </div>
      </div>
    </div>
  );
}
