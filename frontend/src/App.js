import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Balance from './components/Balance';
import Transfer from './components/Transfer';
import AdminPanel from './components/AdminPanel';
import TransactionStatus from './components/TransactionStatus';
import { useWeb3 } from './hooks/useWeb3';

function App() {
  const { account, contract, isConnected, connectWallet, checkNetwork } = useWeb3();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [status, setStatus] = useState({ message: '', type: '', txHash: null });

  // Проверка сети при загрузке
  useEffect(() => {
    if (isConnected) {
      checkNetwork();
    }
  }, [isConnected, checkNetwork]);

  const refreshData = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const showStatus = (message, type = 'info', txHash = null) => {
    setStatus({ message, type, txHash });
    // Автоматически скрываем через 5 секунд
    setTimeout(() => {
      setStatus({ message: '', type: '', txHash: null });
    }, 8000);
  };

  if (!isConnected) {
    return (
      <div className="app">
        <Navbar account={null} connectWallet={connectWallet} />
        <div className="connect-container">
          <div className="connect-card">
            <h1>CustomToken dApp</h1>
            <p>Подключите свой кошелек MetaMask для управления токенами</p>
            <button className="connect-btn" onClick={connectWallet}>
              Подключить кошелек
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar account={account} connectWallet={connectWallet} />
      <TransactionStatus status={status} />
      <div className="container">
        <div className="dashboard">
          <Balance 
            contract={contract} 
            account={account} 
            refreshTrigger={refreshTrigger}
            showStatus={showStatus}
          />
          <Transfer 
            contract={contract} 
            account={account} 
            refreshData={refreshData}
            showStatus={showStatus}
          />
          <AdminPanel 
            contract={contract} 
            account={account} 
            refreshData={refreshData}
            showStatus={showStatus}
          />
        </div>
      </div>
    </div>
  );
}

export default App;