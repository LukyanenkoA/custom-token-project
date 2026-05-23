import React, { useState } from 'react';
import { ethers } from 'ethers';

const Transfer = ({ contract, account, refreshData, showStatus }) => {
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTransfer = async (e) => {
    e.preventDefault();
    
    if (!contract || !account) {
      showStatus('Кошелек не подключен', 'error');
      return;
    }
    
    if (!toAddress || !amount) {
      showStatus('Заполните все поля', 'error');
      return;
    }
    
    if (!ethers.isAddress(toAddress)) {
      showStatus('Некорректный адрес получателя', 'error');
      return;
    }
    
    if (toAddress.toLowerCase() === account.toLowerCase()) {
      showStatus('Нельзя переводить токены самому себе', 'error');
      return;
    }
    
    try {
      setLoading(true);
      showStatus('Отправка транзакции...', 'info');
      
      const decimals = await contract.decimals();
      const amountInWei = ethers.parseUnits(amount, decimals);
      
      const tx = await contract.transfer(toAddress, amountInWei);
      showStatus('Транзакция отправлена. Ожидание подтверждения...', 'info', tx.hash);
      
      await tx.wait();
      
      showStatus(`✅ Успешно переведено ${amount} CTK на ${toAddress.slice(0, 6)}...${toAddress.slice(-4)}`, 'success', tx.hash);
      
      setToAddress('');
      setAmount('');
      refreshData();
      
    } catch (error) {
      console.error('Ошибка перевода:', error);
      
      if (error.message.includes('insufficient funds')) {
        showStatus('Недостаточно средств на балансе', 'error');
      } else if (error.message.includes('user rejected')) {
        showStatus('Транзакция отклонена пользователем', 'error');
      } else {
        showStatus('Ошибка при переводе. Проверьте баланс и попробуйте снова.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '25px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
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
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    padding: '12px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1
  };

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>💸 Перевод токенов</h2>
      
      <form onSubmit={handleTransfer}>
        <div>
          <label style={{ fontWeight: '500', color: '#555' }}>Адрес получателя</label>
          <input
            type="text"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            placeholder="0x..."
            style={inputStyle}
            disabled={loading}
          />
        </div>
        
        <div>
          <label style={{ fontWeight: '500', color: '#555' }}>Сумма (CTK)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            step="any"
            min="0"
            style={inputStyle}
            disabled={loading}
          />
        </div>
        
        <button type="submit" style={buttonStyle} disabled={loading}>
          {loading ? '⏳ Отправка...' : '🚀 Отправить'}
        </button>
      </form>
    </div>
  );
};

export default Transfer;