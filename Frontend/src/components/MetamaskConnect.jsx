import { useEffect, useState } from "react";

export default function MetamaskConnect() {
  const [address, setAddress] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      setAddress(window.ethereum.selectedAddress);
    }
    const handler = (accounts) => {
      if (accounts.length) setAddress(accounts[0]);
      else setAddress(null);
    };
    if (window.ethereum) {
      window.ethereum.on && window.ethereum.on('accountsChanged', handler);
      return () => {
        window.ethereum.removeListener && window.ethereum.removeListener('accountsChanged', handler);
      };
    }
  }, []);

  const connect = async () => {
    setError(null);
    if (!window.ethereum) {
      setError('MetaMask not installed');
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length) setAddress(accounts[0]);
    } catch (e) {
      setError(e.message || 'Failed to connect');
    }
  };

  return (
    <div style={{ marginTop: 16 }}>
      {address ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace' }}>{address}</div>
          <button className="btn-ghost" onClick={() => setAddress(null)}>Disconnect</button>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-green" onClick={connect}>Connect MetaMask</button>
        </div>
      )}
      {error && <div style={{ color: 'var(--red)', marginTop: 8 }}>{error}</div>}
    </div>
  );
}
