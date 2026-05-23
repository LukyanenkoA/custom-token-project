import React from 'react';

const TransactionStatus = ({ status }) => {
  if (!status.message) return null;
  
  const getStyle = () => {
    switch (status.type) {
      case 'success':
        return {
          background: '#e0f7e8',
          borderLeft: '4px solid #10b981',
          color: '#065f46'
        };
      case 'error':
        return {
          background: '#fee2e2',
          borderLeft: '4px solid #dc2626',
          color: '#991b1b'
        };
      default:
        return {
          background: '#e0e7ff',
          borderLeft: '4px solid #667eea',
          color: '#3730a3'
        };
    }
  };
  
  const style = getStyle();
  
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      maxWidth: '400px',
      zIndex: 1000,
      ...style,
      padding: '15px 20px',
      borderRadius: '10px',
      boxShadow: '0 5px 15px rgba(0,0,0,0.2)',
      animation: 'slideIn 0.3s ease'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '20px' }}>
          {status.type === 'success' ? '✅' : status.type === 'error' ? '❌' : 'ℹ️'}
        </span>
        <div>
          <div style={{ fontWeight: '500' }}>{status.message}</div>
          {status.txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${status.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '12px',
                color: style.color,
                opacity: 0.8,
                textDecoration: 'underline'
              }}
            >
              Посмотреть в Etherscan
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

// Добавляем CSS анимацию
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(styleSheet);

export default TransactionStatus;