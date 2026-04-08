import { Link } from 'react-router-dom';

export default function Success() {
  return (
    <div className="card success">
      <h1>You have over 1000 Blockmachine alpha</h1>
      <p>You should buy more!</p>
      <Link to="/">Sign out</Link>
    </div>
  );
}
