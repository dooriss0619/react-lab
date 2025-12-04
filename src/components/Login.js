import { useState } from "react";
import '../styles/momentum.css'

const Login = ({ onLogin }) => {
  const [user, setUser] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = user.trim();
    if (!name) return;
    if (typeof onLogin === "function") onLogin(name);
  };

  const bgUrl = `${process.env.PUBLIC_URL}/images/sky.jpg`;
  const bgStyle = {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url(${bgUrl})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  };

  return (
    <div className="momentum" style={bgStyle}>
      <div className="screen ask">
        <div className="question">이름을 입력하세요</div>
        <form onSubmit={handleSubmit} className="name-form">
          <input
            className="underline-input"
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            autoFocus
          />
          <div style={{ marginTop: 16 }}>
            <button type="submit" className="bubble">입장하기</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login
