import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const Balance = ({ contract, account, refreshTrigger, showStatus }) => {
  const [balance, setBalance] = useState('0');
  const [totalSupply, setTotalSupply] = useState('0');
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [decimals, setDecimals] = useState(18);

  const loadData = async () => {
    if (!contract || !account) return;
    
    setLoading(true);
    try {
      const decimalsValue = await contract.decimals();
      setDecimals(decimalsValue);
      
      const balanceValue = await contract.balanceOf(account);
      setBalance(ethers.formatUnits(balanceValue, decimalsValue));
      
      const totalSupplyValue = await contract.totalSupply();
      setTotalSupply(ethers.formatUnits(totalSupplyValue, decimalsValue));
      
      const pausedValue = await contract.paused();
      setPaused(pausedValue);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
      showStatus('Ошибка загрузки данных', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [contract, account, refreshTrigger]);

  const cardStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '25px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
  };

  const valueStyle = {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#667eea',
    margin: '10px 0'
  };

  const labelStyle = {
    color: '#666',
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  };

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          ⏳ Загрузка...
        </div>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <h2 style={{ marginBottom: '20px', color: '#333' }}>Информация</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={labelStyle}>Ваш баланс</div>
        <div style={valueStyle}>{balance} CTK</div>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <div style={labelStyle}>Общее предложение</div>
        <div style={valueStyle}>{totalSupply} CTK</div>
      </div>
      
      <div>
        <div style={labelStyle}>Статус контракта</div>
        <div style={{
          display: 'inline-block',
          padding: '5px 15px',
          borderRadius: '20px',
          fontSize: '14px',
          fontWeight: 'bold',
          marginTop: '8px',
          background: paused ? '#fee2e2' : '#e0f7e8',
          color: paused ? '#dc2626' : '#10b981'
        }}>
          {paused ? '⏸ ПРИОСТАНОВЛЕН' : '▶ АКТИВЕН'}
        </div>
      </div>
    </div>
  );
};

export default Balance;