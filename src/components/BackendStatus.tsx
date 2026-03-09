import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BackendStatus: React.FC = () => {
  const [status, setStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
  const [message, setMessage] = useState('');
  const [apiUrl, setApiUrl] = useState('');

  useEffect(() => {
    const checkBackend = async () => {
      const url = process.env.REACT_APP_API_URL || 'http://localhost:8000';
      setApiUrl(url);
      
      try {
        console.log('Testing backend connection to:', url);
        // Try the root endpoint since it's responding
        const response = await axios.get(`${url}/`, {
          timeout: 5000
        });
        
        setStatus('connected');
        setMessage(`Backend connected! Response: ${JSON.stringify(response.data)}`);
        console.log('Backend connection successful:', response.data);
      } catch (error: any) {
        setStatus('disconnected');
        setMessage(`Backend connection failed: ${error?.message || 'Unknown error'}`);
        console.error('Backend connection failed:', error);
      }
    };

    checkBackend();
  }, []);

  const getStatusColor = () => {
    switch (status) {
      case 'checking': return 'text-yellow-600';
      case 'connected': return 'text-green-600';
      case 'disconnected': return 'text-red-600';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'checking': return '⏳';
      case 'connected': return '✅';
      case 'disconnected': return '❌';
    }
  };

  return (
    <div className="fixed top-4 right-4 bg-white border rounded-lg shadow-lg p-4 max-w-sm z-50">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{getStatusIcon()}</span>
        <h3 className="font-semibold">Backend Status</h3>
      </div>
      <div className={`text-sm ${getStatusColor()}`}>
        <p className="font-medium capitalize">{status}</p>
        <p className="text-xs text-gray-600 mt-1">API URL: {apiUrl}</p>
        <p className="text-xs mt-1">{message}</p>
      </div>
    </div>
  );
};

export default BackendStatus;
