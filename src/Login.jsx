import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  web3Enable,
  web3Accounts,
  web3FromAddress,
} from '@polkadot/extension-dapp';
import { requestChallenge, verifySignature } from './auth.js';

export default function Login() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogin() {
    setBusy(true);
    setStatus('Connecting to Polkadot.js extension…');
    try {
      const exts = await web3Enable('Blockmachine Alpha Demo');
      if (exts.length === 0) {
        throw new Error('No Polkadot.js extension found. Install it and refresh.');
      }

      const accounts = await web3Accounts();
      if (accounts.length === 0) {
        throw new Error('No accounts in your wallet.');
      }
      const account = accounts[0];
      const address = account.address;

      setStatus(`Requesting challenge for ${address.slice(0, 8)}…`);
      const { nonce } = await requestChallenge(address, ['subnet:19:holder:1000']);

      setStatus('Please sign the challenge in your wallet…');
      const injector = await web3FromAddress(address);
      const signRaw = injector?.signer?.signRaw;
      if (!signRaw) throw new Error('Wallet does not support raw signing.');

      const { signature } = await signRaw({
        address,
        data: nonce,
        type: 'bytes',
      });

      setStatus('Verifying signature…');
      const tokens = await verifySignature({ nonce, address, signature });

      sessionStorage.setItem('access_token', tokens.access_token);
      navigate('/success');
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Login failed');
      setTimeout(() => navigate('/failure'), 800);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <h1>Blockmachine Alpha</h1>
      <p>Sign in with your Bittensor wallet to check your balance.</p>
      <button onClick={handleLogin} disabled={busy}>
        {busy ? 'Working…' : 'Sign in with Bittensor'}
      </button>
      {status && <p className="status">{status}</p>}
    </div>
  );
}
