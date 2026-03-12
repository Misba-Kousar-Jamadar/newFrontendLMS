import axios from 'axios';

export const testBackendConnection = async () => {
  try {
    console.log('Testing backend connection...');
    console.log('API URL:', process.env.REACT_APP_API_URL);
    
    // Try the root endpoint first since it's responding
    const response = await axios.get(`${process.env.REACT_APP_API_URL}/`, {
      timeout: 5000
    });
    
    console.log('Backend connection successful:', response.data);
    return { connected: true, data: response.data };
  } catch (error: any) {
    console.error('Backend connection failed:', error);
    return { connected: false, error: error?.message || 'Unknown error' };
  }
};
