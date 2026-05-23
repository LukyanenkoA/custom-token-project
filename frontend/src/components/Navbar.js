import React from 'react';

const Navbar = ({ account, connectWallet }) => {
  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav style={{
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '15px 30px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
        <span style={{ fontSize: '28px' }}>🪙</span>
        <h1 style={{ color: 'white', fontSize: '24px', margin: 0 }}>
          CustomToken dApp
        </h1>
      </div>
      
      <div>
        {account ? (
          <div style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '8px 20px',
            borderRadius: '30px',
            color: 'white',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            🔗 {formatAddress(account)}
          </div>
        ) : (
          <button
            onClick={connectWallet}
            style={{
              background: 'white',
              color: '#667eea',
              border: 'none',
              padding: '10px 25px',
              borderRadius: '30px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'scale(1.05)';
              e.target.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'scale(1)';
              e.target.style.boxShadow = 'none';
            }}
          >
            Подключить кошелек
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;