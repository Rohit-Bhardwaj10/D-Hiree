import { createContext, useContext, useEffect, useState } from 'react';
import { initWeb3, getWalletAddress, onAccountsChanged, onChainChanged } from '@/utils/web3';

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const connectWallet = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const success = await initWeb3();
      
      if (success) {
        const address = await getWalletAddress();
        setWalletAddress(address);
        setIsConnected(true);
      } else {
        setError('Failed to initialize Web3. Please install MetaMask.');
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
      setIsConnected(false);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setIsConnected(false);
  };

  useEffect(() => {
    // Try to auto-connect if MetaMask is already connected
    const autoConnect = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const accounts = await window.ethereum.request({ 
            method: 'eth_accounts' 
          });
          
          if (accounts.length > 0) {
            await connectWallet();
          } else {
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Auto-connect error:', error);
          setIsLoading(false);
        }
      } else {
        setError('MetaMask is not installed');
        setIsLoading(false);
      }
    };

    autoConnect();

    // Set up event listeners
    onAccountsChanged((account) => {
      if (account) {
        setWalletAddress(account);
        setIsConnected(true);
      } else {
        disconnectWallet();
      }
    });

    onChainChanged(() => {
      // Page will reload automatically
    });
  }, []);

  const value = {
    walletAddress,
    isConnected,
    isLoading,
    error,
    connectWallet,
    disconnectWallet,
  };

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  
  if (context === null) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  
  return context;
}

// Example usage in a component:
/*
import { useWeb3 } from '@/contexts/Web3Context';

function MyComponent() {
  const { walletAddress, isConnected, connectWallet, isLoading } = useWeb3();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isConnected) {
    return <button onClick={connectWallet}>Connect Wallet</button>;
  }

  return (
    <div>
      <p>Connected: {walletAddress}</p>
    </div>
  );
}
*/
