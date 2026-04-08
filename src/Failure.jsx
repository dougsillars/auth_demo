import { Link } from 'react-router-dom';

export default function Failure() {
  return (
    <div className="card failure">
      <h1>You don't have enough Blockmachine alpha</h1>
      <p>You should buy some!</p>
      <Link to="/">Try again</Link>
    </div>
  );
}
