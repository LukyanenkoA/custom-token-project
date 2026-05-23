import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const AdminPanel = ({ contract, account, refreshData, showStatus }) => {
  const [isMinter, setIsMinter] = useState(false);
  const [isPauser, setIsPauser] = useState(false);
  const [paused, setPaused] = useState(false);
  const [mintAddress, setMintAddress] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [loading, setLoading] = useState(false);

  // Проверка ролей и статуса
  useEffect(() => {
    const checkRoles = async () => {
      if (!contract || !account) return;
      
      try {
        const minterRole = await contract.MINTER_ROLE();
        const pauserRole = await contract.PAUSER_ROLE();
        
        const hasMinter = await contract.hasRole(minterRole, account);
        const hasPauser = await contract.hasRole(pauserRole, account);
        const isPaused = await contract.paused();
        
        setIsMinter(hasMinter);
        setIsPauser(hasPauser);
        setPaused(isPaused);
      } catch (error) {
        console.error('Ошибка проверки ролей:', error);
      }
    };
    
    checkRoles();
  }, [contract, account]);

  // Если нет никаких прав — не показываем панель
  if (!isMinter && !isPauser) {
    return null;
  }

  const handleMint = async (e) => {
    e.preventDefault();
    
    if (!mintAddress || !mintAmount) {
      showStatus('Заполните все поля', 'error');
      return;
    }
    
    if (!ethers.isAddress(mintAddress)) {
      showStatus('Некорректный адрес получателя', 'error');
      return;
    }
    
    try {
      setLoading(true);
      showStatus('Выпуск токенов...', 'info');
      
      const decimals = await contract.decimals();
      const amountInWei = ethers.parseUnits(mintAmount, decimals);
      
      const tx = await contract.mint(mintAddress, amountInWei);
      showStatus('Транзакция отправлена. Ожидание подтверждения...', 'info', tx.hash);
      
      await tx.wait();
      
      showStatus(`✅ Выпущено ${mintAmount} CTK на адрес ${mintAddress.slice(0, 6)}...`, 'success', tx.hash);
      
      setMintAddress('');
      setMintAmount('');
      refreshData();
      
    } catch (error) {
      console.error('Ошибка mint:', error);
      showStatus('Ошибка при выпуске токенов', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async () => {
    try {
      setLoading(true);
      showStatus(paused ? 'Возобновление контракта...' : 'Приостановка контракта...', 'info');
      
      const tx = paused ? await contract.unpause() : await contract.pause();
      showStatus('Транзакция отправлена...', 'info', tx.hash);
      
      await tx.wait();
      
      const newPausedState = !paused;
      setPaused(newPausedState);
      showStatus(newPausedState ? '⏸ Контракт приостановлен' : '▶ Контракт активен', 'success', tx.hash);
      
      refreshData();
      
    } catch (error) {
      console.error('Ошибка приостановки:', error);
      showStatus('Ошибка при изменении статуса контракта', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '25px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    border: '2px solid #ff9800'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 15px',
    border: '1px solid #ddd',
    borderRadius: '10px',
    fontSize: '16px',
    marginTop: '5px',
    marginBottom: '15px',
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    width: '100%',
    background: loading ? '#ccc' : '#ff9800',
    color: 'white',
    border: 'none',
    padding: '12px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: loading ? 'not-allowed' : 'pointer',
    marginTop: '10px'
  };

  const pauseButtonStyle = {
    width: '100%',
    background: paused ? '#4caf50' : '#f44336',
    color: 'white',
    border: 'none',
    padding: '12px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: loading ? 'not-allowed' : 'pointer',
    marginBottom: '15px'
  };

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '20px', color: '#ff9800' }}>Панель администратора</h2>
      
      {isPauser && (
        <button onClick={handlePause} style={pauseButtonStyle} disabled={loading}>
          {loading ? '⏳ Обработка...' : (paused ? '▶ Возобновить контракт' : '⏸ Приостановить контракт')}
        </button>
      )}
      
      {isMinter && (
        <>
          <h3 style={{ margin: '20px 0 15px', color: '#555' }}>Выпуск новых токенов</h3>
          <form onSubmit={handleMint}>
            <div>
              <label style={{ fontWeight: '500', color: '#555' }}>Адрес получателя</label>
              <input
                type="text"
                value={mintAddress}
                onChange={(e) => setMintAddress(e.target.value)}
                placeholder="0x..."
                style={inputStyle}
                disabled={loading}
              />
            </div>
            
            <div>
              <label style={{ fontWeight: '500', color: '#555' }}>Сумма (CTK)</label>
              <input
                type="number"
                value={mintAmount}
                onChange={(e) => setMintAmount(e.target.value)}
                placeholder="0.0"
                step="any"
                min="0"
                style={inputStyle}
                disabled={loading}
              />
            </div>
            
            <button type="submit" style={buttonStyle} disabled={loading}>
              {loading ? 'Выпуск...' : '✨ Выпустить токены'}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default AdminPanel;