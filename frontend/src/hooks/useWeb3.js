import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI, NETWORK_CONFIG } from '../contracts/config';

export const useWeb3 = () => {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Проверка и переключение сети
  const checkNetwork = useCallback(async () => {
    if (!window.ethereum) return;
    
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    if (chainId !== NETWORK_CONFIG.chainId) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: NETWORK_CONFIG.chainId }],
        });
      } catch (error) {
        if (error.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [NETWORK_CONFIG],
            });
          } catch (addError) {
            console.error('Ошибка добавления сети:', addError);
          }
        }
        console.error('Ошибка переключения сети:', error);
      }
    }
  }, []);

  // Подключение кошелька
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      alert('Установите MetaMask!');
      return;
    }

    try {
      await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      
      setAccount(address);
      setProvider(provider);
      setSigner(signer);
      setContract(contract);
      setIsConnected(true);
      
      // Проверяем сеть
      await checkNetwork();
      
      return address;
    } catch (error) {
      console.error('Ошибка подключения:', error);
      throw error;
    }
  }, [checkNetwork]);

  // Обработка смены аккаунта
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          connectWallet();
        } else {
          setAccount(null);
          setContract(null);
          setIsConnected(false);
        }
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });

      return () => {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', () => {});
      };
    }
  }, [connectWallet]);

  return {
    account,
    contract,
    provider,
    signer,
    isConnected,
    connectWallet,
    checkNetwork
  };
};