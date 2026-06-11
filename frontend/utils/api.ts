import axios from 'axios';
import { Process, SchedulingResult, ComparisonResult } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/scheduler`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const schedulerAPI = {
  // Run Traditional SJF
  runTraditionalSJF: async (processes: Process[]): Promise<SchedulingResult> => {
    const response = await api.post('/traditional-sjf', processes);
    return response.data;
  },

  // Run Optimized ASQ-SJF
  runASQSJF: async (processes: Process[]): Promise<SchedulingResult> => {
    const response = await api.post('/asq-sjf', processes);
    return response.data;
  },

  // Compare both algorithms
  compareAlgorithms: async (processes: Process[]): Promise<ComparisonResult> => {
    const response = await api.post('/compare', processes);
    return response.data;
  },

  // Health check
  healthCheck: async (): Promise<string> => {
    const response = await api.get('/health');
    return response.data;
  },
};
