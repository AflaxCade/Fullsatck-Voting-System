import useAxios from './useAxios';

const useApi = () => {
  const axios = useAxios();

  const fetchCandidates = async (page = 1, filters = {}) => {
    try {
      const params = new URLSearchParams({ page });
      if (filters.is_active !== undefined) {
        params.append('is_active', filters.is_active);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      if (filters.role) {
        params.append('role', filters.role);
      }
      const res = await axios.get(`/api/candidates/?${params.toString()}`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch candidates:', error);
      throw new Error('Failed to fetch candidates');
    }
  };

  const fetchElections = async (page = 1, filters = {}) => {
    try {
      const params = new URLSearchParams({ page });
      if (filters.election_type) {
        params.append('election_type', filters.election_type);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      const res = await axios.get(`/api/elections/?${params.toString()}`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch elections:', error);
      throw new Error('Failed to fetch elections');
    }
  }; 
  
  const fetchVotes = async (page = 1, filters = {}) => {
    try {
      const params = new URLSearchParams({ page });
      if (filters.election_type) {
        params.append('election__election_type', filters.election_type);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      const res = await axios.get(`/api/votes/?${params.toString()}`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch votes:', error);
      throw new Error('Failed to fetch votes');
    }
  };

  const fetchUsers = async (page = 1, filters = {}) => {
    try {
      const params = new URLSearchParams({ page });
      if (filters.user__is_active !== undefined) {
        params.append('user__is_active', filters.user__is_active);
      }
      if (filters.search) {
        params.append('search', filters.search);
      }
      if (filters.role) {
        params.append('role', filters.role);
      }
      const res = await axios.get(`/api/profiles/?${params.toString()}`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch users:', error);
      throw new Error('Failed to fetch users');
    }
  };

  const fetchUserProfile = async () => {
    try {
      const res = await axios.get(`/api/profiles/me/`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      throw new Error('Failed to fetch user profile');
    }
  };

  const fetchElectionResults = async (electionId) => {
    try {
      const res = await axios.get(`/api/elections/${electionId}/results/`);
      return res.data;
    } catch (error) {
      console.error(`Failed to fetch results for election ${electionId}:`, error);
      throw new Error('Failed to fetch election results');
    }
  };

  return {
    fetchCandidates,
    fetchElections,
    fetchVotes,
    fetchUsers,
    fetchUserProfile,
    fetchElectionResults,
  };
};

export default useApi;
